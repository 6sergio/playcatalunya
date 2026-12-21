export type GameCode = 'TCG' | 'VG' | 'GO';

export type EventKind = 'Cup' | 'Challenge' | 'Prerelease' | 'League';

export type ProvinceZone =
  | 'Barcelona ciudad'
  | 'Barcelona (Prov.)'
  | 'Girona'
  | 'Tarragona'
  | 'Lleida';

export interface StoreLinks {
  websiteUrl: string | null;
  registrationUrl: string | null;
  instagramUrl: string | null;
  whatsappUrl: string | null;
}

export interface CleanEvent {
  id: string;
  tournamentId: string | null;
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  game: GameCode;
  games: GameCode[];
  type: EventKind;
  store: string;
  storeCode: string;
  rawStore: string;
  city: string;
  province: ProvinceZone;
  address: string;
  latitude: number | null;
  longitude: number | null;
  distanceKm: number | null;
  admission: string | null;
  details: string | null;
  pokemonUrl: string | null;
  registrationUrl: string | null;
  websiteUrl: string | null;
  instagramUrl: string | null;
  whatsappUrl: string | null;
  mapsUrl: string;
  status: string | null;
}

export interface WeeklyLeagueSlot {
  store: string;
  storeCode: string;
  city: string;
  province: ProvinceZone;
  time: string;
  games: GameCode[];
  mapsUrl: string;
  address: string;
  source: 'api' | 'manual';
}

export interface StoreSummary {
  name: string;
  code: string;
  city: string;
  province: ProvinceZone;
  address: string;
  mapsUrl: string;
  websiteUrl: string | null;
  registrationUrl: string | null;
  instagramUrl: string | null;
  whatsappUrl: string | null;
  eventCount: number;
  cupsCount: number;
  challengesCount: number;
  prereleasesCount: number;
  distanceKm: number | null;
}

export interface EventsPayload {
  updatedAt: string;
  source: string;
  region: {
    name: string;
    centerLat: number;
    centerLon: number;
    radiusKm: number;
    windowStart: string;
    windowEnd: string;
  };
  stats: {
    totalEvents: number;
    cups: number;
    challenges: number;
    prereleases: number;
    leagues: number;
    storesCount: number;
    byProvince: Record<ProvinceZone, number>;
  };
  stores: StoreSummary[];
  weeklyLeagues: Record<string, WeeklyLeagueSlot[]>; // keys: '1'..'7' (Monday..Sunday)
  events: CleanEvent[];
}
