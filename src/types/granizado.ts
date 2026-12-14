import {
  GraniCategory,
  GraniMetrics,
  MunicipalityFilter,
  RankedGraniLocation,
} from '@/data/locations';
import type { DrinkType } from '@/lib/db.types';

export type Municipality = MunicipalityFilter;
export type SpotMunicipality = Exclude<MunicipalityFilter, 'Todos'>;

export type SpotMetrics = GraniMetrics;

export type GranizadoLocation = RankedGraniLocation;

export interface SuggestedNewSpotInput {
  name: string;
  municipality: string;
  address: string;
}

/** Payload for inserting a row in `public.reviews` (+ `public.spot_suggestions` if new). */
export interface VerifiedRatingPayload {
  spotId: string | 'new-suggestion';
  spotName: string;
  municipality: string;
  category: GraniCategory;
  drinkType: DrinkType;
  /** Up to 3 selected hex color IDs from `GRANI_FLAVOR_PALETTE` (no flavor names). */
  flavorColors: string[];
  suggestedSpot?: SuggestedNewSpotInput;
  metrics: SpotMetrics;
  comment: string;
  /** Compressed WebP (<=80 KB) as a `data:` URL, stored in `reviews.photo_url`. */
  photoDataUrl: string;
  compressedPhotoBlob: Blob;
  originalFileName: string;
  /** Authenticated user id (maps to `user_id`). */
  userId: string;
  userEmail: string;
  authorName?: string;
}
