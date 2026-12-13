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

/**
 * Official Universal Cross-Platform Google Maps URLs (iOS, Android & Web, no API key / no Firebase Dynamic Links).
 */
export function buildGoogleMapsSearchUrl(
  name: string,
  address: string,
  municipality: string
): string {
  const query = encodeURIComponent(
    `${name}, ${address}, ${municipality}, Antioquia`
  );
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function buildGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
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

const RAW_LOCATIONS: Array<Omit<GraniLocation, 'googleMapsUrl'>> = [
  // --- CALDAS (Sur del Valle) ---
  {
    id: 'caldas-zoca',
    name: 'Granizados Zoca Cocktails',
    municipality: 'Caldas',
    zone: 'Zona Centro',
    address: 'Cra. 49 #135 Sur-82, Caldas',
    lat: 6.0905,
    lng: -75.6364,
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

export const locations: GraniLocation[] = RAW_LOCATIONS.map((spot) => ({
  ...spot,
  googleMapsUrl: buildGoogleMapsSearchUrl(
    spot.name,
    spot.address,
    spot.municipality
  ),
}));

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
  directionsUrl: string;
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
      directionsUrl: buildGoogleMapsDirectionsUrl(loc.lat, loc.lng),
    }));
}

export const RANKED_LOCATIONS: RankedGraniLocation[] =
  computeRankedLocations(locations);
