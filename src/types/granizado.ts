export type Municipality =
  | 'Todos'
  | 'Medellín'
  | 'Envigado'
  | 'Sabaneta'
  | 'Bello'
  | 'Itagüí'
  | 'Caldas';

export type SpotMunicipality = Exclude<Municipality, 'Todos'>;

export interface SpotMetrics {
  /** Nivel de Licor (1.0 - 5.0) */
  liquorLevel: number;
  /** Textura del Hielo (1.0 - 5.0) */
  iceTexture: number;
  /** Relación Precio / Calidad (1.0 - 5.0) */
  valueForMoney: number;
}

/**
 * Schema structured for Google Maps Places API import + AWS Amplify Gen 2 (DynamoDB & S3).
 */
export interface GranizadoLocation {
  id: string;
  googlePlaceId: string;
  rank: number;
  name: string;
  neighborhood: string;
  municipality: SpotMunicipality;
  address: string;
  lat: number;
  lng: number;
  googleMapsUrl: string;
  priceRange: string;
  signatureDrink: string;
  overallScore: number;
  metrics: SpotMetrics;
  verifiedPhotosCount: number;
  photoUrl: string;
  s3PhotoKey?: string;
}

export interface SuggestedNewSpotInput {
  name: string;
  municipality: SpotMunicipality;
  address: string;
}

/**
 * Payload contract ready for Amplify Gen 2 Auth (Cognito) + Storage (S3) + Data (DynamoDB).
 */
export interface VerifiedRatingPayload {
  spotId: string | 'new-suggestion';
  spotName: string;
  municipality: SpotMunicipality;
  suggestedSpot?: SuggestedNewSpotInput;
  metrics: SpotMetrics;
  comment: string;
  compressedPhotoBlob: Blob;
  originalFileName: string;
  cognitoUserSub: string;
  userEmail: string;
}
