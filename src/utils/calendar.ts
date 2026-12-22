import type { CleanEvent, EventKind } from '../types/events';

export interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function buildMonthGrid(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const lastDay = new Date(year, monthIndex + 1, 0, 12, 0, 0, 0);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const totalCells = startOffset + lastDay.getDate() > 35 ? 42 : 35;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const d = new Date(year, monthIndex, 1 - startOffset + i, 12, 0, 0, 0);
    cells.push({
      iso: toIsoDate(d),
      day: d.getDate(),
      inCurrentMonth: d.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function formatMonthTitle(year: number, monthIndex: number, localeCode = 'es-ES'): string {
  const d = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  const raw = new Intl.DateTimeFormat(localeCode, { month: 'long', year: 'numeric' }).format(d);
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatLongDate(iso: string, localeCode = 'es-ES'): string {
  const d = parseIsoDate(iso);
  const raw = new Intl.DateTimeFormat(localeCode, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatUpdatedAt(iso: string, localeCode = 'es-ES'): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat(localeCode, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export const EVENT_KIND_META: Record<EventKind, { emoji: string; priority: number }> = {
  Cup: { emoji: '🏆', priority: 0 },
  Challenge: { emoji: '⚡', priority: 1 },
  Prerelease: { emoji: '🎁', priority: 2 },
  League: { emoji: '🎴', priority: 3 },
};

export function sortEventsForDisplay(events: CleanEvent[]): CleanEvent[] {
  return [...events].sort((a, b) => {
    const dateCmp = a.date.localeCompare(b.date);
    if (dateCmp !== 0) return dateCmp;
    const prioCmp = EVENT_KIND_META[a.type].priority - EVENT_KIND_META[b.type].priority;
    if (prioCmp !== 0) return prioCmp;
    const timeCmp = a.time.localeCompare(b.time);
    if (timeCmp !== 0) return timeCmp;
    return a.store.localeCompare(b.store);
  });
}

function escapeIcs(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function addHoursToLocalTime(
  isoDate: string,
  hhmm: string,
  hoursToAdd: number,
): { date: string; time: string } {
  const [y, m, d] = isoDate.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  const dt = new Date(y, m - 1, d, hh + hoursToAdd, mm, 0, 0);
  return {
    date: toIsoDate(dt),
    time: `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`,
  };
}

function compactDateTime(isoDate: string, hhmm: string): string {
  return `${isoDate.replace(/-/g, '')}T${hhmm.replace(':', '')}00`;
}

export function buildGoogleCalendarUrl(ev: CleanEvent): string {
  const duration = ev.type === 'Cup' ? 6 : ev.type === 'Challenge' ? 4 : 3;
  const end = addHoursToLocalTime(ev.date, ev.time, duration);
  const dates = `${compactDateTime(ev.date, ev.time)}/${compactDateTime(end.date, end.time)}`;
  const detailsParts = [
    `${ev.type} (${ev.games.join(' / ')})`,
    ev.admission ? `Inscripción: ${ev.admission}` : '',
    ev.tournamentId ? `ID Torneo: ${ev.tournamentId}` : '',
    ev.pokemonUrl ? `Oficial: ${ev.pokemonUrl}` : '',
    ev.details ? `\n${ev.details}` : '',
  ].filter(Boolean);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${EVENT_KIND_META[ev.type].emoji} ${ev.type} · ${ev.store} (${ev.game})`,
    dates,
    location: ev.address ? `${ev.store}, ${ev.address}` : `${ev.store}, ${ev.city}`,
    details: detailsParts.join('\n'),
    ctz: 'Europe/Madrid',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function getUpcomingWeekendRange(todayIso: string): { startIso: string; endIso: string } {
  const base = parseIsoDate(todayIso);
  const day = base.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  if (day === 0) {
    return { startIso: todayIso, endIso: todayIso };
  }
  const addDays = (offset: number) => {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset, 12, 0, 0, 0);
    return toIsoDate(d);
  };
  if (day === 6) {
    return { startIso: todayIso, endIso: addDays(1) };
  }
  const daysToSat = 6 - day;
  return { startIso: addDays(daysToSat), endIso: addDays(daysToSat + 1) };
}

export function isSameUrl(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const normalize = (u: string) =>
    u
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\/(www\.)?/, '')
      .replace(/\/+$/, '');
  return normalize(a) === normalize(b);
}

const EUROPE_MADRID_VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  'TZID:Europe/Madrid',
  'X-LIC-LOCATION:Europe/Madrid',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'TZNAME:CEST',
  'DTSTART:19700329T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'TZNAME:CET',
  'DTSTART:19701025T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'END:VTIMEZONE',
];

export interface GenerateIcsOptions {
  dtstampIso?: string;
  refreshHours?: number;
}

export function generateEventsIcs(
  events: CleanEvent[],
  calendarName = 'Play Catalunya · Torneos Pokémon',
  options?: GenerateIcsOptions,
): string {
  const stampDate = options?.dtstampIso ? new Date(options.dtstampIso) : new Date();
  const dtstamp = stampDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Play Catalunya//Pokemon Tournament Radar CAT//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcs(calendarName)}`,
    'X-WR-TIMEZONE:Europe/Madrid',
  ];
  if (options?.refreshHours) {
    lines.push(`REFRESH-INTERVAL;VALUE=DURATION:PT${options.refreshHours}H`);
    lines.push(`X-PUBLISHED-TTL:PT${options.refreshHours}H`);
  }
  lines.push(...EUROPE_MADRID_VTIMEZONE);

  for (const ev of events) {
    const duration = ev.type === 'Cup' ? 6 : ev.type === 'Challenge' ? 4 : 3;
    const end = addHoursToLocalTime(ev.date, ev.time, duration);
    const description = [
      `Tipo: ${ev.type}`,
      `Juego: ${ev.games.join(', ')}`,
      `Provincia: ${ev.province}`,
      ev.admission ? `Inscripción: ${ev.admission}` : '',
      ev.tournamentId ? `ID: ${ev.tournamentId}` : '',
      ev.pokemonUrl ? `Play! Pokémon: ${ev.pokemonUrl}` : '',
      ev.registrationUrl ? `Registro: ${ev.registrationUrl}` : '',
      ev.details ? `\n${ev.details}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${escapeIcs(ev.id)}@playcatalunya.vercel.app`);
    lines.push(`DTSTAMP:${dtstamp}`);
    lines.push(`DTSTART;TZID=Europe/Madrid:${compactDateTime(ev.date, ev.time)}`);
    lines.push(`DTEND;TZID=Europe/Madrid:${compactDateTime(end.date, end.time)}`);
    lines.push(`SUMMARY:${escapeIcs(`[${ev.storeCode}] ${ev.type} · ${ev.store}`)}`);
    lines.push(
      `LOCATION:${escapeIcs(ev.address ? `${ev.store}, ${ev.address}` : `${ev.store}, ${ev.city}`)}`,
    );
    lines.push(`DESCRIPTION:${escapeIcs(description)}`);
    if (ev.pokemonUrl || ev.websiteUrl) {
      lines.push(`URL:${ev.pokemonUrl || ev.websiteUrl}`);
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function downloadIcs(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
