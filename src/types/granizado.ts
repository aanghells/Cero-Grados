import {
  GraniCategory,
  GraniMetrics,
  MunicipalityFilter,
  RankedGraniLocation,
} from '@/data/locations';

export type Municipality = MunicipalityFilter;
export type SpotMunicipality = Exclude<MunicipalityFilter, 'Todos'>;

export type SpotMetrics = GraniMetrics;

export type GranizadoLocation = RankedGraniLocation;

export interface SuggestedNewSpotInput {
  name: string;
  municipality: string;
  address: string;
}

/**
 * Payload contract ready for Amplify Gen 2 Auth (Cognito) + Storage (S3) + Data (DynamoDB).
 */
export interface VerifiedRatingPayload {
  spotId: string | 'new-suggestion';
  spotName: string;
  municipality: string;
  category: GraniCategory;
  suggestedSpot?: SuggestedNewSpotInput;
  metrics: SpotMetrics;
  comment: string;
  compressedPhotoBlob: Blob;
  originalFileName: string;
  cognitoUserSub: string;
  userEmail: string;
}
