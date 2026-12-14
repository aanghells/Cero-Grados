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
  id: string;
  name: string;
  shortLabel: string;
  topHex: string;
  midHex: string;
  bottomHex: string;
}

/**
 * Official granizado color palette selectable in "VOTA YA!" (`reviews.flavor_color`)
 * and unlockable on the user's `GraniAvatar` ONLY by reviewing a granizado of that color.
 */
export const GRANI_FLAVOR_PALETTE: GraniColorSwatch[] = [
  {
    id: 'rojo_fresa',
    name: 'Rojo Fresa / Cereza',
    shortLabel: 'Fresa',
    topHex: '#FF2E5B',
    midHex: '#D91442',
    bottomHex: '#7A0824',
  },
  {
    id: 'amarillo_maracuya',
    name: 'Amarillo Maracuyá',
    shortLabel: 'Maracuyá',
    topHex: '#FFD000',
    midHex: '#FFA200',
    bottomHex: '#C96A00',
  },
  {
    id: 'azul_chicle',
    name: 'Azul Chicle / Blue Ice',
    shortLabel: 'Blue Ice',
    topHex: '#00D1FF',
    midHex: '#0096D6',
    bottomHex: '#004E8C',
  },
  {
    id: 'verde_mango',
    name: 'Verde Mango Biche',
    shortLabel: 'Mango Biche',
    topHex: '#9EF01A',
    midHex: '#55C400',
    bottomHex: '#1D781D',
  },
  {
    id: 'naranja_lulo',
    name: 'Naranja Lulo / Mandarina',
    shortLabel: 'Lulo',
    topHex: '#FF8500',
    midHex: '#E84E0F',
    bottomHex: '#9A2404',
  },
  {
    id: 'morado_uva',
    name: 'Morado Uva / Arándano',
    shortLabel: 'Uva',
    topHex: '#B55CFF',
    midHex: '#7B2CBF',
    bottomHex: '#3C096C',
  },
  {
    id: 'rosado_sandia',
    name: 'Rosado Sandía / Frutos',
    shortLabel: 'Sandía',
    topHex: '#FF75A0',
    midHex: '#FF3E78',
    bottomHex: '#A6174B',
  },
  {
    id: 'turquesa_coco',
    name: 'Turquesa Coco Limón',
    shortLabel: 'Coco Limón',
    topHex: '#2EF2C8',
    midHex: '#00B89C',
    bottomHex: '#006663',
  },
  {
    id: 'oscuro_mora',
    name: 'Oscuro Mora / Jäger',
    shortLabel: 'Mora Oscura',
    topHex: '#9E1946',
    midHex: '#590D22',
    bottomHex: '#24040E',
  },
  {
    id: 'blanco_coco',
    name: 'Crema de Coco / Lychee',
    shortLabel: 'Crema Coco',
    topHex: '#F2FAFF',
    midHex: '#C7E2F0',
    bottomHex: '#7BA3B8',
  },
];

export const FLAVOR_SWATCH_BY_ID = new Map<string, GraniColorSwatch>(
  GRANI_FLAVOR_PALETTE.map((swatch) => [swatch.id, swatch])
);

export function getFlavorSwatch(
  colorId: string | null | undefined
): GraniColorSwatch | null {
  if (!colorId) return null;
  return FLAVOR_SWATCH_BY_ID.get(colorId) ?? null;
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
 * Thresholds (`secretMinReviews`) are strictly internal and never rendered in the UI.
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
  /** Unique `flavor_color` IDs unlocked via real published reviews (newest first) */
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
 * Identifies the Top 3 users across the platform who have reached the 100-review
 * "Dios del Hielo" threshold. Only these 3 earn "Dios del Hielo" + the Red Crown.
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

  // 100+ reviews AND Top 3 platform-wide -> Dios del Hielo + Red Crown
  if (totalReviews >= 100 && godPosition !== null) {
    return {
      title: 'Dios del Hielo',
      unlockedOrder: 9,
      isIceGod: true,
      godLeaderboardPosition: godPosition,
      totalReviews,
      dulceCount,
      micheladoCount,
      dominantBranch,
      unlockedColorIds,
      accentHex: '#FF2E5B',
    };
  }

  // Evaluate standard tiers from highest (order 8: 40+) down to lowest (order 1: 1+)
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
