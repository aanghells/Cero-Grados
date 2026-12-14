import type { ReviewCategory } from '@/lib/db.types';

export type TasterRankTitle =
  | 'Sin Rango'
  | 'Recién Congelado'
  | 'Catador Bronce'
  | 'Cazador de Frío Plata'
  | 'Leyenda Cero Grados Oro'
  | 'Dios del Hielo';

export type AvatarBranch = 'DULCE' | 'MICHELADO';

export interface TasterRankInfo {
  title: TasterRankTitle;
  isIceGod: boolean;
  godLeaderboardPosition: 1 | 2 | 3 | null;
  totalReviews: number;
  dulceCount: number;
  micheladoCount: number;
  dominantBranch: AvatarBranch;
  nextRankTitle: TasterRankTitle | null;
  nextRankTarget: number | null;
  progressPercent: number;
  accentHex: string;
}

export interface AvatarUnlockItem {
  id: string;
  branch: AvatarBranch;
  milestone: 1 | 5 | 10 | 20;
  kind: 'flavor' | 'accessory';
  name: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  unlocked: boolean;
}

export const DULCE_MILESTONE_CATALOG: Array<
  Omit<AvatarUnlockItem, 'unlocked'>
> = [
  {
    id: 'dulce-fresa-1',
    branch: 'DULCE',
    milestone: 1,
    kind: 'flavor',
    name: 'Fresa Escarchada',
    description: 'Base dulce rosada con escarcha brillante en el borde.',
    primaryColor: '#FF477E',
    secondaryColor: '#FF85A9',
  },
  {
    id: 'dulce-escarcha-1',
    branch: 'DULCE',
    milestone: 1,
    kind: 'accessory',
    name: 'Escarcha Dulce',
    description: 'Cristales de azúcar rosa escarchados en la boca del vaso.',
    primaryColor: '#FFD1E0',
    secondaryColor: '#FF477E',
  },
  {
    id: 'dulce-maracuya-5',
    branch: 'DULCE',
    milestone: 5,
    kind: 'flavor',
    name: 'Maracuyá Tropical',
    description: 'Mezcla dorada dulce con fondo frutal intenso.',
    primaryColor: '#FFB800',
    secondaryColor: '#FF4D79',
  },
  {
    id: 'dulce-pitillo-5',
    branch: 'DULCE',
    milestone: 5,
    kind: 'accessory',
    name: 'Pitillo Neón',
    description: 'Pitillo bicolor con anillos luminosos cian y cereza.',
    primaryColor: '#00D1FF',
    secondaryColor: '#FF2E5B',
  },
  {
    id: 'dulce-chicle-10',
    branch: 'DULCE',
    milestone: 10,
    kind: 'flavor',
    name: 'Chicle Cero',
    description: 'Remolino azul eléctrico y rosa chicle.',
    primaryColor: '#FF5CA8',
    secondaryColor: '#00D1FF',
  },
  {
    id: 'dulce-gomitas-10',
    branch: 'DULCE',
    milestone: 10,
    kind: 'accessory',
    name: 'Topping de Gomitas',
    description: 'Gomitas dulces flotando sobre la cúpula de hielo.',
    primaryColor: '#FF2E5B',
    secondaryColor: '#FFB800',
  },
  {
    id: 'dulce-cereza-20',
    branch: 'DULCE',
    milestone: 20,
    kind: 'flavor',
    name: 'Cereza Imperial',
    description: 'Rojo cereza profundo reservado para leyendas dulces.',
    primaryColor: '#FF1E4D',
    secondaryColor: '#7A0924',
  },
  {
    id: 'dulce-sombrilla-20',
    branch: 'DULCE',
    milestone: 20,
    kind: 'accessory',
    name: 'Sombrillita Coctelera',
    description: 'Sombrilla clásica de barra coronando el granizado.',
    primaryColor: '#00D1FF',
    secondaryColor: '#FF2E5B',
  },
];

export const MICHELADO_MILESTONE_CATALOG: Array<
  Omit<AvatarUnlockItem, 'unlocked'>
> = [
  {
    id: 'mich-limon-1',
    branch: 'MICHELADO',
    milestone: 1,
    kind: 'flavor',
    name: 'Limón Helado',
    description: 'Granizado cítrico bien frío con toque ácido.',
    primaryColor: '#7BE842',
    secondaryColor: '#00C4AD',
  },
  {
    id: 'mich-tajin-1',
    branch: 'MICHELADO',
    milestone: 1,
    kind: 'accessory',
    name: 'Borde de Tajín y Sal',
    description: 'Corona escarchada de sal marina, limón y chile Tajín.',
    primaryColor: '#D9381E',
    secondaryColor: '#F5E6D3',
  },
  {
    id: 'mich-mango-5',
    branch: 'MICHELADO',
    milestone: 5,
    kind: 'flavor',
    name: 'Mango Biche',
    description: 'Verde mango biche clásico de parche en Medellín.',
    primaryColor: '#A9F028',
    secondaryColor: '#35B847',
  },
  {
    id: 'mich-rodaja-5',
    branch: 'MICHELADO',
    milestone: 5,
    kind: 'accessory',
    name: 'Rodaja de Limón',
    description: 'Rodaja fresca encajada en el borde del vaso.',
    primaryColor: '#98F542',
    secondaryColor: '#2E8B3C',
  },
  {
    id: 'mich-maracuya-10',
    branch: 'MICHELADO',
    milestone: 10,
    kind: 'flavor',
    name: 'Maracuyá Michelado',
    description: 'Ácido intenso de maracuyá con contraste picante.',
    primaryColor: '#FF9E00',
    secondaryColor: '#D9381E',
  },
  {
    id: 'mich-chamoy-10',
    branch: 'MICHELADO',
    milestone: 10,
    kind: 'accessory',
    name: 'Gotas de Chamoy',
    description: 'Cascada espesa de chamoy bordeando el hielo.',
    primaryColor: '#B81D13',
    secondaryColor: '#FF4E2A',
  },
  {
    id: 'mich-reserva-20',
    branch: 'MICHELADO',
    milestone: 20,
    kind: 'flavor',
    name: 'Reserva Ácida Cero',
    description: 'Doble capa mango biche + maracuyá bravo.',
    primaryColor: '#FFB703',
    secondaryColor: '#6FD62B',
  },
  {
    id: 'mich-tamarindo-20',
    branch: 'MICHELADO',
    milestone: 20,
    kind: 'accessory',
    name: 'Pitillo de Tamarindo',
    description: 'Pitillo recubierto de pulpa de tamarindo y picante.',
    primaryColor: '#8C2D19',
    secondaryColor: '#D94E28',
  },
];

export interface RawUserAggregate {
  userId: string;
  authorName: string | null;
  totalReviews: number;
  dulceCount: number;
  micheladoCount: number;
  earliestCreatedAt: string;
}

/**
 * Identifies the Top 3 users across the entire platform who have >= 50 reviews.
 * Only these 3 users earn "Dios del Hielo" + the Red Crown.
 */
export function computeTopThreeIceGodMap(
  aggregates: RawUserAggregate[]
): Map<string, 1 | 2 | 3> {
  const eligible = aggregates
    .filter((u) => u.totalReviews >= 50)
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
  godPosition?: 1 | 2 | 3 | null;
}): TasterRankInfo {
  const {
    totalReviews,
    dulceCount,
    micheladoCount,
    godPosition = null,
  } = params;

  const dominantBranch: AvatarBranch =
    micheladoCount > dulceCount ? 'MICHELADO' : 'DULCE';

  if (totalReviews <= 0) {
    return {
      title: 'Sin Rango',
      isIceGod: false,
      godLeaderboardPosition: null,
      totalReviews: 0,
      dulceCount,
      micheladoCount,
      dominantBranch,
      nextRankTitle: 'Recién Congelado',
      nextRankTarget: 1,
      progressPercent: 0,
      accentHex: '#86868B',
    };
  }

  if (totalReviews < 5) {
    return {
      title: 'Recién Congelado',
      isIceGod: false,
      godLeaderboardPosition: null,
      totalReviews,
      dulceCount,
      micheladoCount,
      dominantBranch,
      nextRankTitle: 'Catador Bronce',
      nextRankTarget: 5,
      progressPercent: Math.round(((totalReviews - 1) / (5 - 1)) * 100),
      accentHex: '#7CE8FF',
    };
  }

  if (totalReviews < 10) {
    return {
      title: 'Catador Bronce',
      isIceGod: false,
      godLeaderboardPosition: null,
      totalReviews,
      dulceCount,
      micheladoCount,
      dominantBranch,
      nextRankTitle: 'Cazador de Frío Plata',
      nextRankTarget: 10,
      progressPercent: Math.round(((totalReviews - 5) / (10 - 5)) * 100),
      accentHex: '#D98A54',
    };
  }

  if (totalReviews < 20) {
    return {
      title: 'Cazador de Frío Plata',
      isIceGod: false,
      godLeaderboardPosition: null,
      totalReviews,
      dulceCount,
      micheladoCount,
      dominantBranch,
      nextRankTitle: 'Leyenda Cero Grados Oro',
      nextRankTarget: 20,
      progressPercent: Math.round(((totalReviews - 10) / (20 - 10)) * 100),
      accentHex: '#C9D3DF',
    };
  }

  if (totalReviews < 50) {
    return {
      title: 'Leyenda Cero Grados Oro',
      isIceGod: false,
      godLeaderboardPosition: null,
      totalReviews,
      dulceCount,
      micheladoCount,
      dominantBranch,
      nextRankTitle: 'Dios del Hielo',
      nextRankTarget: 50,
      progressPercent: Math.round(((totalReviews - 20) / (50 - 20)) * 100),
      accentHex: '#F5B82E',
    };
  }

  // 50+ reviews: ONLY Top 3 on the platform become "Dios del Hielo" with Red Crown
  if (godPosition !== null) {
    return {
      title: 'Dios del Hielo',
      isIceGod: true,
      godLeaderboardPosition: godPosition,
      totalReviews,
      dulceCount,
      micheladoCount,
      dominantBranch,
      nextRankTitle: null,
      nextRankTarget: null,
      progressPercent: 100,
      accentHex: '#FF2E5B',
    };
  }

  return {
    title: 'Leyenda Cero Grados Oro',
    isIceGod: false,
    godLeaderboardPosition: null,
    totalReviews,
    dulceCount,
    micheladoCount,
    dominantBranch,
    nextRankTitle: 'Dios del Hielo',
    nextRankTarget: null,
    progressPercent: 100,
    accentHex: '#F5B82E',
  };
}

export function getUnlockedItemsForUser(params: {
  totalReviews: number;
  dominantBranch: AvatarBranch;
}): {
  activeCatalog: AvatarUnlockItem[];
  otherCatalog: AvatarUnlockItem[];
  highestMilestoneReached: 0 | 1 | 5 | 10 | 20;
} {
  const { totalReviews, dominantBranch } = params;
  const highestMilestoneReached: 0 | 1 | 5 | 10 | 20 =
    totalReviews >= 20
      ? 20
      : totalReviews >= 10
        ? 10
        : totalReviews >= 5
          ? 5
          : totalReviews >= 1
            ? 1
            : 0;

  const mapList = (
    catalog: Array<Omit<AvatarUnlockItem, 'unlocked'>>,
    isPrimary: boolean
  ): AvatarUnlockItem[] =>
    catalog.map((item) => ({
      ...item,
      unlocked: isPrimary && totalReviews >= item.milestone,
    }));

  const dulceItems = mapList(
    DULCE_MILESTONE_CATALOG,
    dominantBranch === 'DULCE'
  );
  const micheladoItems = mapList(
    MICHELADO_MILESTONE_CATALOG,
    dominantBranch === 'MICHELADO'
  );

  return {
    activeCatalog: dominantBranch === 'DULCE' ? dulceItems : micheladoItems,
    otherCatalog: dominantBranch === 'DULCE' ? micheladoItems : dulceItems,
    highestMilestoneReached,
  };
}

export function inferDominantBranchFromReviews(
  categories: ReviewCategory[]
): { dulceCount: number; micheladoCount: number; dominantBranch: AvatarBranch } {
  let dulceCount = 0;
  let micheladoCount = 0;
  for (const c of categories) {
    if (c === 'MICHELADO') micheladoCount += 1;
    else dulceCount += 1;
  }
  return {
    dulceCount,
    micheladoCount,
    dominantBranch: micheladoCount > dulceCount ? 'MICHELADO' : 'DULCE',
  };
}
