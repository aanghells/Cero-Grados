import type { DrinkType } from '@/lib/db.types';

export type TasterRankTitle =
  | 'Sin Rango'
  | 'Recién Congelado'
  | 'Catador Bronce'
  | 'Catador Plata'
  | 'Cazador de Frío Bronce'
  | 'Cazador de Frío Plata'
  | 'Leyenda Cero Grados Bronce'
  | 'Leyenda Cero Grados Plata'
  | 'Leyenda Cero Grados Oro'
  | 'Dios del Hielo';

export type AvatarBranch = 'DULCE' | 'MICHELADO';

export interface GraniColorSwatch {
  /** Canonical hex color code (e.g. `#FF2E5B`), stored directly without flavor names */
  id: string;
  topHex: string;
  midHex: string;
  bottomHex: string;
  isLight?: boolean;
}

export const MAX_REVIEW_COLORS = 3;
export const MAX_AVATAR_COLORS = 4;

/**
 * 20 vibrant, distinct granizado colors (strictly visual — zero flavor names).
 */
export const GRANI_FLAVOR_PALETTE: GraniColorSwatch[] = [
  {
    id: '#FF2E5B',
    topHex: '#FF2E5B',
    midHex: '#D91442',
    bottomHex: '#7A0824',
  },
  {
    id: '#FF007F',
    topHex: '#FF1A8C',
    midHex: '#D6006B',
    bottomHex: '#7A003D',
  },
  {
    id: '#FF6FA5',
    topHex: '#FF75A8',
    midHex: '#F43F82',
    bottomHex: '#9D174D',
  },
  {
    id: '#FB7185',
    topHex: '#FDA4AF',
    midHex: '#FB7185',
    bottomHex: '#BE123C',
  },
  {
    id: '#8F1D48',
    topHex: '#A62355',
    midHex: '#691233',
    bottomHex: '#2E0616',
  },
  {
    id: '#FF4500',
    topHex: '#FF571A',
    midHex: '#DC2F02',
    bottomHex: '#7F1D00',
  },
  {
    id: '#FF7A00',
    topHex: '#FF8800',
    midHex: '#EA580C',
    bottomHex: '#9A3412',
  },
  {
    id: '#FFA800',
    topHex: '#FFB703',
    midHex: '#F59E0B',
    bottomHex: '#B45309',
    isLight: true,
  },
  {
    id: '#FFD000',
    topHex: '#FFE135',
    midHex: '#FFC300',
    bottomHex: '#CA8A04',
    isLight: true,
  },
  {
    id: '#E9FF32',
    topHex: '#F2FF5C',
    midHex: '#D9F905',
    bottomHex: '#84CC16',
    isLight: true,
  },
  {
    id: '#9EF01A',
    topHex: '#A7F432',
    midHex: '#65A30D',
    bottomHex: '#1E6B18',
    isLight: true,
  },
  {
    id: '#22C55E',
    topHex: '#4ADE80',
    midHex: '#16A34A',
    bottomHex: '#14532D',
  },
  {
    id: '#00F59B',
    topHex: '#34F5B2',
    midHex: '#05C481',
    bottomHex: '#046C4E',
    isLight: true,
  },
  {
    id: '#14F1C6',
    topHex: '#2EF2C8',
    midHex: '#00B89C',
    bottomHex: '#006663',
    isLight: true,
  },
  {
    id: '#00D1FF',
    topHex: '#22DCFF',
    midHex: '#0096D6',
    bottomHex: '#004E8C',
  },
  {
    id: '#2563EB',
    topHex: '#3B82F6',
    midHex: '#1D4ED8',
    bottomHex: '#1E3A8A',
  },
  {
    id: '#6366F1',
    topHex: '#818CF8',
    midHex: '#4F46E5',
    bottomHex: '#312E81',
  },
  {
    id: '#A855F7',
    topHex: '#C084FC',
    midHex: '#7E22CE',
    bottomHex: '#4C1D95',
  },
  {
    id: '#E879F9',
    topHex: '#F0ABFC',
    midHex: '#D946EF',
    bottomHex: '#86198F',
  },
  {
    id: '#EAF6FF',
    topHex: '#F5FBFF',
    midHex: '#C7E2F0',
    bottomHex: '#7BA3B8',
    isLight: true,
  },
];

/**
 * Maps legacy v1 slug IDs to their canonical hex IDs so previously stored reviews
 * and local preferences continue resolving without breaking.
 */
const LEGACY_COLOR_ID_ALIASES: Record<string, string> = {
  rojo_fresa: '#FF2E5B',
  amarillo_maracuya: '#FFD000',
  azul_chicle: '#00D1FF',
  verde_mango: '#9EF01A',
  naranja_lulo: '#FF7A00',
  morado_uva: '#A855F7',
  rosado_sandia: '#FF6FA5',
  turquesa_coco: '#14F1C6',
  oscuro_mora: '#8F1D48',
  blanco_coco: '#EAF6FF',
};

export const FLAVOR_SWATCH_BY_ID = new Map<string, GraniColorSwatch>(
  GRANI_FLAVOR_PALETTE.map((swatch) => [swatch.id.toUpperCase(), swatch])
);

export function normalizeFlavorColorId(
  rawId: string | null | undefined
): string | null {
  if (!rawId) return null;
  const trimmed = rawId.trim();
  if (!trimmed) return null;

  const aliased = LEGACY_COLOR_ID_ALIASES[trimmed.toLowerCase()];
  if (aliased) return aliased;

  const upper = trimmed.toUpperCase();
  return FLAVOR_SWATCH_BY_ID.has(upper) ? upper : null;
}

export function getFlavorSwatch(
  colorId: string | null | undefined
): GraniColorSwatch | null {
  const normalized = normalizeFlavorColorId(colorId);
  if (!normalized) return null;
  return FLAVOR_SWATCH_BY_ID.get(normalized) ?? null;
}

/**
 * Parses 1..N palette color IDs stored in `reviews.flavor_color` (comma-separated
 * hex codes, JSON array string, or legacy single slug ID).
 */
export function parseStoredFlavorColors(
  raw: string | string[] | null | undefined
): string[] {
  if (!raw) return [];

  let tokens: string[] = [];
  if (Array.isArray(raw)) {
    tokens = raw;
  } else {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          tokens = parsed.filter((v): v is string => typeof v === 'string');
        }
      } catch {
        tokens = trimmed.split(',');
      }
    } else {
      tokens = trimmed.split(',');
    }
  }

  const unique: string[] = [];
  for (const token of tokens) {
    const norm = normalizeFlavorColorId(token);
    if (norm && !unique.includes(norm)) {
      unique.push(norm);
    }
  }
  return unique;
}

export function serializeFlavorColors(colorIds: string[]): string {
  const valid: string[] = [];
  for (const id of colorIds) {
    const norm = normalizeFlavorColorId(id);
    if (norm && !valid.includes(norm)) {
      valid.push(norm);
    }
    if (valid.length >= MAX_REVIEW_COLORS) break;
  }
  return valid.join(',');
}

export function getMaxAllowedAvatarColors(unlockedCount: number): number {
  return Math.min(Math.max(0, unlockedCount), MAX_AVATAR_COLORS);
}

export const DRINK_TYPE_LABELS: Record<DrinkType, string> = {
  sin_azucar: 'Sin azúcar',
  sin_alcohol: 'Sin alcohol',
  con_alcohol: 'Con alcohol',
};

export interface RankTierDefinition {
  id: string;
  order: number;
  title: Exclude<TasterRankTitle, 'Sin Rango'>;
  /** Internal threshold kept strictly hidden from the UI */
  secretMinReviews: number;
  accentHex: string;
  requiresTopThree?: boolean;
}

/**
 * Official 9-tier Rank Table.
 * Both thresholds and locked rank names remain strictly hidden in the UI until unlocked by the viewer.
 */
export const OFFICIAL_RANK_TIERS: RankTierDefinition[] = [
  {
    id: 'tier-1',
    order: 1,
    title: 'Recién Congelado',
    secretMinReviews: 1,
    accentHex: '#7CE8FF',
  },
  {
    id: 'tier-2',
    order: 2,
    title: 'Catador Bronce',
    secretMinReviews: 3,
    accentHex: '#CD7F42',
  },
  {
    id: 'tier-3',
    order: 3,
    title: 'Catador Plata',
    secretMinReviews: 6,
    accentHex: '#C4CED9',
  },
  {
    id: 'tier-4',
    order: 4,
    title: 'Cazador de Frío Bronce',
    secretMinReviews: 10,
    accentHex: '#D98A54',
  },
  {
    id: 'tier-5',
    order: 5,
    title: 'Cazador de Frío Plata',
    secretMinReviews: 15,
    accentHex: '#DCE6F2',
  },
  {
    id: 'tier-6',
    order: 6,
    title: 'Leyenda Cero Grados Bronce',
    secretMinReviews: 20,
    accentHex: '#E09152',
  },
  {
    id: 'tier-7',
    order: 7,
    title: 'Leyenda Cero Grados Plata',
    secretMinReviews: 30,
    accentHex: '#E8F1FA',
  },
  {
    id: 'tier-8',
    order: 8,
    title: 'Leyenda Cero Grados Oro',
    secretMinReviews: 40,
    accentHex: '#F5B82E',
  },
  {
    id: 'tier-9',
    order: 9,
    title: 'Dios del Hielo',
    secretMinReviews: 100,
    accentHex: '#FF2E5B',
    requiresTopThree: true,
  },
];

export interface TasterRankInfo {
  title: TasterRankTitle;
  unlockedOrder: number;
  isIceGod: boolean;
  godLeaderboardPosition: 1 | 2 | 3 | null;
  totalReviews: number;
  dulceCount: number;
  micheladoCount: number;
  dominantBranch: AvatarBranch;
  /** Unique palette color hex IDs unlocked via real published reviews (newest first) */
  unlockedColorIds: string[];
  accentHex: string;
}

export interface RawUserAggregate {
  userId: string;
  authorName: string | null;
  totalReviews: number;
  dulceCount: number;
  micheladoCount: number;
  earliestCreatedAt: string;
  unlockedColorIds: string[];
}

/**
 * Returns true only if `viewerRank` has personally unlocked `targetRank`'s tier.
 * Prevents leaking locked or secret rank names anywhere in the UI.
 */
export function isRankUnlockedByViewer(
  targetRank: Pick<TasterRankInfo, 'unlockedOrder' | 'isIceGod'>,
  viewerRank?: Pick<TasterRankInfo, 'unlockedOrder' | 'isIceGod'> | null
): boolean {
  if (targetRank.unlockedOrder <= 0) return true;
  if (!viewerRank) return false;
  if (targetRank.isIceGod) return viewerRank.isIceGod;
  return viewerRank.unlockedOrder >= targetRank.unlockedOrder;
}

export function getVisibleRankTitle(
  targetRank: TasterRankInfo,
  viewerRank?: Pick<TasterRankInfo, 'unlockedOrder' | 'isIceGod'> | null
): string {
  if (targetRank.unlockedOrder <= 0) return targetRank.title;
  return isRankUnlockedByViewer(targetRank, viewerRank)
    ? targetRank.title
    : 'Rango ???';
}

/**
 * Identifies the Top 3 users across the platform who have reached the highest
 * secret threshold (100+ reviews). Only these 3 earn the Red Crown.
 */
export function computeTopThreeIceGodMap(
  aggregates: RawUserAggregate[]
): Map<string, 1 | 2 | 3> {
  const eligible = aggregates
    .filter((u) => u.totalReviews >= 100)
    .sort((a, b) => {
      if (b.totalReviews !== a.totalReviews) {
        return b.totalReviews - a.totalReviews;
      }
      return a.earliestCreatedAt.localeCompare(b.earliestCreatedAt);
    })
    .slice(0, 3);

  const winners = new Map<string, 1 | 2 | 3>();
  eligible.forEach((u, index) => {
    winners.set(u.userId, (index + 1) as 1 | 2 | 3);
  });
  return winners;
}

export function computeTasterRank(params: {
  totalReviews: number;
  dulceCount: number;
  micheladoCount: number;
  unlockedColorIds?: string[];
  godPosition?: 1 | 2 | 3 | null;
}): TasterRankInfo {
  const {
    totalReviews,
    dulceCount,
    micheladoCount,
    unlockedColorIds = [],
    godPosition = null,
  } = params;

  const dominantBranch: AvatarBranch =
    micheladoCount > dulceCount ? 'MICHELADO' : 'DULCE';

  if (totalReviews <= 0) {
    return {
      title: 'Sin Rango',
      unlockedOrder: 0,
      isIceGod: false,
      godLeaderboardPosition: null,
      totalReviews: 0,
      dulceCount,
      micheladoCount,
      dominantBranch,
      unlockedColorIds,
      accentHex: '#86868B',
    };
  }

  const topSecretTier = OFFICIAL_RANK_TIERS[OFFICIAL_RANK_TIERS.length - 1];
  if (totalReviews >= topSecretTier.secretMinReviews && godPosition !== null) {
    return {
      title: topSecretTier.title,
      unlockedOrder: topSecretTier.order,
      isIceGod: true,
      godLeaderboardPosition: godPosition,
      totalReviews,
      dulceCount,
      micheladoCount,
      dominantBranch,
      unlockedColorIds,
      accentHex: topSecretTier.accentHex,
    };
  }

  let matchedTier = OFFICIAL_RANK_TIERS[0];
  for (const tier of OFFICIAL_RANK_TIERS) {
    if (tier.requiresTopThree) continue;
    if (totalReviews >= tier.secretMinReviews) {
      matchedTier = tier;
    }
  }

  return {
    title: matchedTier.title,
    unlockedOrder: matchedTier.order,
    isIceGod: false,
    godLeaderboardPosition: null,
    totalReviews,
    dulceCount,
    micheladoCount,
    dominantBranch,
    unlockedColorIds,
    accentHex: matchedTier.accentHex,
  };
}
