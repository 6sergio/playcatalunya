import { describe, expect, it } from 'vitest';
import {
  classifyProvince,
  deriveStoreCode,
  extractCommunityLinks,
  hasPayloadDataChanged,
  normalizeEventKind,
  normalizeStore,
  resolveBarcelonaTime,
  stripLeadingPhpWarnings,
} from './sync-events';

describe('sync-events helpers (Catalunya)', () => {
  it('strips leading PHP JIT warning HTML before valid JSON', () => {
    const raw =
      '<br />\n<b>Warning</b>: preg_match(): Allocation of JIT memory failed<br />\n{"metadata":{"total_items":1},"events":[]}';
    const cleaned = stripLeadingPhpWarnings(raw);
    expect(JSON.parse(cleaned)).toEqual({ metadata: { total_items: 1 }, events: [] });
  });

  it('normalizes event kinds cleanly', () => {
    expect(normalizeEventKind('League Cup', null)).toBe('Cup');
    expect(normalizeEventKind('League Challenge', '')).toBe('Challenge');
    expect(normalizeEventKind('Pre Release', null)).toBe('Prerelease');
    expect(normalizeEventKind('nonpremier TCG', '')).toBe('League');
  });

  it('maps known Catalunya store aliases and derives sensible 3-letter codes', () => {
    const aliases = {
      'EQUILUX JUEGOS': { name: 'Equilux Juegos', code: 'EQU', city: 'Santa Coloma de Gramenet' },
      'MONKEYWORLD13': { name: 'Monkeyworld13', code: 'MKW', city: 'Reus', province: 'Tarragona' as const },
    };

    expect(normalizeStore('EQUILUX JUEGOS', 'Santa Coloma', aliases).code).toBe('EQU');
    expect(normalizeStore('MONKEYWORLD13', 'Reus', aliases).province).toBe('Tarragona');
    expect(deriveStoreCode('El Cau Lúdic')).toBe('CAL');
    expect(deriveStoreCode('Gameria')).toBe('GAM');
  });

  it('classifies Catalunya provinces accurately by postal code', () => {
    expect(classifyProvince('Barcelona', '16 PG. DE ST. JOAN, BARCELONA, 08010, ES', null)).toBe('Barcelona ciudad');
    expect(classifyProvince('Santa Coloma', '11 RAMBLA DEL FONDO, 08922, ES', null)).toBe('Barcelona (Prov.)');
    expect(classifyProvince('Figueres', 'CARRER X, 17600 FIGUERES', null)).toBe('Girona');
    expect(classifyProvince('Reus', 'CARRER Y, 43201 REUS', null)).toBe('Tarragona');
    expect(classifyProvince('Lleida', 'CARRER Z, 25001 LLEIDA', null)).toBe('Lleida');
  });

  it('extracts WhatsApp and Instagram links from store Details text', () => {
    const links = extractCommunityLinks(
      'Más info en chat.whatsapp.com/HmJ8nTEFARe1PnPu6DcWWK y en instagram.com/equiluxjuegos',
    );
    expect(links.whatsappUrl).toBe('https://chat.whatsapp.com/HmJ8nTEFARe1PnPu6DcWWK');
    expect(links.instagramUrl).toBe('https://instagram.com/equiluxjuegos');
  });

  it('converts UTC Start_date to Europe/Madrid for leagues while preserving local time for cups/challenges', () => {
    expect(
      resolveBarcelonaTime({
        time: '16:00:00',
        startInstant: new Date('2026-12-01T16:00:00Z'),
        raw: { Start_date: '2026-12-01T16:00:00Z' },
      }),
    ).toBe('17:00');

    expect(
      resolveBarcelonaTime({
        time: '10:30:00',
        startInstant: null,
        raw: { Start_date: null },
      }),
    ).toBe('10:30');
  });

  it('ignores updatedAt-only changes so GitHub Actions skips empty commits and builds', () => {
    const base = {
      updatedAt: '2026-12-21T20:00:00Z',
      source: 'test',
      region: { name: 'CAT', centerLat: 41.65, centerLon: 1.75, radiusKm: 185, windowStart: '2026-12-01', windowEnd: '2027-04-20' },
      stats: { totalEvents: 0, cups: 0, challenges: 0, prereleases: 0, leagues: 0, storesCount: 0, byProvince: { 'Barcelona ciudad': 0, 'Barcelona (Prov.)': 0, Girona: 0, Tarragona: 0, Lleida: 0 } },
      stores: [],
      weeklyLeagues: {},
      events: [],
    };
    expect(hasPayloadDataChanged(base, { ...base, updatedAt: '2026-12-22T00:00:00Z' })).toBe(false);
    expect(hasPayloadDataChanged(base, { ...base, stats: { ...base.stats, cups: 1 } })).toBe(true);
  });
});
