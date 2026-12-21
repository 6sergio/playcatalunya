import { useState } from 'react';
import { ExternalLink, Filter, Globe, Instagram, MapPin, MessageCircle, Ticket, X } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { ProvinceZone, StoreSummary } from '../types/events';

interface StoresDirectoryModalProps {
  stores: StoreSummary[];
  t: Translations;
  onClose: () => void;
  onFilterStore: (storeName: string) => void;
}

const PROVINCES: ProvinceZone[] = [
  'Barcelona ciudad',
  'Barcelona (Prov.)',
  'Girona',
  'Tarragona',
  'Lleida',
];

export function StoresDirectoryModal({
  stores,
  t,
  onClose,
  onFilterStore,
}: StoresDirectoryModalProps) {
  const [province, setProvince] = useState<'ALL' | ProvinceZone>('ALL');

  const visible =
    province === 'ALL' ? stores : stores.filter((s) => s.province === province);

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t.storesTitle}
      onClick={onClose}
    >
      <div className="modal-box modal-box-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div style={{ fontSize: '0.74rem', color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {t.storesEyebrow}
            </div>
            <h2 className="font-display" style={{ margin: '4px 0 6px', fontSize: '1.15rem' }}>
              {t.storesTitle} ({visible.length})
            </h2>
            <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-muted)' }}>
              {t.storesSubtitle}
            </p>
          </div>
          <button className="btn btn-icon" onClick={onClose} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
          <button
            className={`pill-toggle ${province === 'ALL' ? 'active' : ''}`}
            onClick={() => setProvince('ALL')}
          >
            {t.filterAllCatalunya} ({stores.length})
          </button>
          {PROVINCES.map((p) => {
            const count = stores.filter((s) => s.province === p).length;
            return (
              <button
                key={p}
                className={`pill-toggle ${province === p ? 'active' : ''}`}
                onClick={() => setProvince(p)}
              >
                {t.provinceLabel[p]} ({count})
              </button>
            );
          })}
        </div>

        <div className="list-cards">
          {visible.map((store) => (
            <div
              key={store.name}
              className="detail-tile"
              style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <strong style={{ fontSize: '0.92rem' }}>
                    [{store.code}] {store.name}
                  </strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {store.city} · {t.provinceLabel[store.province]}
                  </div>
                </div>
                <span className="badge mono" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                  {store.eventCount}
                </span>
              </div>

              {(store.cupsCount > 0 || store.challengesCount > 0 || store.prereleasesCount > 0) && (
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', fontSize: '0.73rem' }}>
                  {store.cupsCount > 0 && <span style={{ color: 'var(--gold)' }}>🏆 {store.cupsCount} Cup</span>}
                  {store.challengesCount > 0 && (
                    <span style={{ color: 'var(--accent)' }}>⚡ {store.challengesCount} Chal.</span>
                  )}
                  {store.prereleasesCount > 0 && (
                    <span style={{ color: 'var(--violet)' }}>🎁 {store.prereleasesCount} Pre</span>
                  )}
                </div>
              )}

              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', lineHeight: 1.4 }}>
                {store.address}
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto', paddingTop: 4 }}>
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    onFilterStore(store.name);
                    onClose();
                  }}
                >
                  <Filter size={12} /> {t.filterByThisStore}
                </button>
                <a className="btn btn-sm" href={store.mapsUrl} target="_blank" rel="noreferrer">
                  <MapPin size={12} /> Maps
                </a>
                {store.registrationUrl && (
                  <a className="btn btn-sm" href={store.registrationUrl} target="_blank" rel="noreferrer">
                    <Ticket size={12} /> {t.registerLink}
                  </a>
                )}
                {store.websiteUrl && (
                  <a className="btn btn-sm" href={store.websiteUrl} target="_blank" rel="noreferrer">
                    <Globe size={12} /> Web <ExternalLink size={10} />
                  </a>
                )}
                {store.whatsappUrl && (
                  <a className="btn btn-sm" href={store.whatsappUrl} target="_blank" rel="noreferrer">
                    <MessageCircle size={12} /> WhatsApp
                  </a>
                )}
                {store.instagramUrl && (
                  <a className="btn btn-sm" href={store.instagramUrl} target="_blank" rel="noreferrer">
                    <Instagram size={12} /> IG
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
