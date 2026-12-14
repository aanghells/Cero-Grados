import {
  GraniLocation,
  buildGoogleMapsSearchUrl,
  locations as canonicalLocations,
} from '@/data/locations';
import type {
  ReactionType,
  ReviewCategory,
  ReviewReactionRow,
  ReviewRow,
} from '@/lib/db.types';
import { IS_BACKEND_CONFIGURED, backend } from '@/lib/backend';
import {
  RawUserAggregate,
  TasterRankInfo,
  computeTasterRank,
  computeTopThreeIceGodMap,
} from '@/lib/gamification';
import { VerifiedRatingPayload } from '@/types/granizado';

const PAGE_SIZE = 1000;
const MAX_PAGES = 50;
const LATEST_PHOTOS_LIMIT = 48;
const COMMUNITY_FEED_LIMIT = 50;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface MetricAndAuthorRow {
  spot_id: string;
  category: ReviewCategory;
  presentacion: number;
  sabor: number;
  licor: number;
  precio: number;
  atencion: number;
  user_id: string;
  author_name: string | null;
  created_at: string;
}

export interface PlatformSnapshot {
  locations: GraniLocation[];
  tasterRanksByUserId: Record<string, TasterRankInfo>;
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

const SPOT_NAME_LOOKUP = new Map<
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
  const known = SPOT_NAME_LOOKUP.get(spotId);
  if (known) return known;

  if (spotId.startsWith('suggested-')) {
    const raw = spotId
      .replace(/^suggested-/, '')
      .split('-')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    return {
      name: raw || 'Local sugerido',
      municipality: 'Valle de Aburrá',
    };
  }

  return { name: spotId, municipality: 'Valle de Aburrá' };
}

/**
 * Fetches lightweight metric + user rows across `public.reviews` in a single pass
 * to hydrate both the 24-spot directory AND the platform-wide Taster Ranks
 * (including the special Top 3 50+ "Dios del Hielo" Red Crown rule).
 */
export async function fetchPlatformSnapshot(): Promise<PlatformSnapshot> {
  const base = cloneBaseLocations();
  if (!IS_BACKEND_CONFIGURED) {
    return {
      locations: base,
      tasterRanksByUserId: {},
      iceGodTopThree: [],
    };
  }

  try {
    const client = backend();

    const rows: MetricAndAuthorRow[] = [];
    for (let page = 0; page < MAX_PAGES; page += 1) {
      const from = page * PAGE_SIZE;
      const { data, error } = await client
        .from('reviews')
        .select(
          'spot_id, category, presentacion, sabor, licor, precio, atencion, user_id, author_name, created_at'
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
        locations: base,
        tasterRanksByUserId: {},
        iceGodTopThree: [],
      };
    }

    // 1) Aggregate user review counts & categories across the whole platform
    const userAggMap = new Map<string, RawUserAggregate>();
    for (const row of rows) {
      if (!row.user_id) continue;
      const existing = userAggMap.get(row.user_id);
      if (existing) {
        existing.totalReviews += 1;
        if (row.category === 'MICHELADO') existing.micheladoCount += 1;
        else existing.dulceCount += 1;
        if (row.author_name) existing.authorName = row.author_name;
      } else {
        userAggMap.set(row.user_id, {
          userId: row.user_id,
          authorName: row.author_name,
          totalReviews: 1,
          dulceCount: row.category === 'DULCE' ? 1 : 0,
          micheladoCount: row.category === 'MICHELADO' ? 1 : 0,
          earliestCreatedAt: row.created_at || '',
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

    // 2) Fetch newest photos for directory cards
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

    const enrichedLocations = base.map((loc) => {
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
      let dulceCount = 0;
      let dulceSum = 0;
      let micheladoCount = 0;
      let micheladoSum = 0;

      for (const r of spotRows) {
        sum.presentacion += r.presentacion;
        sum.sabor += r.sabor;
        sum.licor += r.licor;
        sum.precio += r.precio;
        sum.atencion += r.atencion;

        const rowAvg =
          (r.presentacion + r.sabor + r.licor + r.precio + r.atencion) / 5;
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
        licor: round2(sum.licor / total),
        precio: round2(sum.precio / total),
        atencion: round2(sum.atencion / total),
      };

      return {
        ...loc,
        votes: total,
        verifiedPhotosCount: photoCountBySpot.get(loc.id) ?? total,
        rating: round2(
          (metrics.presentacion +
            metrics.sabor +
            metrics.licor +
            metrics.precio +
            metrics.atencion) /
            5
        ),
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
      iceGodTopThree,
    };
  } catch (err) {
    console.warn('No fue posible leer las reseñas del backend:', err);
    return {
      locations: base,
      tasterRanksByUserId: {},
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
 * spot metadata, and real-time reaction counts from `public.review_reactions`.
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
        'id, spot_id, category, presentacion, sabor, licor, precio, atencion, comment, photo_url, author_name, user_id, created_at'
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
      const avg = Number(
        (
          (rev.presentacion +
            rev.sabor +
            rev.licor +
            rev.precio +
            rev.atencion) /
          5
        ).toFixed(1)
      );

      const authorRank =
        tasterRanksByUserId[rev.user_id] ??
        computeTasterRank({
          totalReviews: 1,
          dulceCount: rev.category === 'DULCE' ? 1 : 0,
          micheladoCount: rev.category === 'MICHELADO' ? 1 : 0,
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

      return {
        id: idStr,
        spotId: rev.spot_id,
        spotName: spotInfo.name,
        municipality: spotInfo.municipality,
        category: rev.category,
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

/**
 * Toggles a user's reaction ('que_chimba' | 'esta_suave') on `public.review_reactions`.
 */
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

  // Ignore duplicate unique constraint if double-tapped quickly
  if (error && !/duplicate|unique|23505/i.test(error.message || '')) {
    throw new Error(error.message || 'No se pudo guardar la reacción.');
  }
}

/**
 * Inserts the review into `public.reviews` (photo stored inline as a <=80 KB WebP data URL)
 * and, when the user proposes a new place, a row into `public.spot_suggestions`.
 */
export async function submitVerifiedRating(
  payload: VerifiedRatingPayload
): Promise<{ ok: boolean; verificationId: string; compressedSizeKb: number }> {
  if (!payload.photoDataUrl) {
    throw new Error('La fotografía real es obligatoria.');
  }

  const client = backend();
  const isNewSpot = payload.spotId === 'new-suggestion';
  const targetSpotId = isNewSpot
    ? `suggested-${slugify(payload.spotName || 'local')}`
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
        suggestionError.message || 'No se pudo guardar la sugerencia.'
      );
    }
  }

  const { error } = await client.from('reviews').insert({
    spot_id: targetSpotId,
    category: payload.category === 'dulce' ? 'DULCE' : 'MICHELADO',
    presentacion: Math.round(payload.metrics.presentacion),
    sabor: Math.round(payload.metrics.sabor),
    licor: Math.round(payload.metrics.licor),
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
  };
}
