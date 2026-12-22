import { describe, expect, it } from 'vitest';
import type { CleanEvent } from '../types/events';
import {
  buildGoogleCalendarUrl,
  buildMonthGrid,
  generateEventsIcs,
  getUpcomingWeekendRange,
  isSameUrl,
} from './calendar';

const sampleEvent: CleanEvent = {
  id: 'ev-1',
  tournamentId: '26-12-001234',
  name: 'League Cup TCG · Equilux Juegos',
  date: '2027-01-17',
  time: '10:30',
  game: 'TCG',
  games: ['TCG'],
  type: 'Cup',
  store: 'Equilux Juegos',
  storeCode: 'EQU',
  rawStore: 'EQUILUX JUEGOS',
  city: 'Santa Coloma de Gramenet',
  province: 'Barcelona (Prov.)',
  address: 'Rambla del Fondo, 11, 08922 Santa Coloma de Gramenet',
  latitude: 41.45,
  longitude: 2.21,
  distanceKm: 8.4,
  admission: '15€',
  details: 'Suizo Bo3 + Top Cut',
  pokemonUrl: 'https://events.pokemon.com/',
  registrationUrl: 'https://equiluxjuegos.com/',
  websiteUrl: 'https://equiluxjuegos.com/',
  instagramUrl: null,
  whatsappUrl: null,
  mapsUrl: 'https://maps.google.com/?q=Equilux',
  status: 'sanctioned',
};

describe('calendar utilities', () => {
  it('builds a Monday-first calendar grid', () => {
    const cells = buildMonthGrid(2027, 0);
    expect(cells.length).toBe(35);
    expect(cells[0].iso).toBe('2026-12-28');
  });

  it('generates valid Google Calendar template links and RFC 5545 .ics output', () => {
    const gcal = buildGoogleCalendarUrl(sampleEvent);
    expect(gcal).toContain('calendar.google.com/calendar/render');
    expect(gcal).toContain('20270117T103000%2F20270117T163000');

    const ics = generateEventsIcs([sampleEvent]);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VTIMEZONE');
    expect(ics).toContain('TZID:Europe/Madrid');
    expect(ics).toContain('END:VTIMEZONE');
    expect(ics).toContain('UID:ev-1@playcatalunya.vercel.app');
    expect(ics).toContain('DTSTART;TZID=Europe/Madrid:20270117T103000');
    expect(ics).toContain('DTEND;TZID=Europe/Madrid:20270117T163000');
    expect(ics).toContain('SUMMARY:[EQU] Cup · Equilux Juegos');
    expect(ics).toContain('END:VCALENDAR');
  });

  it('emits auto-refresh headers and deterministic DTSTAMP for subscribable feeds', () => {
    const ics = generateEventsIcs([sampleEvent], 'Play Catalunya Feed', {
      dtstampIso: '2026-12-22T09:00:00.000Z',
      refreshHours: 6,
    });
    expect(ics).toContain('REFRESH-INTERVAL;VALUE=DURATION:PT6H');
    expect(ics).toContain('X-PUBLISHED-TTL:PT6H');
    expect(ics).toContain('DTSTAMP:20261222T090000Z');
  });

  it('computes upcoming weekend range across weekdays, Saturday, Sunday, and month boundaries', () => {
    expect(getUpcomingWeekendRange('2026-12-22')).toEqual({
      startIso: '2026-12-26',
      endIso: '2026-12-27',
    });
    expect(getUpcomingWeekendRange('2026-12-26')).toEqual({
      startIso: '2026-12-26',
      endIso: '2026-12-27',
    });
    expect(getUpcomingWeekendRange('2026-12-27')).toEqual({
      startIso: '2026-12-27',
      endIso: '2026-12-27',
    });
    expect(getUpcomingWeekendRange('2026-12-30')).toEqual({
      startIso: '2027-01-02',
      endIso: '2027-01-03',
    });
  });

  it('detects equivalent store URLs ignoring protocol, www, and trailing slash', () => {
    expect(isSameUrl('https://www.ingeniobcn.com/', 'http://ingeniobcn.com')).toBe(true);
    expect(isSameUrl('https://equiluxjuegos.com/torneos', 'https://equiluxjuegos.com/')).toBe(false);
    expect(isSameUrl(null, 'https://equiluxjuegos.com/')).toBe(false);
  });
});
