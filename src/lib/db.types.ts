/**
 * Types for the production PostgreSQL tables in the `public` schema.
 * Shaped like the output of `aws amplifygen3 local gen-types` (type aliases so
 * rows satisfy `Record<string, unknown>` in `GenericSchema`).
 */
export type ReviewCategory = 'DULCE' | 'MICHELADO';

export type ReviewRow = {
  id: string | number;
  spot_id: string;
  category: ReviewCategory;
  presentacion: number;
  sabor: number;
  licor: number;
  precio: number;
  atencion: number;
  comment: string | null;
  photo_url: string | null;
  author_name: string | null;
  user_id: string;
  created_at: string;
};

export type ReviewInsert = {
  id?: string | number;
  spot_id: string;
  category: ReviewCategory;
  presentacion: number;
  sabor: number;
  licor: number;
  precio: number;
  atencion: number;
  comment?: string | null;
  photo_url?: string | null;
  author_name?: string | null;
  user_id: string;
  created_at?: string;
};

export type SpotSuggestionRow = {
  id: string | number;
  name: string;
  municipality: string;
  address: string | null;
  google_maps_url: string | null;
  user_id: string;
  created_at: string;
};

export type SpotSuggestionInsert = {
  id?: string | number;
  name: string;
  municipality: string;
  address?: string | null;
  google_maps_url?: string | null;
  user_id: string;
  created_at?: string;
};

export type Database = {
  __InternalAmplify: {
    PostgrestVersion: '14';
  };
  public: {
    Tables: {
      reviews: {
        Row: ReviewRow;
        Insert: ReviewInsert;
        Update: Partial<ReviewInsert>;
        Relationships: [];
      };
      spot_suggestions: {
        Row: SpotSuggestionRow;
        Insert: SpotSuggestionInsert;
        Update: Partial<SpotSuggestionInsert>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      review_category: ReviewCategory;
    };
    CompositeTypes: Record<string, never>;
  };
};
