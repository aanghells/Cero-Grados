import { GRANIZADO_LOCATIONS } from '@/data/locations';
import {
  GranizadoLocation,
  Municipality,
  VerifiedRatingPayload,
} from '@/types/granizado';

/**
 * Clean Data Access Layer prepared for AWS Amplify Gen 2 integration:
 * - Auth: `getCurrentUser()` via `aws-amplify/auth` (Cognito User Pool)
 * - Storage: `uploadData({ path, data: payload.compressedPhotoBlob })` via `aws-amplify/storage` (S3)
 * - Data: `generateClient<Schema>().models.Review.create(...)` via `aws-amplify/data` (DynamoDB)
 */
export async function listRankedSpots(
  municipality: Municipality = 'Todos'
): Promise<GranizadoLocation[]> {
  const sorted = [...GRANIZADO_LOCATIONS].sort((a, b) => a.rank - b.rank);
  if (municipality === 'Todos') {
    return sorted;
  }
  return sorted.filter((spot) => spot.municipality === municipality);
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

  // Amplify Gen 2 S3 key convention ready for `uploadData`:
  const slug = payload.municipality
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  const timestamp = Date.now();
  const s3SimulatedKey = `verified-reviews/${slug}/${payload.cognitoUserSub}/${timestamp}.webp`;

  // Simulated upload + DynamoDB write latency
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
