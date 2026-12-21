import { MapPin, Star } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { CleanEvent } from '../types/events';
import { EVENT_KIND_META, formatLongDate, sortEventsForDisplay } from '../utils/calendar';

interface ListViewProps {
  events: CleanEvent[];
  todayIso: string;
  hidePast: boolean;
  favoriteStores: Set<string>;
  t: Translations;
  onSelectEvent: (ev: CleanEvent) => void;
}

export function ListView({
  events,
  todayIso,
  hidePast,
  favoriteStores,
  t,
  onSelectEvent,
}: ListViewProps) {
  const ordered = sortEventsForDisplay(events).filter((e) => !hidePast || e.date >= todayIso);

  const grouped = new Map<string, CleanEvent[]>();
  for (const ev of ordered) {
    const arr = grouped.get(ev.date);
    if (arr) arr.push(ev);
    else grouped.set(ev.date, [ev]);
  }

  const days = Array.from(grouped.entries());

  if (days.length === 0) {
    return (
      <div className="calendar-panel" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <div className="font-display" style={{ fontSize: '0.96rem', marginBottom: 6 }}>
          {t.noEventsTitle}
        </div>
        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
          {t.noEventsSubtitle}
        </div>
      </div>
    );
  }

  return (
    <div className="calendar-panel">
      {days.map(([dateIso, dayEvents]) => (
        <div key={dateIso} className="list-day-group">
          <div className="list-day-heading">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              {formatLongDate(dateIso, t.localeCode)}
              {dateIso === todayIso && <span className="today-badge">{t.todayBadge}</span>}
            </span>
            <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {t.eventsCount(dayEvents.length)}
            </span>
          </div>

          <div className="list-cards">
            {dayEvents.map((ev) => {
              const meta = EVENT_KIND_META[ev.type];
              const isFav = favoriteStores.has(ev.store);
              return (
                <button
                  key={ev.id}
                  className={`event-card kind-${ev.type}`}
                  onClick={() => onSelectEvent(ev)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className={`badge event-pill kind-${ev.type}`} style={{ width: 'auto' }}>
                      {meta.emoji} {t.kindLabel[ev.type]}
                    </span>
                    <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent)' }}>
                      {ev.time} h
                    </span>
                  </div>

                  <div style={{ fontWeight: 700, fontSize: '0.93rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                    {isFav && <Star size={14} fill="#f59e0b" color="#f59e0b" />}
                    <span>
                      {ev.storeCode} · {ev.store}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={12} /> {ev.city} · {t.provinceLabel[ev.province]}
                    {ev.admission ? ` · ${ev.admission}` : ''}
                  </div>

                  <div style={{ fontSize: '0.73rem', color: 'var(--text-dim)' }}>
                    {ev.games.join(' / ')}
                    {ev.distanceKm !== null ? ` · ${ev.distanceKm} ${t.detailKmFromBcn}` : ''}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
