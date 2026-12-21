import type { Translations } from '../i18n/translations';

interface BcnEmblemProps {
  t: Translations;
}

export function BcnEmblem({ t }: BcnEmblemProps) {
  return (
    <div className="hero-emblem" aria-hidden="true">
      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
        <defs>
          <linearGradient id="catTop" x1="8" y1="8" x2="56" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38bdf8" />
            <stop offset="1" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="catRing" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f59e0b" />
            <stop offset="0.5" stopColor="#ef4444" />
            <stop offset="1" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="29" stroke="url(#catRing)" strokeWidth="2.5" fill="rgba(7,11,20,0.78)" />
        <path
          d="M5 32C5 17.088 17.088 5 32 5C46.912 5 59 17.088 59 32H41C41 27.029 36.971 23 32 23C27.029 23 23 27.029 23 32H5Z"
          fill="url(#catTop)"
          fillOpacity="0.92"
        />
        <line x1="5" y1="32" x2="23" y2="32" stroke="#0f172a" strokeWidth="3.5" />
        <line x1="41" y1="32" x2="59" y2="32" stroke="#0f172a" strokeWidth="3.5" />
        <circle cx="32" cy="32" r="9" fill="#0b1220" stroke="#f59e0b" strokeWidth="2.4" />
        <text
          x="32"
          y="35.5"
          textAnchor="middle"
          fill="#f8fafc"
          fontFamily="Orbitron, sans-serif"
          fontWeight="800"
          fontSize="9.5"
        >
          CAT
        </text>
      </svg>
      <div>
        <div className="font-display" style={{ fontSize: '0.92rem', color: 'var(--accent)' }}>
          {t.emblemTitle}
        </div>
        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
          {t.emblemSub}
        </div>
        <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--gold)', marginTop: 3 }}>
          {t.emblemRegion}
        </div>
      </div>
    </div>
  );
}
