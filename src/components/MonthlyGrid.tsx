import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { CleanEvent } from '../types/events';
import {
  EVENT_KIND_META,
  buildMonthGrid,
  formatMonthTitle,
  sortEventsForDisplay,
} from '../utils/calendar';

interface MonthlyGridProps {
  year: number;
  monthIndex: number;
  todayIso: string;
  events: CleanEvent[];
  hidePast: boolean;
  favoriteStores: Set<string>;
  t: Translations;
  onChangeMonth: (year: number, monthIndex: number) => void;
  onJumpToday: () => void;
  onSelectEvent: (ev: CleanEvent) => void;
  onSelectDayOverflow: (isoDate: string, dayEvents: CleanEvent[]) => void;
}

const MAX_PILLS_PER_CELL = 4;

export function MonthlyGrid({
  year,
  monthIndex,
  todayIso,
  events,
  hidePast,
  favoriteStores,
  t,
  onChangeMonth,
  onJumpToday,
  onSelectEvent,
  onSelectDayOverflow,
}: MonthlyGridProps) {
  const rawCells = buildMonthGrid(year, monthIndex);
  // When hidePast is enabled, collapse full weeks where all 7 days are strictly before today
  const cells = hidePast
    ? (() => {
        const kept = [];
        for (let i = 0; i < rawCells.length; i += 7) {
          const week = rawCells.slice(i, i + 7);
          const hasCurrentOrFuture = week.some((c) => c.iso >= todayIso);
          if (hasCurrentOrFuture) kept.push(...week);
        }
        return kept.length > 0 ? kept : rawCells;
      })()
    : rawCells;

  const byDate = new Map<string, CleanEvent[]>();
  for (const ev of sortEventsForDisplay(events)) {
    const list = byDate.get(ev.date);
    if (list) list.push(ev);
    else byDate.set(ev.date, [ev]);
  }

  const shiftMonth = (delta: number) => {
    const d = new Date(year, monthIndex + delta, 1, 12, 0, 0, 0);
    onChangeMonth(d.getFullYear(), d.getMonth());
  };

  return (
    <div className="calendar-panel">
      <div className="calendar-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button className="btn btn-icon" onClick={() => shiftMonth(-1)} aria-label={t.prevMonthAria}>
            <ChevronLeft size={16} />
          </button>
          <h2 className="font-display" style={{ margin: 0, fontSize: '1.05rem', minWidth: 185, textAlign: 'center' }}>
            {formatMonthTitle(year, monthIndex, t.localeCode)}
          </h2>
          <button className="btn btn-icon" onClick={() => shiftMonth(1)} aria-label={t.nextMonthAria}>
            <ChevronRight size={16} />
          </button>
          <button className="btn btn-sm" onClick={onJumpToday}>
            {t.todayBtn}
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <span>🏆 {t.kindPillShort.Cup}</span>
          <span>⚡ {t.kindPlural.Challenge}</span>
          <span>🎁 {t.kindPlural.Prerelease}</span>
          <span>🎴 {t.kindPlural.League}</span>
        </div>
      </div>

      <div className="calendar-scroll-wrap">
        <div className="calendar-grid">
          {t.weekdaysShort.map((day) => (
            <div key={day} className="calendar-weekday">
              {day}
            </div>
          ))}

          {cells.map((cell) => {
            const isPast = cell.iso < todayIso;
            const isToday = cell.iso === todayIso;
            const rawDayEvents = byDate.get(cell.iso) ?? [];
            const dayEvents = hidePast && isPast ? [] : rawDayEvents;
            const visible = dayEvents.slice(0, MAX_PILLS_PER_CELL);
            const overflowCount = dayEvents.length - visible.length;

            return (
              <div
                key={cell.iso}
                className={`calendar-cell ${cell.inCurrentMonth ? '' : 'outside'} ${isPast && cell.inCurrentMonth ? 'past' : ''} ${isToday ? 'today' : ''}`}
              >
                <div className="cell-day">
                  <span>{cell.day}</span>
                  {isToday ? (
                    <span className="today-badge">{t.todayBadge}</span>
                  ) : dayEvents.length > 0 ? (
                    <span style={{ fontSize: '0.67rem', color: 'var(--text-dim)' }}>{dayEvents.length}</span>
                  ) : null}
                </div>

                {visible.map((ev) => {
                  const meta = EVENT_KIND_META[ev.type];
                  const isFav = favoriteStores.has(ev.store);
                  return (
                    <button
                      key={ev.id}
                      className={`event-pill kind-${ev.type}`}
                      title={`${ev.time} · ${t.kindLabel[ev.type]} · ${ev.store} (${ev.city})`}
                      onClick={() => onSelectEvent(ev)}
                    >
                      <span className="mono" style={{ fontSize: '0.66rem', opacity: 0.9 }}>
                        {ev.time}
                      </span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {isFav ? '★' : ''}
                        {ev.storeCode} {meta.emoji} {t.kindPillShort[ev.type]}
                      </span>
                    </button>
                  );
                })}

                {overflowCount > 0 && (
                  <button
                    className="more-btn"
                    onClick={() => onSelectDayOverflow(cell.iso, dayEvents)}
                  >
                    {t.moreEvents(overflowCount)}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
