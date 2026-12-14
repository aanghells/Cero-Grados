import {
  GraniLocation,
  buildGoogleMapsSearchUrl,
  locations as canonicalLocations,
} from '@/data/locations';
import type {
  DrinkType,
  ReactionType,
  ReviewCategory,
  ReviewReactionRow,
  ReviewRow,
  SpotSuggestionRow,
} from '@/lib/db.types';
import { IS_BACKEND_CONFIGURED, backend } from '@/lib/backend';
import {
  RawUserAggregate,
  TasterRankInfo,
  computeTasterRank,
  computeTopThreeIceGodMap,
  parseStoredFlavorColors,
  serializeFlavorColors,
} from '@/lib/gamification';
import { VerifiedRatingPayload } from '@/types/granizado';

const PAGE_SIZE = 1000;
const MAX_PAGES = 50;
const LATEST_PHOTOS_LIMIT = 64;
const COMMUNITY_FEED_LIMIT = 60;

export function slugifySpotName(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeLookupKey(name: string, municipality: string): string {
  return `${slugifySpotName(name)}|${slugifySpotName(municipality)}`;
}

const MUNICIPALITY_CENTERS: Record<string, { lat: number; lng: number }> = {
  medellin: { lat: 6.2318, lng: -75.5795 },
  sabaneta: { lat: 6.1515, lng: -75.6155 },
  envigado: { lat: 6.1696, lng: -75.5868 },
  bello: { lat: 6.3338, lng: -75.5578 },
  itagui: { lat: 6.1758, lng: -75.6062 },
  caldas: { lat: 6.0906, lng: -75.6362 },
  'la-estrella': { lat: 6.1552, lng: -75.6425 },
  copacabana: { lat: 6.3468, lng: -75.5108 },
};

function approximateCoordinatesForSuggestion(
  name: string,
  municipality: string
): { lat: number; lng: number } {
  const munSlug = slugifySpotName(municipality);
  const center = MUNICIPALITY_CENTERS[munSlug] ?? MUNICIPALITY_CENTERS.medellin;

  // Deterministic small offset (~150-400m) from name hash so pins don't overlap identically
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  const latOffset = (((hash & 0xff) / 255) - 0.5) * 0.007;
  const lngOffset = ((((hash >> 8) & 0xff) / 255) - 0.5) * 0.007;

  return {
    lat: Number((center.lat + latOffset).toFixed(5)),
    lng: Number((center.lng + lngOffset).toFixed(5)),
  };
}

interface MetricAndAuthorRow {
  spot_id: string;
  category: ReviewCategory;
  drink_type: DrinkType | string | null;
  flavor_color: string | null;
  presentacion: number;
  sabor: number;
  licor: number;
  precio: number;
  atencion: number;
  user_id: string;
  author_name: string | null;
  created_at: string;
}

export function isNonAlcoholicReview(row: {
  drink_type?: string | null;
  licor: number;
}): boolean {
  return row.drink_type === 'sin_alcohol' || row.licor <= 0;
}

export function computeSingleReviewAverage(row: {
  drink_type?: string | null;
  presentacion: number;
  sabor: number;
  licor: number;
  precio: number;
  atencion: number;
}): number {
  if (isNonAlcoholicReview(row)) {
    return (row.presentacion + row.sabor + row.precio + row.atencion) / 4;
  }
  return (
    (row.presentacion + row.sabor + row.licor + row.precio + row.atencion) / 5
  );
}

export interface PlatformSnapshot {
  locations: GraniLocation[];
  tasterRanksByUserId: Record<string, TasterRankInfo>;
  authorNamesByUserId: Record<string, string>;
  iceGodTopThree: Array<{
    position: 1 | 2 | 3;
    userId: string;
    authorName: string;
    totalReviews: number;
  }>;
}

export interface CommunityReviewCardData {
  id: string;
  spotId: string;
  spotName: string;
  municipality: string;
  category: ReviewCategory;
  drinkType: DrinkType | null;
  flavorColors: string[];
  flavorColor: string | null;
  averageScore: number;
  metrics: {
    presentacion: number;
    sabor: number;
    licor: number;
    precio: number;
    atencion: number;
  };
  comment: string | null;
  photoUrl: string | null;
  authorId: string;
  authorName: string;
  authorRank: TasterRankInfo;
  createdAt: string;
  reactions: {
    queChimbaCount: number;
    estaSuaveCount: number;
    viewerQueChimba: boolean;
    viewerEstaSuave: boolean;
  };
}

function cloneBaseLocations(): GraniLocation[] {
  return canonicalLocations.map((loc) => ({
    ...loc,
    metrics: { ...loc.metrics },
    categoryStats: { ...loc.categoryStats },
  }));
}

// Dynamic registry updated whenever `spot_suggestions` are loaded
const dynamicSpotDirectory = new Map<
  string,
  { name: string; municipality: string }
>(
  canonicalLocations.map((loc) => [
    loc.id,
    { name: loc.name, municipality: loc.municipality },
  ])
);

export function resolveSpotDisplayInfo(spotId: string): {
  name: string;
  municipality: string;
} {
  const known = dynamicSpotDirectory.get(spotId);
  if (known) return known;

  if (spotId.startsWith('suggested-')) {
    const raw = spotId
      .replace(/^suggested-/, '')
      .split('-')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    return {
      name: raw || 'Local de la comunidad',
      municipality: 'Valle de Aburrá',
    };
  }

  return { name: spotId, municipality: 'Valle de Aburrá' };
}

export function buildSuggestedLocationObject(params: {
  name: string;
  municipality: string;
  address?: string | null;
  googleMapsUrl?: string | null;
}): GraniLocation {
  const cleanName = params.name.trim();
  const cleanMunicipality = params.municipality.trim() || 'Medellín';
  const cleanAddress = params.address?.trim() || cleanMunicipality;
  const spotId = `suggested-${slugifySpotName(cleanName || 'local')}`;
  const coords = approximateCoordinatesForSuggestion(
    cleanName,
    cleanMunicipality
  );

  dynamicSpotDirectory.set(spotId, {
    name: cleanName,
    municipality: cleanMunicipality,
  });

  return {
    id: spotId,
    name: cleanName,
    municipality: cleanMunicipality,
    zone: cleanAddress,
    address: cleanAddress,
    lat: coords.lat,
    lng: coords.lng,
    googleMapsUrl:
      params.googleMapsUrl ||
      buildGoogleMapsSearchUrl(cleanName, cleanAddress, cleanMunicipality),
    priceRange: 'Agregado por comunidad',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Sugerido por la comunidad',
    metrics: {
      presentacion: 0,
      sabor: 0,
      licor: 0,
      precio: 0,
      atencion: 0,
    },
    categoryStats: {
      dulceVotes: 0,
      dulceRating: 0,
      micheladoVotes: 0,
      micheladoRating: 0,
    },
    placeholderImage: '/images/grani-default.jpg',
  };
}

/**
 * Loads canonical 24 spots + user-created `public.spot_suggestions`, aggregates real
 * reviews from `public.reviews` (with non-penalizing `sin_alcohol` math), and computes
 * platform-wide Taster Ranks & unlocked color palettes.
 */
export async function fetchPlatformSnapshot(): Promise<PlatformSnapshot> {
  const mergedBase = cloneBaseLocations();
  if (!IS_BACKEND_CONFIGURED) {
    return {
      locations: mergedBase,
      tasterRanksByUserId: {},
      authorNamesByUserId: {},
      iceGodTopThree: [],
    };
  }

  try {
    const client = backend();

    // 1) Load public user-suggested locations and merge without duplicates
    const seenIds = new Set<string>(mergedBase.map((l) => l.id));
    const seenKeys = new Set<string>(
      mergedBase.map((l) => normalizeLookupKey(l.name, l.municipality))
    );

    const { data: suggestionRows, error: suggestionErr } = await client
      .from('spot_suggestions')
      .select('id, name, municipality, address, google_maps_url, user_id, created_at')
      .order('created_at', { ascending: true })
      .limit(500);

    if (!suggestionErr && suggestionRows) {
      for (const sRow of suggestionRows as SpotSuggestionRow[]) {
        if (!sRow.name?.trim()) continue;
        const candidate = buildSuggestedLocationObject({
          name: sRow.name,
          municipality: sRow.municipality,
          address: sRow.address,
          googleMapsUrl: sRow.google_maps_url,
        });
        const normKey = normalizeLookupKey(
          candidate.name,
          candidate.municipality
        );

        if (seenIds.has(candidate.id) || seenKeys.has(normKey)) {
          continue;
        }
        seenIds.add(candidate.id);
        seenKeys.add(normKey);
        mergedBase.push(candidate);
      }
    }

    // 2) Fetch all review metric & author rows
    const rows: MetricAndAuthorRow[] = [];
    for (let page = 0; page < MAX_PAGES; page += 1) {
      const from = page * PAGE_SIZE;
      const { data, error } = await client
        .from('reviews')
        .select(
          'spot_id, category, drink_type, flavor_color, presentacion, sabor, licor, precio, atencion, user_id, author_name, created_at'
        )
        .order('created_at', { ascending: true })
        .range(from, from + PAGE_SIZE - 1);

      if (error) throw error;
      if (!data || data.length === 0) break;
      rows.push(...(data as MetricAndAuthorRow[]));
      if (data.length < PAGE_SIZE) break;
    }

    if (rows.length === 0) {
      return {
        locations: mergedBase,
        tasterRanksByUserId: {},
        authorNamesByUserId: {},
        iceGodTopThree: [],
      };
    }

    // 3) Aggregate per-user ranks + unlocked palette colors
    const userAggMap = new Map<string, RawUserAggregate>();
    const authorNamesByUserId: Record<string, string> = {};

    for (const row of rows) {
      if (!row.user_id) continue;
      const validColors = parseStoredFlavorColors(row.flavor_color);

      if (row.author_name?.trim()) {
        authorNamesByUserId[row.user_id] = row.author_name.trim();
      }

      const existing = userAggMap.get(row.user_id);
      if (existing) {
        existing.totalReviews += 1;
        if (row.category === 'MICHELADO') existing.micheladoCount += 1;
        else existing.dulceCount += 1;
        if (row.author_name?.trim()) {
          existing.authorName = row.author_name.trim();
        }
        if (validColors.length > 0) {
          existing.unlockedColorIds = [
            ...validColors,
            ...existing.unlockedColorIds.filter(
              (c) => !validColors.includes(c)
            ),
          ];
        }
      } else {
        userAggMap.set(row.user_id, {
          userId: row.user_id,
          authorName: row.author_name?.trim() || null,
          totalReviews: 1,
          dulceCount: row.category === 'DULCE' ? 1 : 0,
          micheladoCount: row.category === 'MICHELADO' ? 1 : 0,
          earliestCreatedAt: row.created_at || '',
          unlockedColorIds: validColors,
        });
      }
    }

    const allUserAggs = Array.from(userAggMap.values());
    const topThreeGodMap = computeTopThreeIceGodMap(allUserAggs);

    const tasterRanksByUserId: Record<string, TasterRankInfo> = {};
    for (const agg of allUserAggs) {
      tasterRanksByUserId[agg.userId] = computeTasterRank({
        totalReviews: agg.totalReviews,
        dulceCount: agg.dulceCount,
        micheladoCount: agg.micheladoCount,
        unlockedColorIds: agg.unlockedColorIds,
        godPosition: topThreeGodMap.get(agg.userId) ?? null,
      });
    }

    const iceGodTopThree = Array.from(topThreeGodMap.entries())
      .map(([uid, pos]) => {
        const agg = userAggMap.get(uid)!;
        return {
          position: pos,
          userId: uid,
          authorName: agg.authorName || 'Catador Cero Grados',
          totalReviews: agg.totalReviews,
        };
      })
      .sort((a, b) => a.position - b.position);

    // 4) Fetch newest photos for directory cards
    const photoBySpot = new Map<string, string>();
    const photoCountBySpot = new Map<string, number>();
    const { data: photoRows } = await client
      .from('reviews')
      .select('spot_id, photo_url, created_at')
      .not('photo_url', 'is', null)
      .order('created_at', { ascending: false })
      .limit(LATEST_PHOTOS_LIMIT);

    for (const row of photoRows ?? []) {
      if (row.photo_url && !photoBySpot.has(row.spot_id)) {
        photoBySpot.set(row.spot_id, row.photo_url);
      }
    }

    const bySpot = new Map<string, MetricAndAuthorRow[]>();
    for (const row of rows) {
      const bucket = bySpot.get(row.spot_id);
      if (bucket) bucket.push(row);
      else bySpot.set(row.spot_id, [row]);
      photoCountBySpot.set(
        row.spot_id,
        (photoCountBySpot.get(row.spot_id) ?? 0) + 1
      );
    }

    const round2 = (n: number) => Number(n.toFixed(2));

    const enrichedLocations = mergedBase.map((loc) => {
      const spotRows = bySpot.get(loc.id);
      if (!spotRows || spotRows.length === 0) return loc;

      const total = spotRows.length;
      const sum = {
        presentacion: 0,
        sabor: 0,
        licor: 0,
        precio: 0,
        atencion: 0,
      };
      let liquorApplicableCount = 0;
      let dulceCount = 0;
      let dulceSum = 0;
      let micheladoCount = 0;
      let micheladoSum = 0;

      for (const r of spotRows) {
        sum.presentacion += r.presentacion;
        sum.sabor += r.sabor;
        sum.precio += r.precio;
        sum.atencion += r.atencion;

        if (!isNonAlcoholicReview(r)) {
          sum.licor += r.licor;
          liquorApplicableCount += 1;
        }

        const rowAvg = computeSingleReviewAverage(r);
        if (r.category === 'DULCE') {
          dulceCount += 1;
          dulceSum += rowAvg;
        } else if (r.category === 'MICHELADO') {
          micheladoCount += 1;
          micheladoSum += rowAvg;
        }
      }

      const metrics = {
        presentacion: round2(sum.presentacion / total),
        sabor: round2(sum.sabor / total),
        licor:
          liquorApplicableCount > 0
            ? round2(sum.licor / liquorApplicableCount)
            : 0,
        precio: round2(sum.precio / total),
        atencion: round2(sum.atencion / total),
      };

      const overallRating =
        liquorApplicableCount > 0
          ? round2(
              (metrics.presentacion +
                metrics.sabor +
                metrics.licor +
                metrics.precio +
                metrics.atencion) /
                5
            )
          : round2(
              (metrics.presentacion +
                metrics.sabor +
                metrics.precio +
                metrics.atencion) /
                4
            );

      return {
        ...loc,
        votes: total,
        verifiedPhotosCount: photoCountBySpot.get(loc.id) ?? total,
        rating: overallRating,
        metrics,
        categoryStats: {
          dulceVotes: dulceCount,
          dulceRating: dulceCount ? round2(dulceSum / dulceCount) : 0,
          micheladoVotes: micheladoCount,
          micheladoRating: micheladoCount
            ? round2(micheladoSum / micheladoCount)
            : 0,
        },
        placeholderImage: photoBySpot.get(loc.id) ?? loc.placeholderImage,
      };
    });

    return {
      locations: enrichedLocations,
      tasterRanksByUserId,
      authorNamesByUserId,
      iceGodTopThree,
    };
  } catch (err) {
    console.warn('No fue posible leer los datos del backend:', err);
    return {
      locations: mergedBase,
      tasterRanksByUserId: {},
      authorNamesByUserId: {},
      iceGodTopThree: [],
    };
  }
}

export async function fetchLocationsWithRealReviews(): Promise<GraniLocation[]> {
  const snapshot = await fetchPlatformSnapshot();
  return snapshot.locations;
}

/**
 * Fetches recent community reviews (`created_at` DESC) enriched with author rank,
 * drink_type, flavor_color, and real-time reaction counts from `public.review_reactions`.
 */
export async function fetchCommunityFeed(params: {
  viewerUserId?: string | null;
  tasterRanksByUserId: Record<string, TasterRankInfo>;
  onlyUserId?: string;
  limit?: number;
}): Promise<CommunityReviewCardData[]> {
  if (!IS_BACKEND_CONFIGURED) return [];

  const {
    viewerUserId = null,
    tasterRanksByUserId,
    onlyUserId,
    limit = COMMUNITY_FEED_LIMIT,
  } = params;

  try {
    const client = backend();

    let query = client
      .from('reviews')
      .select(
        'id, spot_id, category, drink_type, flavor_color, presentacion, sabor, licor, precio, atencion, comment, photo_url, author_name, user_id, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(limit);

    if (onlyUserId) {
      query = query.eq('user_id', onlyUserId);
    }

    const { data: reviewRows, error } = await query;
    if (error) throw error;
    if (!reviewRows || reviewRows.length === 0) return [];

    const typedReviews = reviewRows as ReviewRow[];
    const reviewIds = typedReviews.map((r) => String(r.id));

    let reactionRows: ReviewReactionRow[] = [];
    if (reviewIds.length > 0) {
      const { data: rxData, error: rxError } = await client
        .from('review_reactions')
        .select('id, review_id, user_id, reaction_type, created_at')
        .in('review_id', reviewIds);

      if (!rxError && rxData) {
        reactionRows = rxData as ReviewReactionRow[];
      }
    }

    const reactionsByReview = new Map<string, ReviewReactionRow[]>();
    for (const rx of reactionRows) {
      const key = String(rx.review_id);
      const list = reactionsByReview.get(key);
      if (list) list.push(rx);
      else reactionsByReview.set(key, [rx]);
    }

    return typedReviews.map((rev) => {
      const idStr = String(rev.id);
      const spotInfo = resolveSpotDisplayInfo(rev.spot_id);
      const avg = Number(computeSingleReviewAverage(rev).toFixed(1));

      const validColors = parseStoredFlavorColors(rev.flavor_color);

      const authorRank =
        tasterRanksByUserId[rev.user_id] ??
        computeTasterRank({
          totalReviews: 1,
          dulceCount: rev.category === 'DULCE' ? 1 : 0,
          micheladoCount: rev.category === 'MICHELADO' ? 1 : 0,
          unlockedColorIds: validColors,
          godPosition: null,
        });

      const rxList = reactionsByReview.get(idStr) ?? [];
      let queChimbaCount = 0;
      let estaSuaveCount = 0;
      let viewerQueChimba = false;
      let viewerEstaSuave = false;

      for (const rx of rxList) {
        if (rx.reaction_type === 'que_chimba') {
          queChimbaCount += 1;
          if (viewerUserId && rx.user_id === viewerUserId) {
            viewerQueChimba = true;
          }
        } else if (rx.reaction_type === 'esta_suave') {
          estaSuaveCount += 1;
          if (viewerUserId && rx.user_id === viewerUserId) {
            viewerEstaSuave = true;
          }
        }
      }

      const parsedDrinkType: DrinkType | null =
        rev.drink_type === 'sin_azucar' ||
        rev.drink_type === 'sin_alcohol' ||
        rev.drink_type === 'con_alcohol'
          ? rev.drink_type
          : null;

      return {
        id: idStr,
        spotId: rev.spot_id,
        spotName: spotInfo.name,
        municipality: spotInfo.municipality,
        category: rev.category,
        drinkType: parsedDrinkType,
        flavorColors: validColors,
        flavorColor: validColors[0] ?? null,
        averageScore: avg,
        metrics: {
          presentacion: rev.presentacion,
          sabor: rev.sabor,
          licor: rev.licor,
          precio: rev.precio,
          atencion: rev.atencion,
        },
        comment: rev.comment,
        photoUrl: rev.photo_url,
        authorId: rev.user_id,
        authorName: rev.author_name?.trim() || 'Catador Anónimo',
        authorRank,
        createdAt: rev.created_at,
        reactions: {
          queChimbaCount,
          estaSuaveCount,
          viewerQueChimba,
          viewerEstaSuave,
        },
      };
    });
  } catch (err) {
    console.warn('No fue posible cargar el feed de comunidad:', err);
    return [];
  }
}

export async function toggleReviewReaction(params: {
  reviewId: string;
  userId: string;
  reactionType: ReactionType;
  currentlyActive: boolean;
}): Promise<void> {
  const { reviewId, userId, reactionType, currentlyActive } = params;
  const client = backend();

  if (currentlyActive) {
    const { error } = await client
      .from('review_reactions')
      .delete()
      .eq('review_id', reviewId)
      .eq('user_id', userId)
      .eq('reaction_type', reactionType);

    if (error) {
      throw new Error(error.message || 'No se pudo quitar la reacción.');
    }
    return;
  }

  const { error } = await client.from('review_reactions').insert({
    review_id: reviewId,
    user_id: userId,
    reaction_type: reactionType,
  });

  if (error && !/duplicate|unique|23505/i.test(error.message || '')) {
    throw new Error(error.message || 'No se pudo guardar la reacción.');
  }
}

export async function submitVerifiedRating(
  payload: VerifiedRatingPayload
): Promise<{
  ok: boolean;
  verificationId: string;
  compressedSizeKb: number;
  resolvedSpotId: string;
}> {
  if (!payload.photoDataUrl) {
    throw new Error('La fotografía real es obligatoria.');
  }

  const client = backend();
  const isNewSpot = payload.spotId === 'new-suggestion';
  const targetSpotId = isNewSpot
    ? `suggested-${slugifySpotName(payload.spotName || 'local')}`
    : payload.spotId;

  if (isNewSpot && payload.suggestedSpot) {
    const s = payload.suggestedSpot;
    const { error: suggestionError } = await client
      .from('spot_suggestions')
      .insert({
        name: s.name,
        municipality: s.municipality,
        address: s.address,
        google_maps_url: buildGoogleMapsSearchUrl(
          s.name,
          s.address,
          s.municipality
        ),
        user_id: payload.userId,
      });

    if (suggestionError) {
      throw new Error(
        suggestionError.message || 'No se pudo guardar el nuevo local.'
      );
    }
  }

  const savedLicor =
    payload.drinkType === 'sin_alcohol'
      ? 0
      : Math.round(payload.metrics.licor);

  const { error } = await client.from('reviews').insert({
    spot_id: targetSpotId,
    category: payload.category === 'dulce' ? 'DULCE' : 'MICHELADO',
    drink_type: payload.drinkType,
    flavor_color: serializeFlavorColors(payload.flavorColors) || null,
    presentacion: Math.round(payload.metrics.presentacion),
    sabor: Math.round(payload.metrics.sabor),
    licor: savedLicor,
    precio: Math.round(payload.metrics.precio),
    atencion: Math.round(payload.metrics.atencion),
    comment: payload.comment || null,
    photo_url: payload.photoDataUrl,
    author_name: payload.authorName || null,
    user_id: payload.userId,
  });

  if (error) {
    throw new Error(error.message || 'No se pudo guardar tu voto.');
  }

  const timestamp = Date.now();
  return {
    ok: true,
    verificationId: `CG-${timestamp.toString(36).toUpperCase()}`,
    compressedSizeKb: Math.max(
      1,
      Math.round(payload.compressedPhotoBlob.size / 1024)
    ),
    resolvedSpotId: targetSpotId,
  };
}
