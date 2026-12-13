import {
  MunicipalityFilter,
  RANKED_LOCATIONS,
  RankedGraniLocation,
} from '@/data/locations';
import { VerifiedRatingPayload } from '@/types/granizado';

export async function listRankedSpots(
  municipality: MunicipalityFilter = 'Todos'
): Promise<RankedGraniLocation[]> {
  if (municipality === 'Todos') {
    return RANKED_LOCATIONS;
  }
  return RANKED_LOCATIONS.filter((spot) => spot.municipality === municipality);
}

export async function submitVerifiedRating(
  payload: VerifiedRatingPayload
): Promise<{
  ok: boolean;
  verificationId: string;
  compressedSizeKb: number;
  s3SimulatedKey: string;
}> {
  if (!payload.compressedPhotoBlob) {
    throw new Error('La fotografía 100% real comprimida es obligatoria.');
  }

  const slug = payload.municipality
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');
  const timestamp = Date.now();
  const s3SimulatedKey = `verified-reviews/${slug}/${payload.cognitoUserSub}/${timestamp}.webp`;

  await new Promise((resolve) => setTimeout(resolve, 600));

  return {
    ok: true,
    verificationId: `CG-${timestamp.toString(36).toUpperCase()}`,
    compressedSizeKb: Math.max(
      1,
      Math.round(payload.compressedPhotoBlob.size / 1024)
    ),
    s3SimulatedKey,
  };
}
