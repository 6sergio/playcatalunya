import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  PokeDataEvents,
  addIsoDays,
  distanceBetween,
  toIsoDate,
  type PokemonEvent,
} from 'pokedata-events';
import type {
  CleanEvent,
  EventKind,
  EventsPayload,
  GameCode,
  ProvinceZone,
  StoreSummary,
  WeeklyLeagueSlot,
} from '../src/types/events';
import { generateEventsIcs } from '../src/utils/calendar';

interface StoreAliasEntry {
  name: string;
  code: string;
  city?: string;
  province?: ProvinceZone;
  website?: string;
  registrationUrl?: string;
  instagram?: string;
  whatsapp?: string;
}

interface StoresConfig {
  aliases: Record<string, StoreAliasEntry>;
}

const CATALUNYA_CENTER = { latitude: 41.65, longitude: 1.75 };
const BCN_REF = { latitude: 41.3851, longitude: 2.1734 };
const RADIUS_KM = 185;

/**
 * Strips occasional leading PHP warning HTML emitted by pokedata.ovh before the JSON payload.
 */
export function stripLeadingPhpWarnings(rawText: string): string {
  const firstBrace = rawText.indexOf('{');
  if (firstBrace > 0) {
    return rawText.slice(firstBrace);
  }
  return rawText;
}

const sanitizingFetch: typeof fetch = async (input, init) => {
  const response = await globalThis.fetch(input, init);
  const text = await response.text();
  const cleaned = stripLeadingPhpWarnings(text);
  return new Response(cleaned, {
    status: response.status,
    statusText: response.statusText,
    headers: {
      'content-type': 'application/json; charset=utf-8',
    },
  });
};

export function normalizeEventKind(rawType: string | null, rawName: string | null): EventKind {
  const combined = `${rawType ?? ''} ${rawName ?? ''}`.toLowerCase();
  if (combined.includes('cup')) return 'Cup';
  if (combined.includes('challenge')) return 'Challenge';
  if (
    combined.includes('pre release') ||
    combined.includes('prerelease') ||
    combined.includes('pre-release')
  ) {
    return 'Prerelease';
  }
  return 'League';
}

export function normalizeGames(event: PokemonEvent): GameCode[] {
  const set = new Set<GameCode>();
  for (const g of event.games) {
    const token = g.toLowerCase();
    if (token === 'tcg') set.add('TCG');
    else if (token === 'vg' || token === 'vgc') set.add('VG');
    else if (token === 'go' || token === 'pgo') set.add('GO');
  }
  if (set.size === 0) {
    const typeStr = (event.type ?? '').toLowerCase();
    if (typeStr.includes('vg')) set.add('VG');
    else if (typeStr.includes('go')) set.add('GO');
    else set.add('TCG');
  }
  return Array.from(set);
}

function toTitleCase(input: string): string {
  return input
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function deriveStoreCode(storeName: string): string {
  const words = storeName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(
      (w) =>
        !['DE', 'DEL', 'LA', 'EL', 'ELS', 'LES', 'BCN', 'GAMES', 'JUEGOS', 'STORE'].includes(
          w.toUpperCase(),
        ),
    );

  if (words.length >= 3) {
    return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
  }
  if (words.length === 2) {
    return (words[0].slice(0, 2) + words[1][0]).toUpperCase();
  }
  const single = words[0] || storeName.replace(/[^a-zA-Z0-9]/g, '');
  return single.slice(0, 3).toUpperCase() || 'CAT';
}

export function extractPostalCode(address: string, postalCode: string | null): string | null {
  if (postalCode && /^\d{5}$/.test(postalCode.trim())) {
    return postalCode.trim();
  }
  const match = address.match(/\b(08|17|25|43)\d{3}\b/);
  return match ? match[0] : null;
}

export function isCatalunyaEvent(ev: PokemonEvent): boolean {
  const state = (ev.address.state ?? '').toLowerCase();
  const address = ev.address.street ?? '';
  const cp = extractPostalCode(address, ev.address.postalCode);
  if (cp && /^(08|17|25|43)/.test(cp)) return true;
  if (
    state.includes('catalu') ||
    state.includes('catalon') ||
    state === 'ct' ||
    state.includes('barcelona') ||
    state.includes('girona') ||
    state.includes('gerona') ||
    state.includes('tarragona') ||
    state.includes('lleida') ||
    state.includes('lérida') ||
    state.includes('lerida')
  ) {
    return true;
  }
  return false;
}

export function classifyProvince(
  city: string,
  address: string,
  postalCode: string | null,
  overrideProvince?: ProvinceZone,
): ProvinceZone {
  if (overrideProvince) return overrideProvince;

  const cp = extractPostalCode(address, postalCode);
  const normCity = city.trim().toLowerCase();
  const normAddr = address.toLowerCase();

  if (cp) {
    if (cp.startsWith('17')) return 'Girona';
    if (cp.startsWith('43')) return 'Tarragona';
    if (cp.startsWith('25')) return 'Lleida';
    if (cp.startsWith('080')) return 'Barcelona ciudad';
    if (cp.startsWith('08')) return 'Barcelona (Prov.)';
  }

  if (normAddr.includes('girona') || normAddr.includes('gerona') || normCity.includes('girona')) {
    return 'Girona';
  }
  if (normAddr.includes('tarragona') || normCity.includes('tarragona') || normCity.includes('reus')) {
    return 'Tarragona';
  }
  if (normAddr.includes('lleida') || normAddr.includes('lérida') || normCity.includes('lleida')) {
    return 'Lleida';
  }
  if (normCity === 'barcelona') {
    return 'Barcelona ciudad';
  }
  return 'Barcelona (Prov.)';
}

export function extractCommunityLinks(details: string | null): {
  whatsappUrl: string | null;
  instagramUrl: string | null;
} {
  if (!details) return { whatsappUrl: null, instagramUrl: null };

  const waMatch = details.match(/(?:https?:\/\/)?(chat\.whatsapp\.com\/[^\s)\],]+)/i);
  const igMatch = details.match(/(?:https?:\/\/)?(?:www\.)?(instagram\.com\/[^\s)\],]+)/i);

  return {
    whatsappUrl: waMatch ? `https://${waMatch[1]}` : null,
    instagramUrl: igMatch ? `https://${igMatch[1]}` : null,
  };
}

export function normalizeStore(
  rawShop: string | null,
  rawCity: string | null,
  aliases: Record<string, StoreAliasEntry>,
): {
  name: string;
  code: string;
  city: string;
  province?: ProvinceZone;
  website: string | null;
  registrationUrl: string | null;
  instagram: string | null;
  whatsapp: string | null;
} {
  const key = (rawShop ?? '').trim().toUpperCase();
  const matched = aliases[key];
  if (matched) {
    return {
      name: matched.name,
      code: matched.code,
      city: matched.city ?? (rawCity?.trim() || 'Barcelona'),
      province: matched.province,
      website: matched.website ?? null,
      registrationUrl: matched.registrationUrl ?? null,
      instagram: matched.instagram ?? null,
      whatsapp: matched.whatsapp ?? null,
    };
  }
  const cleanName = rawShop ? toTitleCase(rawShop.trim()) : 'Tienda Play! Pokémon';
  return {
    name: cleanName,
    code: deriveStoreCode(cleanName),
    city: rawCity?.trim() || 'Catalunya',
    website: null,
    registrationUrl: null,
    instagram: null,
    whatsapp: null,
  };
}

function buildMapsUrl(store: string, address: string, lat: number | null, lon: number | null): string {
  if (address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store}, ${address}`)}`;
  }
  if (lat !== null && lon !== null) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store}, Catalunya`)}`;
}

function cleanPokemonUrl(url: string | null): string | null {
  if (!url) return null;
  if (url.endsWith('//') || url.endsWith('play-pokemon-tournaments/')) {
    return null;
  }
  return url;
}

function formatAdmission(ev: PokemonEvent): string | null {
  const value =
    ev.admission.general || ev.admission.masters || ev.admission.seniors || ev.admission.juniors;
  return value ? value.trim() : null;
}

export function resolveBarcelonaTime(ev: Pick<PokemonEvent, 'time' | 'startInstant' | 'raw'>): string {
  const rawStart = typeof ev.raw?.Start_date === 'string' ? ev.raw.Start_date : '';
  if (ev.startInstant && rawStart.endsWith('Z')) {
    const formatted = new Intl.DateTimeFormat('es-ES', {
      timeZone: 'Europe/Madrid',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(ev.startInstant);
    return formatted.slice(0, 5);
  }
  return ev.time ? ev.time.slice(0, 5) : '17:00';
}

export function normalizeApiEvent(
  ev: PokemonEvent,
  aliases: Record<string, StoreAliasEntry>,
): CleanEvent | null {
  if (!ev.date) return null;
  if (!isCatalunyaEvent(ev)) return null;

  const storeInfo = normalizeStore(ev.shop, ev.address.city, aliases);
  const kind = normalizeEventKind(ev.type, ev.name);
  const games = normalizeGames(ev);
  const primaryGame: GameCode = games.includes('TCG') ? 'TCG' : games[0];
  const rawAddress =
    ev.address.street?.trim() || [ev.address.city, ev.address.state].filter(Boolean).join(', ');
  const time = resolveBarcelonaTime(ev);
  const province = classifyProvince(
    storeInfo.city,
    rawAddress,
    ev.address.postalCode,
    storeInfo.province,
  );
  const extractedLinks = extractCommunityLinks(ev.details);

  const distanceKm = ev.coordinates
    ? Math.round(distanceBetween(BCN_REF, ev.coordinates, 'km') * 10) / 10
    : null;

  const fallbackName =
    kind === 'League'
      ? `Liga ${primaryGame} · ${storeInfo.name}`
      : `${kind === 'Cup' ? 'League Cup' : kind === 'Challenge' ? 'League Challenge' : 'Prerelease'} ${primaryGame} · ${storeInfo.name}`;

  return {
    id: ev.id || `${ev.date}-${time}-${storeInfo.code}-${kind}`,
    tournamentId: ev.tournamentId,
    name: ev.name?.trim() || fallbackName,
    date: ev.date,
    time,
    game: primaryGame,
    games,
    type: kind,
    store: storeInfo.name,
    storeCode: storeInfo.code,
    rawStore: ev.shop?.trim() || storeInfo.name,
    city: storeInfo.city,
    province,
    address: rawAddress,
    latitude: ev.coordinates?.latitude ?? null,
    longitude: ev.coordinates?.longitude ?? null,
    distanceKm,
    admission: formatAdmission(ev),
    details: ev.details?.trim() || null,
    pokemonUrl: cleanPokemonUrl(ev.pokemonUrl),
    registrationUrl: ev.registrationWebsite?.trim() || storeInfo.registrationUrl,
    websiteUrl: ev.website?.trim() || storeInfo.website,
    instagramUrl: storeInfo.instagram || extractedLinks.instagramUrl,
    whatsappUrl: storeInfo.whatsapp || extractedLinks.whatsappUrl,
    mapsUrl: buildMapsUrl(
      storeInfo.name,
      rawAddress,
      ev.coordinates?.latitude ?? null,
      ev.coordinates?.longitude ?? null,
    ),
    status: ev.status,
  };
}

function buildWeeklyLeagues(events: CleanEvent[]): Record<string, WeeklyLeagueSlot[]> {
  const byWeekday: Record<string, Map<string, WeeklyLeagueSlot>> = {
    '1': new Map(),
    '2': new Map(),
    '3': new Map(),
    '4': new Map(),
    '5': new Map(),
    '6': new Map(),
    '7': new Map(),
  };

  for (const ev of events) {
    if (ev.type !== 'League') continue;
    const [y, m, d] = ev.date.split('-').map(Number);
    const jsDay = new Date(y, m - 1, d, 12, 0, 0).getDay();
    const weekdayKey = String(jsDay === 0 ? 7 : jsDay);
    const dedupKey = `${ev.store}::${ev.time}`;

    const existing = byWeekday[weekdayKey].get(dedupKey);
    if (existing) {
      existing.games = Array.from(new Set([...existing.games, ...ev.games]));
    } else {
      byWeekday[weekdayKey].set(dedupKey, {
        store: ev.store,
        storeCode: ev.storeCode,
        city: ev.city,
        province: ev.province,
        time: ev.time,
        games: [...ev.games],
        mapsUrl: ev.mapsUrl,
        address: ev.address,
        source: 'api',
      });
    }
  }

  const out: Record<string, WeeklyLeagueSlot[]> = {};
  for (const key of Object.keys(byWeekday)) {
    out[key] = Array.from(byWeekday[key].values()).sort(
      (a, b) => a.time.localeCompare(b.time) || a.store.localeCompare(b.store),
    );
  }
  return out;
}

function buildStoreSummaries(events: CleanEvent[]): StoreSummary[] {
  const map = new Map<string, StoreSummary>();
  for (const ev of events) {
    const existing = map.get(ev.store);
    if (existing) {
      existing.eventCount += 1;
      if (ev.type === 'Cup') existing.cupsCount += 1;
      if (ev.type === 'Challenge') existing.challengesCount += 1;
      if (ev.type === 'Prerelease') existing.prereleasesCount += 1;
      if (!existing.websiteUrl && ev.websiteUrl) existing.websiteUrl = ev.websiteUrl;
      if (!existing.registrationUrl && ev.registrationUrl) existing.registrationUrl = ev.registrationUrl;
      if (!existing.instagramUrl && ev.instagramUrl) existing.instagramUrl = ev.instagramUrl;
      if (!existing.whatsappUrl && ev.whatsappUrl) existing.whatsappUrl = ev.whatsappUrl;
    } else {
      map.set(ev.store, {
        name: ev.store,
        code: ev.storeCode,
        city: ev.city,
        province: ev.province,
        address: ev.address,
        mapsUrl: ev.mapsUrl,
        websiteUrl: ev.websiteUrl,
        registrationUrl: ev.registrationUrl,
        instagramUrl: ev.instagramUrl,
        whatsappUrl: ev.whatsappUrl,
        eventCount: 1,
        cupsCount: ev.type === 'Cup' ? 1 : 0,
        challengesCount: ev.type === 'Challenge' ? 1 : 0,
        prereleasesCount: ev.type === 'Prerelease' ? 1 : 0,
        distanceKm: ev.distanceKm,
      });
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => b.eventCount - a.eventCount || a.name.localeCompare(b.name),
  );
}

export function hasPayloadDataChanged(
  previous: EventsPayload | null,
  next: EventsPayload,
): boolean {
  if (!previous) return true;
  const fingerprint = (p: EventsPayload) =>
    JSON.stringify({
      stats: p.stats,
      stores: p.stores,
      weeklyLeagues: p.weeklyLeagues,
      events: p.events,
    });
  return fingerprint(previous) !== fingerprint(next);
}

async function main() {
  const configPath = resolve(process.cwd(), 'data', 'stores-config.json');
  const config = JSON.parse(readFileSync(configPath, 'utf8')) as StoresConfig;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const windowStart = toIsoDate(startOfMonth, 'start');
  const windowEnd = addIsoDays(toIsoDate(now, 'now'), 120);

  console.log(
    `Syncing Play! Pokémon Catalunya events (${windowStart} -> ${windowEnd}, ${RADIUS_KM} km)...`,
  );

  const client = new PokeDataEvents({
    fetch: sanitizingFetch,
    timeoutMs: 25_000,
    retries: 2,
  });

  const collection = await client
    .query()
    .countries('ES')
    .near(CATALUNYA_CENTER.latitude, CATALUNYA_CENTER.longitude, RADIUS_KM, 'km')
    .between(windowStart, windowEnd)
    .fetchAll({ maxPages: 15 });

  const dedup = new Map<string, CleanEvent>();
  for (const raw of collection.events) {
    const clean = normalizeApiEvent(raw, config.aliases);
    if (!clean) continue;
    // Deduplicate identical same-store + same-date + same-time + same-type + same-game entries
    const semanticKey = `${clean.date}|${clean.time}|${clean.store}|${clean.type}|${clean.games.join(',')}`;
    const existing = dedup.get(semanticKey);
    if (!existing) {
      dedup.set(semanticKey, clean);
    } else if (!existing.details && clean.details) {
      dedup.set(semanticKey, clean);
    }
  }

  const events = Array.from(dedup.values()).sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      a.time.localeCompare(b.time) ||
      a.store.localeCompare(b.store),
  );

  const stores = buildStoreSummaries(events);
  const weeklyLeagues = buildWeeklyLeagues(events);

  const byProvince: Record<ProvinceZone, number> = {
    'Barcelona ciudad': 0,
    'Barcelona (Prov.)': 0,
    Girona: 0,
    Tarragona: 0,
    Lleida: 0,
  };
  for (const ev of events) {
    byProvince[ev.province] += 1;
  }

  const payload: EventsPayload = {
    updatedAt: new Date().toISOString(),
    source: 'Play! Pokémon Event Locator (vía pokedata.ovh/events/apiv2)',
    region: {
      name: 'Catalunya (Barcelona · Girona · Tarragona · Lleida)',
      centerLat: CATALUNYA_CENTER.latitude,
      centerLon: CATALUNYA_CENTER.longitude,
      radiusKm: RADIUS_KM,
      windowStart,
      windowEnd,
    },
    stats: {
      totalEvents: events.length,
      cups: events.filter((e) => e.type === 'Cup').length,
      challenges: events.filter((e) => e.type === 'Challenge').length,
      prereleases: events.filter((e) => e.type === 'Prerelease').length,
      leagues: events.filter((e) => e.type === 'League').length,
      storesCount: stores.length,
      byProvince,
    },
    stores,
    weeklyLeagues,
    events,
  };

  const outDir = resolve(process.cwd(), 'public', 'data');
  mkdirSync(outDir, { recursive: true });
  const outPath = resolve(outDir, 'events_clean.json');
  const icsPath = resolve(outDir, 'tcg-competitive.ics');
  const forceWrite = process.argv.includes('--force');

  let existingPayload: EventsPayload | null = null;
  if (existsSync(outPath)) {
    try {
      existingPayload = JSON.parse(readFileSync(outPath, 'utf8')) as EventsPayload;
    } catch {
      existingPayload = null;
    }
  }

  const dataChanged = forceWrite || hasPayloadDataChanged(existingPayload, payload);
  const icsMissing = !existsSync(icsPath);

  if (!dataChanged && !icsMissing) {
    console.log(
      `No changes detected in Catalunya events (${payload.stats.totalEvents} events across ${payload.stats.storesCount} stores). Skipping write to avoid unnecessary commits/deploys.`,
    );
    return;
  }

  if (dataChanged) {
    writeFileSync(outPath, JSON.stringify(payload), 'utf8');
  }

  const competitiveTcg = events.filter((ev) => ev.type !== 'League' && ev.games.includes('TCG'));
  const feedIcs = generateEventsIcs(
    competitiveTcg,
    'Play Catalunya · Torneos TCG (Cups & Challenges)',
    {
      dtstampIso: dataChanged ? payload.updatedAt : (existingPayload?.updatedAt ?? payload.updatedAt),
      refreshHours: 6,
    },
  );
  writeFileSync(icsPath, feedIcs, 'utf8');

  console.log(
    `Done! Saved ${payload.stats.totalEvents} Catalunya events (${payload.stats.cups} Cups, ${payload.stats.challenges} Challenges, ${payload.stats.prereleases} Prereleases, ${payload.stats.leagues} Leagues) across ${payload.stats.storesCount} stores + subscribable ICS (${competitiveTcg.length} competitive TCG events).`,
  );
  console.log('By province:', byProvince);
}

if (process.argv[1]?.includes('sync-events')) {
  main().catch((err) => {
    console.error('Sync failed:', err);
    process.exit(1);
  });
}
