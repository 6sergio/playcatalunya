import {
  Calendar,
  CalendarPlus,
  Clock,
  Download,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Share2,
  Star,
  Store,
  Ticket,
  X,
} from 'lucide-react';
import { useModalBehavior } from '../hooks/useModalBehavior';
import type { Translations } from '../i18n/translations';
import type { CleanEvent } from '../types/events';
import {
  EVENT_KIND_META,
  buildGoogleCalendarUrl,
  downloadIcs,
  formatLongDate,
  generateEventsIcs,
  isSameUrl,
} from '../utils/calendar';

interface EventModalProps {
  event: CleanEvent;
  isFavorite: boolean;
  t: Translations;
  onToggleFavorite: (storeName: string) => void;
  onShareEvent: (event: CleanEvent) => void;
  onClose: () => void;
}

export function EventModal({
  event,
  isFavorite,
  t,
  onToggleFavorite,
  onShareEvent,
  onClose,
}: EventModalProps) {
  useModalBehavior(onClose);
  const meta = EVENT_KIND_META[event.type];
  const showSeparateWebsite = Boolean(
    event.websiteUrl && !isSameUrl(event.websiteUrl, event.registrationUrl),
  );

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label={event.name} onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
              <span className={`badge event-pill kind-${event.type}`} style={{ width: 'auto', cursor: 'default' }}>
                {meta.emoji} {t.kindLabel[event.type]}
              </span>
              {event.games.map((g) => (
                <span
                  key={g}
                  className="badge"
                  style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text)' }}
                >
                  {g}
                </span>
              ))}
              <span
                className="badge"
                style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--accent)' }}
              >
                {t.provinceLabel[event.province]}
              </span>
              {event.tournamentId && (
                <span
                  className="badge mono"
                  style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
                >
                  ID {event.tournamentId}
                </span>
              )}
            </div>
            <h2 className="font-display" style={{ margin: 0, fontSize: '1.05rem' }}>
              {event.name}
            </h2>
          </div>

          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            <button
              className={`btn btn-sm ${isFavorite ? 'btn-gold' : ''}`}
              onClick={() => onToggleFavorite(event.store)}
              title={isFavorite ? t.favoritedBtn : t.favoriteBtn}
            >
              <Star size={14} fill={isFavorite ? 'currentColor' : 'none'} />
              {isFavorite ? t.favoritedBtn : t.favoriteBtn}
            </button>
            <button className="btn btn-icon" onClick={onClose} aria-label="Cerrar detalle">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="modal-body">
          <div className="detail-grid">
            <div className="detail-tile">
              <div className="detail-tile-label">
                <Calendar size={11} style={{ verticalAlign: '-1px' }} /> {t.detailDate}
              </div>
              <div className="detail-tile-value">{formatLongDate(event.date, t.localeCode)}</div>
            </div>

            <div className="detail-tile">
              <div className="detail-tile-label">
                <Clock size={11} style={{ verticalAlign: '-1px' }} /> {t.detailTime}
              </div>
              <div className="detail-tile-value mono">
                {event.time} {t.detailLocalTimeSuffix}
              </div>
            </div>

            <div className="detail-tile">
              <div className="detail-tile-label">
                <Store size={11} style={{ verticalAlign: '-1px' }} /> {t.detailStore}
              </div>
              <div className="detail-tile-value">
                {event.storeCode} · {event.store}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {event.city}
                {event.distanceKm !== null ? ` · ${event.distanceKm} ${t.detailKmFromBcn}` : ''}
              </div>
            </div>

            <div className="detail-tile">
              <div className="detail-tile-label">
                <Ticket size={11} style={{ verticalAlign: '-1px' }} /> {t.detailAdmission}
              </div>
              <div className="detail-tile-value">
                {event.admission ? event.admission : t.detailAskStore}
              </div>
              {event.status && (
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {t.detailStatusPrefix} {event.status}
                </div>
              )}
            </div>
          </div>

          {event.address && (
            <div className="detail-tile" style={{ marginBottom: 12 }}>
              <div className="detail-tile-label">
                <MapPin size={11} style={{ verticalAlign: '-1px' }} /> {t.detailAddress}
              </div>
              <div style={{ fontSize: '0.83rem', lineHeight: 1.45 }}>{event.address}</div>
            </div>
          )}

          {event.details && (
            <div className="detail-tile" style={{ marginBottom: 14 }}>
              <div className="detail-tile-label">{t.detailStoreInfo}</div>
              <div
                style={{
                  fontSize: '0.81rem',
                  color: 'var(--text-muted)',
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.5,
                  maxHeight: 150,
                  overflowY: 'auto',
                }}
              >
                {event.details}
              </div>
            </div>
          )}

          <div className="action-grid">
            <a className="btn btn-sm btn-primary" href={event.mapsUrl} target="_blank" rel="noreferrer">
              <MapPin size={14} /> {t.openMaps} <ExternalLink size={11} />
            </a>

            <a
              className="btn btn-sm btn-gold"
              href={buildGoogleCalendarUrl(event)}
              target="_blank"
              rel="noreferrer"
            >
              <CalendarPlus size={14} /> {t.googleCalendar}
            </a>

            <button
              className="btn btn-sm"
              onClick={() =>
                downloadIcs(generateEventsIcs([event], event.name), `${event.date}-${event.storeCode}.ics`)
              }
            >
              <Download size={14} /> .ics
            </button>

            <button className="btn btn-sm" onClick={() => onShareEvent(event)}>
              <Share2 size={14} /> {t.shareEventBtn}
            </button>

            {event.registrationUrl && (
              <a className="btn btn-sm" href={event.registrationUrl} target="_blank" rel="noreferrer">
                {t.registerLink} <ExternalLink size={11} />
              </a>
            )}

            {showSeparateWebsite && event.websiteUrl && (
              <a className="btn btn-sm" href={event.websiteUrl} target="_blank" rel="noreferrer">
                {t.storeWeb} <ExternalLink size={11} />
              </a>
            )}

            {event.whatsappUrl && (
              <a className="btn btn-sm" href={event.whatsappUrl} target="_blank" rel="noreferrer">
                <MessageCircle size={13} /> {t.whatsappGroup}
              </a>
            )}

            {event.instagramUrl && (
              <a className="btn btn-sm" href={event.instagramUrl} target="_blank" rel="noreferrer">
                <Instagram size={13} /> {t.instagramLink}
              </a>
            )}

            {event.pokemonUrl && (
              <a className="btn btn-sm" href={event.pokemonUrl} target="_blank" rel="noreferrer">
                {t.officialLink} <ExternalLink size={11} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
