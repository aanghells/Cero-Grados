export type GraniCategory = 'dulce' | 'michelado';

export interface GraniMetrics {
  presentacion: number; // 0.0 (sin votos) o 1.0 a 5.0
  sabor: number; // 0.0 (sin votos) o 1.0 a 5.0
  licor: number; // 0.0 (sin votos) o 1.0 a 5.0
  precio: number; // 0.0 (sin votos) o 1.0 a 5.0
  atencion: number; // 0.0 (sin votos) o 1.0 a 5.0
}

export interface GraniCategoryStats {
  dulceVotes: number;
  dulceRating: number;
  micheladoVotes: number;
  micheladoRating: number;
}

export interface GraniLocation {
  id: string;
  name: string;
  municipality: string;
  zone: string;
  address: string;
  lat: number;
  lng: number;
  googleMapsUrl: string;
  priceRange: string;
  rating: number;
  votes: number;
  verifiedPhotosCount: number;
  recommendedFlavor: string;
  metrics: GraniMetrics;
  categoryStats: GraniCategoryStats;
  placeholderImage: string;
}

const ZERO_METRICS: GraniMetrics = {
  presentacion: 0,
  sabor: 0,
  licor: 0,
  precio: 0,
  atencion: 0,
};

const ZERO_CATEGORY_STATS: GraniCategoryStats = {
  dulceVotes: 0,
  dulceRating: 0,
  micheladoVotes: 0,
  micheladoRating: 0,
};

/**
 * 24 localidades reales del Valle de Aburrá inicializadas en 0 votos/métricas
 * para lanzamiento limpio con participación 100% real en Dulce y Michelado.
 */
export const locations: GraniLocation[] = [
  // --- CALDAS (Sur del Valle) ---
  {
    id: 'caldas-zoca',
    name: 'Granizados Zoca Cocktails',
    municipality: 'Caldas',
    zone: 'Zona Centro',
    address: 'Cra. 49 #135 Sur-82, Caldas',
    lat: 6.0905,
    lng: -75.6364,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJV22mep6HRo4RXNMt8erOmio',
    priceRange: '$14.000 - $22.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Maracuyá con Vodka',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'caldas-fercho',
    name: 'Fercho Sugar Cocktails',
    municipality: 'Caldas',
    zone: 'Zona Centro',
    address: 'Cra. 49 #26, Caldas',
    lat: 6.0882,
    lng: -75.6371,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJS-2e9GeHRo4RLFnc5rDPBsc',
    priceRange: '$13.000 - $19.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Fresa con Aguardiente',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'caldas-1993',
    name: 'Granizados 1993',
    municipality: 'Caldas',
    zone: 'Sector Parque',
    address: 'Zona Urbana, Caldas',
    lat: 6.0911,
    lng: -75.6358,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJr_sgHmaHRo4R7y8QV-QjQWg',
    priceRange: '$12.000 - $18.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Cereza y Ron Blanco',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },

  // --- LA ESTRELLA ---
  {
    id: 'estrella-zoca',
    name: 'Granizados Zoca Cocktails La Estrella',
    municipality: 'La Estrella',
    zone: 'Parque Principal',
    address: 'Cl. 81 Sur #60-13, La Estrella',
    lat: 6.1561,
    lng: -75.6438,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJw0wVLryBRo4Rrozhuioqqlw',
    priceRange: '$14.000 - $22.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Mango Biche y Vodka',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'estrella-parche',
    name: 'La Terraza del Granizado',
    municipality: 'La Estrella',
    zone: 'Sector El Pedrero',
    address: 'Cl. 79 Sur #58-22, La Estrella',
    lat: 6.1538,
    lng: -75.6392,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJw0wVLryBRo4Rrozhuioqqlw',
    priceRange: '$12.000 - $18.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Frutos Rojos con Ron',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },

  // --- SABANETA ---
  {
    id: 'sabaneta-laofi',
    name: 'LA OFI Granizados',
    municipality: 'Sabaneta',
    zone: 'Sector Parque',
    address: 'Cra. 44 #67 Sur-56, Sabaneta',
    lat: 6.1518,
    lng: -75.6152,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJf7bYQrODRo4RkOv5Qb2Rldw',
    priceRange: '$15.000 - $24.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Maracuyá - Vodka & Jägermeister',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'sabaneta-prisma',
    name: 'Cócteles y Granizados Prisma',
    municipality: 'Sabaneta',
    zone: 'Sector Las Casitas',
    address: 'Cra. 48 #70 Sur-30, Sabaneta',
    lat: 6.1492,
    lng: -75.6169,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJk7P_xLGDRo4RB8w-R11fryk',
    priceRange: '$14.000 - $22.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado Especial de Fresa y Tequila',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'sabaneta-varsity',
    name: 'Varsity Sabaneta',
    municipality: 'Sabaneta',
    zone: 'Cerca al Parque',
    address: 'Cl. 72 Sur #44-29, Sabaneta',
    lat: 6.1504,
    lng: -75.6141,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJnQINBraDRo4RaowAHuSQTo0',
    priceRange: '$13.000 - $20.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado Blue Ice con Ginebra',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'sabaneta-shupa',
    name: 'SHUPA SHOTS Sabaneta',
    municipality: 'Sabaneta',
    zone: 'Betania',
    address: 'Cl. 72 Sur #44-02, Sabaneta',
    lat: 6.1509,
    lng: -75.6135,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJwZFglN6DRo4RuHpFezyRS_M',
    priceRange: '$15.000 - $25.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Kiwi con Ron y Vodka',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },

  // --- ENVIGADO ---
  {
    id: 'envigado-latusa',
    name: 'Granizados La Tusa',
    municipality: 'Envigado',
    zone: 'Zona 9 / Parque Envigado',
    address: 'Cl. 38A Sur #42-17, Envigado',
    lat: 6.1702,
    lng: -75.5861,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJUYojDzKDRo4RN75lQMYAY0o',
    priceRange: '$14.000 - $21.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Lulo con Mezcal o Aguardiente',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'envigado-angel',
    name: 'Granizados Angel Cóctel',
    municipality: 'Envigado',
    zone: 'Sector Parque',
    address: 'Cra. 43 #38A Sur-69, Envigado',
    lat: 6.1698,
    lng: -75.5855,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJDT0j5LmDRo4RqmtB-HU5mt0',
    priceRange: '$13.000 - $19.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Limonada de Coco con Ron',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'envigado-la42',
    name: 'La 42 Granizados',
    municipality: 'Envigado',
    zone: 'Zona 7',
    address: 'Cra. 42 #40C Sur-83, Envigado',
    lat: 6.1685,
    lng: -75.5878,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJO6byTgKDRo4RUbcwHsl5oaw',
    priceRange: '$14.000 - $22.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Mango con Vodka y Tajín',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'envigado-elparche',
    name: 'El Parche Granizados',
    municipality: 'Envigado',
    zone: 'Zona 8',
    address: 'Cl. 40 Sur #45H-13, Envigado',
    lat: 6.1662,
    lng: -75.5892,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJvxRFAACDRo4RCHtUy8jDw0s',
    priceRange: '$12.000 - $18.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Fresa y Limón con Ron',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },

  // --- ITAGÜÍ ---
  {
    id: 'itagi-sofresh',
    name: 'Granizados SO FRESH',
    municipality: 'Itagüí',
    zone: 'Villa Ventura',
    address: 'Cra. 53 #69-12, Itagüí',
    lat: 6.1825,
    lng: -75.6014,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJ_5Zzv6SDRo4RROZe7E4M2Nk',
    priceRange: '$13.000 - $20.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Maracuyá y Tequila',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'itagi-tropical',
    name: 'Granizados Tropical Zone',
    municipality: 'Itagüí',
    zone: 'San Fernando',
    address: 'Cl. 89 #49-35, Itagüí',
    lat: 6.1852,
    lng: -75.5991,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJndFqdb-DRo4RA2jSg4ESoeY',
    priceRange: '$12.000 - $19.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Cereza y Ron Blanco',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'itagi-nieblarosa',
    name: 'Niebla Rosa Granizados',
    municipality: 'Itagüí',
    zone: 'Germania',
    address: 'Cl. 43 #49-20, Itagüí',
    lat: 6.1791,
    lng: -75.6035,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJk0IJ8-ODRo4RkCCOEOjMJhw',
    priceRange: '$13.000 - $18.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Frutos Silvestres con Ginebra',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },

  // --- MEDELLÍN ---
  {
    id: 'medellin-bajocero',
    name: 'Bajo Cero Lab - Provenza',
    municipality: 'Medellín',
    zone: 'El Poblado / Provenza',
    address: 'Cra. 35 #8A-39, El Poblado, Medellín',
    lat: 6.2092,
    lng: -75.5678,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJVaDyIGiDRo4RoRseHVv09qQ',
    priceRange: '$18.000 - $28.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Cereza Silvestre & Tequila Reposado',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'medellin-siglo22',
    name: 'Granizados Siglo 22 - Laureles',
    municipality: 'Medellín',
    zone: 'Laureles / Primer Parque',
    address: 'Tv. 39D #39B-96, Laureles, Medellín',
    lat: 6.2448,
    lng: -75.5902,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJ6aB-g9gpRI4RjX68OpxU0tA',
    priceRange: '$15.000 - $25.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Mango Biche + Vodka & Tequila',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'medellin-iceparadise',
    name: 'Ice Paradise - Laureles',
    municipality: 'Medellín',
    zone: 'Laureles',
    address: 'Cq. 4 #72-58, Laureles, Medellín',
    lat: 6.2435,
    lng: -75.5921,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJ61EghZ4pRI4RkEmW6J9lwd4',
    priceRange: '$14.000 - $22.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Maracuyá con Triple Sec',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'medellin-antioquia',
    name: 'Granizados Barrio Antioquia',
    municipality: 'Medellín',
    zone: 'Guayabal',
    address: 'Cra. 65A #25-88, Guayabal, Medellín',
    lat: 6.2231,
    lng: -75.5842,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJX6W3zcQpRI4RkeTI2-nYgiU',
    priceRange: '$12.000 - $18.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Mora con Ron Blanco',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },

  // --- BELLO (Norte del Valle) ---
  {
    id: 'bello-epifania',
    name: 'Emojis Cocktail Epifanía',
    municipality: 'Bello',
    zone: 'El Cairo',
    address: 'Tv. 56A #57-23, Bello',
    lat: 6.3341,
    lng: -75.5602,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJW66xe7AvRI4RDHi4PNYPH0Q',
    priceRange: '$14.000 - $22.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Cereza Ácida + Jägermeister',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'bello-revival',
    name: 'Revival Granizados & Shots',
    municipality: 'Bello',
    zone: 'San Andrés',
    address: 'Cl. 59 #46-90, Bello',
    lat: 6.3365,
    lng: -75.5581,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJxR12JbEvRI4Rbc7SurC6qdU',
    priceRange: '$13.000 - $19.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Mango Maracuyá con Vodka',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
  {
    id: 'bello-santossorbos',
    name: 'Santos Sorbos Bello',
    municipality: 'Bello',
    zone: 'C.C. Estación Bello',
    address: 'Dg. 55 #37-41 Local 121, Bello',
    lat: 6.3312,
    lng: -75.5539,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJqSOq5t4vRI4Rg3gDAT2shQw',
    priceRange: '$14.000 - $21.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Maracuyá con Ginebra',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },

  // --- COPACABANA (Norte) ---
  {
    id: 'copacabana-zoca',
    name: 'Granizados Zoca Copacabana',
    municipality: 'Copacabana',
    zone: 'Sector Parque',
    address: 'Cl. 50 #49-21, Copacabana',
    lat: 6.3472,
    lng: -75.5115,
    googleMapsUrl: 'https://maps.app.goo.gl/ChIJW66xe7AvRI4RDHi4PNYPH0Q',
    priceRange: '$13.000 - $19.000 COP',
    rating: 0,
    votes: 0,
    verifiedPhotosCount: 0,
    recommendedFlavor: 'Granizado de Lulo con Ron y Limón',
    metrics: { ...ZERO_METRICS },
    categoryStats: { ...ZERO_CATEGORY_STATS },
    placeholderImage: '/images/grani-default.jpg',
  },
];

export const MUNICIPALITIES = [
  'Todos',
  'Medellín',
  'Sabaneta',
  'Envigado',
  'Bello',
  'Itagüí',
  'Caldas',
  'La Estrella',
  'Copacabana',
] as const;

export type MunicipalityFilter = (typeof MUNICIPALITIES)[number];

export interface RankedGraniLocation extends GraniLocation {
  rank: number;
  resolvedImage: string;
}

export function resolveStudioFlavorImage(loc: GraniLocation): string {
  if (
    loc.placeholderImage &&
    loc.placeholderImage !== '/images/grani-default.jpg'
  ) {
    return loc.placeholderImage;
  }

  const flavor = loc.recommendedFlavor.toLowerCase();
  if (flavor.includes('jäger') || flavor.includes('jager')) {
    return '/spots/spot-5-jager.jpg';
  }
  if (flavor.includes('blue') || flavor.includes('coco')) {
    return '/spots/spot-4-blue.jpg';
  }
  if (flavor.includes('mango') || flavor.includes('kiwi')) {
    return '/spots/spot-8-mango.jpg';
  }
  if (flavor.includes('maracuyá') || flavor.includes('maracuya')) {
    return '/spots/spot-2-maracuya.jpg';
  }
  if (flavor.includes('lulo')) {
    return '/spots/spot-6-lulo.jpg';
  }
  if (flavor.includes('mora')) {
    return '/spots/spot-7-mora.jpg';
  }
  if (flavor.includes('frutos') || flavor.includes('fresa')) {
    return '/spots/spot-3-frutos.jpg';
  }
  return '/spots/spot-1-cereza.jpg';
}

export function computeRankedLocations(
  source: GraniLocation[],
  categoryFilter: 'all' | GraniCategory = 'all'
): RankedGraniLocation[] {
  return [...source]
    .sort((a, b) => {
      const aRating =
        categoryFilter === 'dulce'
          ? a.categoryStats.dulceRating
          : categoryFilter === 'michelado'
            ? a.categoryStats.micheladoRating
            : a.rating;
      const bRating =
        categoryFilter === 'dulce'
          ? b.categoryStats.dulceRating
          : categoryFilter === 'michelado'
            ? b.categoryStats.micheladoRating
            : b.rating;

      const aVotes =
        categoryFilter === 'dulce'
          ? a.categoryStats.dulceVotes
          : categoryFilter === 'michelado'
            ? a.categoryStats.micheladoVotes
            : a.votes;
      const bVotes =
        categoryFilter === 'dulce'
          ? b.categoryStats.dulceVotes
          : categoryFilter === 'michelado'
            ? b.categoryStats.micheladoVotes
            : b.votes;

      if (bRating !== aRating) return bRating - aRating;
      if (bVotes !== aVotes) return bVotes - aVotes;
      if (b.verifiedPhotosCount !== a.verifiedPhotosCount) {
        return b.verifiedPhotosCount - a.verifiedPhotosCount;
      }
      return a.name.localeCompare(b.name, 'es');
    })
    .map((loc, index) => ({
      ...loc,
      rank: index + 1,
      resolvedImage: resolveStudioFlavorImage(loc),
    }));
}

export const RANKED_LOCATIONS: RankedGraniLocation[] =
  computeRankedLocations(locations);
