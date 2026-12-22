import { useState } from 'react';
import { ExternalLink, MapPin, X } from 'lucide-react';
import { useModalBehavior } from '../hooks/useModalBehavior';
import type { Translations } from '../i18n/translations';
import type { ProvinceZone, WeeklyLeagueSlot } from '../types/events';

interface WeeklyLeaguesModalProps {
  weeklyLeagues: Record<string, WeeklyLeagueSlot[]>;
  t: Translations;
  onClose: () => void;
}

const PROVINCES: ProvinceZone[] = [
  'Barcelona ciudad',
  'Barcelona (Prov.)',
  'Girona',
  'Tarragona',
  'Lleida',
];

export function WeeklyLeaguesModal({ weeklyLeagues, t, onClose }: WeeklyLeaguesModalProps) {
  useModalBehavior(onClose);
  const [province, setProvince] = useState<'ALL' | ProvinceZone>('ALL');

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t.weeklyTitle}
      onClick={onClose}
    >
      <div className="modal-box modal-box-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {t.weeklyEyebrow}
            </div>
            <h2 className="font-display" style={{ margin: '4px 0 4px', fontSize: '1.1rem' }}>
              {t.weeklyTitle}
            </h2>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {t.weeklySubtitle}
            </p>
          </div>
          <button className="btn btn-icon" onClick={onClose} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
            <button
              className={`pill-toggle ${province === 'ALL' ? 'active' : ''}`}
              onClick={() => setProvince('ALL')}
            >
              {t.filterAllCatalunya}
            </button>
            {PROVINCES.map((p) => (
              <button
                key={p}
                className={`pill-toggle ${province === p ? 'active' : ''}`}
                onClick={() => setProvince(p)}
              >
                {t.provinceLabel[p]}
              </button>
            ))}
          </div>

          <div className="weekly-grid">
            {t.weekdaysFull.map((label, idx) => {
              const key = String(idx + 1);
              const rawSlots = weeklyLeagues[key] ?? [];
              const slots =
                province === 'ALL' ? rawSlots : rawSlots.filter((s) => s.province === province);

              return (
                <div key={key} className="weekly-col">
                  <div className="weekly-col-title">
                    {label} <span style={{ color: 'var(--text-dim)', fontSize: '0.72rem' }}>({slots.length})</span>
                  </div>

                  {slots.length === 0 ? (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', padding: '6px 2px' }}>
                      {t.weeklyEmpty}
                    </div>
                  ) : (
                    slots.map((slot) => (
                      <a
                        key={`${key}-${slot.store}-${slot.time}`}
                        href={slot.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="weekly-slot"
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <strong style={{ fontSize: '0.79rem' }}>{slot.store}</strong>
                          <ExternalLink size={11} color="var(--text-dim)" />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                          <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700 }}>
                            {slot.time}
                          </span>
                          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                            {slot.games.join('/')}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.69rem', color: 'var(--text-dim)', marginTop: 3, display: 'flex', alignItems: 'center', gap: 3 }}>
                          <MapPin size={10} /> {slot.city}
                        </div>
                      </a>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
