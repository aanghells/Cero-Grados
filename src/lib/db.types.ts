/**
 * Types for the production PostgreSQL tables in the `public` schema.
 * Shaped like the output of `aws amplifygen3 local gen-types` (type aliases so
 * rows satisfy `Record<string, unknown>` in `GenericSchema`).
 */
export type ReviewCategory = 'DULCE' | 'MICHELADO';
export type ReactionType = 'que_chimba' | 'esta_suave';
export type DrinkType = 'sin_azucar' | 'sin_alcohol' | 'con_alcohol';

export type ReviewRow = {
  id: string | number;
  spot_id: string;
  category: ReviewCategory;
  drink_type: DrinkType | string | null;
  /** Comma-separated hex color IDs (1..3 colors, e.g. `#FF2E5B,#00D1FF`) */
  flavor_color: string | null;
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
  drink_type?: DrinkType | string | null;
  flavor_color?: string | null;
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

export type ReviewReactionRow = {
  id: number | string;
  review_id: string;
  user_id: string;
  reaction_type: ReactionType;
  created_at: string;
};

export type ReviewReactionInsert = {
  id?: number | string;
  review_id: string;
  user_id: string;
  reaction_type: ReactionType;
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
      review_reactions: {
        Row: ReviewReactionRow;
        Insert: ReviewReactionInsert;
        Update: Partial<ReviewReactionInsert>;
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
