import { CalendarPlus, Check, Copy, Download, ExternalLink, Rss, X } from 'lucide-react';
import { useState } from 'react';
import { useModalBehavior } from '../hooks/useModalBehavior';
import type { Translations } from '../i18n/translations';

interface SubscribeModalProps {
  filteredCount: number;
  t: Translations;
  onDownloadFilteredIcs: () => void;
  onCopiedFeed: () => void;
  onClose: () => void;
}

const FEED_HTTPS_URL = 'https://playcatalunya.vercel.app/data/tcg-competitive.ics';
const FEED_WEBCAL_URL = 'webcal://playcatalunya.vercel.app/data/tcg-competitive.ics';
const GOOGLE_SUBSCRIBE_URL = `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(FEED_WEBCAL_URL)}`;

export function SubscribeModal({
  filteredCount,
  t,
  onDownloadFilteredIcs,
  onCopiedFeed,
  onClose,
}: SubscribeModalProps) {
  useModalBehavior(onClose);
  const [copied, setCopied] = useState(false);

  const handleCopyFeed = async () => {
    try {
      await navigator.clipboard.writeText(FEED_HTTPS_URL);
      setCopied(true);
      onCopiedFeed();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onCopiedFeed();
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={t.subscribeTitle}
      onClick={onClose}
    >
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div
              style={{
                fontSize: '0.72rem',
                color: 'var(--accent)',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              {t.subscribeEyebrow}
            </div>
            <h2 className="font-display" style={{ margin: '4px 0 4px', fontSize: '1.08rem' }}>
              {t.subscribeTitle}
            </h2>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {t.subscribeSubtitle}
            </p>
          </div>
          <button className="btn btn-icon" onClick={onClose} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="detail-tile" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="detail-tile-label">
              <Rss size={11} style={{ verticalAlign: '-1px' }} /> {t.subscribeAutoFeedLabel}
            </div>
            <div className="action-grid">
              <a
                className="btn btn-sm btn-gold"
                href={GOOGLE_SUBSCRIBE_URL}
                target="_blank"
                rel="noreferrer"
              >
                <CalendarPlus size={14} /> {t.subscribeGoogle} <ExternalLink size={11} />
              </a>

              <a className="btn btn-sm btn-primary" href={FEED_WEBCAL_URL}>
                <Rss size={14} /> {t.subscribeApple}
              </a>

              <button className="btn btn-sm" onClick={() => void handleCopyFeed()}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? t.subscribeCopiedShort : t.subscribeCopyFeed}
              </button>
            </div>

            <div
              className="mono"
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                borderRadius: 8,
                padding: '7px 10px',
                wordBreak: 'break-all',
              }}
            >
              {FEED_HTTPS_URL}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', lineHeight: 1.45 }}>
              {t.subscribeNote}
            </div>
          </div>

          <div
            className="detail-tile"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div className="detail-tile-label">{t.subscribeSnapshotLabel}</div>
              <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                {t.subscribeSnapshotDesc(filteredCount)}
              </div>
            </div>
            <button
              className="btn btn-sm"
              onClick={onDownloadFilteredIcs}
              disabled={filteredCount === 0}
            >
              <Download size={14} /> {t.exportIcsBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
