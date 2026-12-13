import {
  GraniLocation,
  buildGoogleMapsSearchUrl,
  locations as canonicalLocations,
} from '@/data/locations';
import type { ReviewCategory } from '@/lib/db.types';
import { IS_BACKEND_CONFIGURED, backend } from '@/lib/backend';
import { VerifiedRatingPayload } from '@/types/granizado';

const PAGE_SIZE = 1000; // PostgREST default max rows per request
const MAX_PAGES = 50;
const LATEST_PHOTOS_LIMIT = 48; // photos are <=80 KB inline data URLs: cover all 24 spots cleanly

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface MetricRow {
  spot_id: string;
  category: ReviewCategory;
  presentacion: number;
  sabor: number;
  licor: number;
  precio: number;
  atencion: number;
}

function cloneBaseLocations(): GraniLocation[] {
  return canonicalLocations.map((loc) => ({
    ...loc,
    metrics: { ...loc.metrics },
    categoryStats: { ...loc.categoryStats },
  }));
}

/**
 * Reads real rows from `public.reviews` and computes live averages (overall, Dulce,
 * Michelado and the 5 metrics) for the 24 canonical locations. Falls back to the
 * zero-initialised locations when the backend is not configured or unreachable.
 */
export async function fetchLocationsWithRealReviews(): Promise<GraniLocation[]> {
  const base = cloneBaseLocations();
  if (!IS_BACKEND_CONFIGURED) return base;

  try {
    const client = backend();

    // 1) Metrics only (no photos), paginated.
    const rows: MetricRow[] = [];
    for (let page = 0; page < MAX_PAGES; page += 1) {
      const from = page * PAGE_SIZE;
      const { data, error } = await client
        .from('reviews')
        .select('spot_id, category, presentacion, sabor, licor, precio, atencion')
        .order('created_at', { ascending: true })
        .range(from, from + PAGE_SIZE - 1);

      if (error) throw error;
      if (!data || data.length === 0) break;
      rows.push(...(data as MetricRow[]));
      if (data.length < PAGE_SIZE) break;
    }

    if (rows.length === 0) return base;

    // 2) Newest photos only, to keep the payload small.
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

    const bySpot = new Map<string, MetricRow[]>();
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

    return base.map((loc) => {
      const spotRows = bySpot.get(loc.id);
      if (!spotRows || spotRows.length === 0) return loc;

      const total = spotRows.length;
      const sum = { presentacion: 0, sabor: 0, licor: 0, precio: 0, atencion: 0 };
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
  } catch (err) {
    console.warn('No fue posible leer las reseñas del backend:', err);
    return base;
  }
}

/**
 * Inserts the review into `public.reviews` (photo stored inline as a ≤80 KB WebP data URL)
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
