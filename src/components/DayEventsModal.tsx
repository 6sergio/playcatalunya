import { X } from 'lucide-react';
import { useModalBehavior } from '../hooks/useModalBehavior';
import type { Translations } from '../i18n/translations';
import type { CleanEvent } from '../types/events';
import { EVENT_KIND_META, formatLongDate } from '../utils/calendar';

interface DayEventsModalProps {
  isoDate: string;
  events: CleanEvent[];
  t: Translations;
  onClose: () => void;
  onSelectEvent: (ev: CleanEvent) => void;
}

export function DayEventsModal({ isoDate, events, t, onClose, onSelectEvent }: DayEventsModalProps) {
  useModalBehavior(onClose);

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={isoDate} onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {t.dayEventsSubtitle(events.length)}
            </div>
            <h2 className="font-display" style={{ margin: '4px 0 0', fontSize: '1.05rem' }}>
              {formatLongDate(isoDate, t.localeCode)}
            </h2>
          </div>
          <button className="btn btn-icon" onClick={onClose} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {events.map((ev) => {
            const meta = EVENT_KIND_META[ev.type];
            return (
              <button
                key={ev.id}
                className={`event-card kind-${ev.type}`}
                onClick={() => onSelectEvent(ev)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: '0.9rem' }}>
                    {meta.emoji} {ev.storeCode} · {ev.store}
                  </strong>
                  <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700 }}>
                    {ev.time}
                  </span>
                </div>
                <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                  {t.kindLabel[ev.type]} · {ev.games.join(' / ')} · {ev.city} · {t.provinceLabel[ev.province]}
                  {ev.admission ? ` · ${ev.admission}` : ''}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
