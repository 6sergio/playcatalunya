import { useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Download,
  List,
  Moon,
  Search,
  Store,
  Sun,
} from 'lucide-react';
import { BcnEmblem } from './components/BcnEmblem';
import { DayEventsModal } from './components/DayEventsModal';
import { EventModal } from './components/EventModal';
import { ListView } from './components/ListView';
import { MonthlyGrid } from './components/MonthlyGrid';
import { StoresDirectoryModal } from './components/StoresDirectoryModal';
import { WeeklyLeaguesModal } from './components/WeeklyLeaguesModal';
import { TRANSLATIONS, type Locale } from './i18n/translations';
import type { CleanEvent, EventKind, EventsPayload, GameCode, ProvinceZone } from './types/events';
import {
  EVENT_KIND_META,
  downloadIcs,
  formatUpdatedAt,
  generateEventsIcs,
  toIsoDate,
} from './utils/calendar';

type GameFilter = 'ALL' | GameCode;
type ProvinceFilter = 'ALL' | ProvinceZone;
type ViewMode = 'calendar' | 'list';

const ALL_KINDS: EventKind[] = ['Cup', 'Challenge', 'Prerelease', 'League'];
const ALL_PROVINCES: ProvinceZone[] = [
  'Barcelona ciudad',
  'Barcelona (Prov.)',
  'Girona',
  'Tarragona',
  'Lleida',
];

export function App() {
  const [payload, setPayload] = useState<EventsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = window.localStorage.getItem('play_cat_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [locale, setLocale] = useState<Locale>(() => {
    const saved = window.localStorage.getItem('play_cat_locale');
    return saved === 'ca' ? 'ca' : 'es';
  });

  const t = TRANSLATIONS[locale];

  const [gameFilter, setGameFilter] = useState<GameFilter>('TCG');
  const [activeKinds, setActiveKinds] = useState<Set<EventKind>>(
    () => new Set<EventKind>(['Cup', 'Challenge', 'Prerelease', 'League']),
  );
  const [provinceFilter, setProvinceFilter] = useState<ProvinceFilter>('ALL');
  const [storeFilter, setStoreFilter] = useState<string>('ALL');
  const [searchText, setSearchText] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');

  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => toIsoDate(today), [today]);
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  const [selectedEvent, setSelectedEvent] = useState<CleanEvent | null>(null);
  const [dayOverflow, setDayOverflow] = useState<{ iso: string; events: CleanEvent[] } | null>(null);
  const [showWeeklyModal, setShowWeeklyModal] = useState(false);
  const [showStoresModal, setShowStoresModal] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('play_cat_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
    window.localStorage.setItem('play_cat_locale', locale);
  }, [locale]);

  useEffect(() => {
    let active = true;
    fetch('/data/events_clean.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<EventsPayload>;
      })
      .then((data) => {
        if (!active) return;
        setPayload(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Error');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleKind = (kind: EventKind) => {
    setActiveKinds((prev) => {
      const next = new Set(prev);
      if (next.has(kind)) {
        if (next.size > 1) next.delete(kind);
      } else {
        next.add(kind);
      }
      return next;
    });
  };

  const filteredEvents = useMemo(() => {
    if (!payload) return [];
    const query = searchText.trim().toLowerCase();
    return payload.events.filter((ev) => {
      if (gameFilter !== 'ALL' && !ev.games.includes(gameFilter)) return false;
      if (!activeKinds.has(ev.type)) return false;
      if (provinceFilter !== 'ALL' && ev.province !== provinceFilter) return false;
      if (storeFilter !== 'ALL' && ev.store !== storeFilter) return false;
      if (query) {
        const hay = `${ev.name} ${ev.store} ${ev.city} ${ev.province} ${ev.address} ${ev.type}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [payload, gameFilter, activeKinds, provinceFilter, storeFilter, searchText]);

  const countsByKind = useMemo(() => {
    const counts: Record<EventKind, number> = { Cup: 0, Challenge: 0, Prerelease: 0, League: 0 };
    if (!payload) return counts;
    for (const ev of payload.events) {
      if (gameFilter !== 'ALL' && !ev.games.includes(gameFilter)) continue;
      if (provinceFilter !== 'ALL' && ev.province !== provinceFilter) continue;
      counts[ev.type] += 1;
    }
    return counts;
  }, [payload, gameFilter, provinceFilter]);

  const upcomingCompetitiveCount = useMemo(
    () => filteredEvents.filter((e) => e.date >= todayIso && e.type !== 'League').length,
    [filteredEvents, todayIso],
  );

  const visibleStoresForDropdown = useMemo(() => {
    if (!payload) return [];
    if (provinceFilter === 'ALL') return payload.stores;
    return payload.stores.filter((s) => s.province === provinceFilter);
  }, [payload, provinceFilter]);

  const handleExportFilteredIcs = () => {
    const upcoming = filteredEvents.filter((e) => e.date >= todayIso);
    const ics = generateEventsIcs(
      upcoming,
      `Play Catalunya (${gameFilter === 'ALL' ? 'Todos' : gameFilter})`,
    );
    downloadIcs(ics, `play-catalunya-${gameFilter.toLowerCase()}.ics`);
  };

  return (
    <div className="container">
      {/* Hero */}
      <header className="hero-panel">
        <div className="hero-top">
          <div className="radar-pill">
            <span className="pulse-dot" />
            {t.radarBadge}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {payload && (
              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                {t.syncedLabel} {formatUpdatedAt(payload.updatedAt, t.localeCode)}
              </span>
            )}

            <div
              role="group"
              aria-label="Selector de idioma"
              style={{
                display: 'inline-flex',
                borderRadius: 10,
                border: '1px solid var(--border)',
                background: 'var(--bg-input)',
                padding: 2,
              }}
            >
              <button
                className={`btn btn-sm`}
                style={{
                  border: 0,
                  padding: '4px 9px',
                  background: locale === 'es' ? 'var(--cyan-bg)' : 'transparent',
                  color: locale === 'es' ? 'var(--accent)' : 'var(--text-muted)',
                }}
                onClick={() => setLocale('es')}
              >
                ES
              </button>
              <button
                className={`btn btn-sm`}
                style={{
                  border: 0,
                  padding: '4px 9px',
                  background: locale === 'ca' ? 'var(--cyan-bg)' : 'transparent',
                  color: locale === 'ca' ? 'var(--accent)' : 'var(--text-muted)',
                }}
                onClick={() => setLocale('ca')}
              >
                CAT
              </button>
            </div>

            <button
              className="btn btn-sm"
              onClick={() => setTheme((th) => (th === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              {theme === 'dark' ? t.lightMode : t.darkMode}
            </button>
          </div>
        </div>

        <div className="hero-body">
          <div>
            <h1 className="hero-title">{t.heroTitle}</h1>
            <p className="hero-subtitle">{t.heroSubtitle}</p>

            <div className="hero-actions">
              <button
                className="btn btn-primary"
                onClick={() => setShowWeeklyModal(true)}
                disabled={!payload}
              >
                <Clock size={15} /> {t.weeklyLeaguesBtn}
              </button>
              <button
                className="btn"
                onClick={() => setShowStoresModal(true)}
                disabled={!payload}
              >
                <Store size={15} /> {t.storesDirectoryBtn} ({payload?.stats.storesCount ?? 0})
              </button>
              <button
                className="btn btn-gold"
                onClick={handleExportFilteredIcs}
                disabled={filteredEvents.length === 0}
              >
                <Download size={15} /> {t.exportIcsBtn}
              </button>
              <button
                className="btn"
                onClick={() => {
                  setActiveKinds(new Set<EventKind>(['Cup', 'Challenge', 'Prerelease']));
                }}
              >
                {t.competitiveOnlyBtn} ({upcomingCompetitiveCount})
              </button>
            </div>

            {payload && (
              <div className="hero-stats-grid">
                <div className="stat-chip">
                  <div className="stat-num" style={{ color: 'var(--gold)' }}>
                    {payload.stats.cups}
                  </div>
                  <div className="stat-label">{t.statsCups}</div>
                </div>
                <div className="stat-chip">
                  <div className="stat-num" style={{ color: 'var(--accent)' }}>
                    {payload.stats.challenges}
                  </div>
                  <div className="stat-label">{t.statsChallenges}</div>
                </div>
                <div className="stat-chip">
                  <div className="stat-num" style={{ color: 'var(--violet)' }}>
                    {payload.stats.prereleases}
                  </div>
                  <div className="stat-label">{t.statsPrereleases}</div>
                </div>
                <div className="stat-chip">
                  <div className="stat-num" style={{ color: 'var(--emerald)' }}>
                    {payload.stats.storesCount}
                  </div>
                  <div className="stat-label">{t.statsStores}</div>
                </div>
              </div>
            )}
          </div>

          <BcnEmblem t={t} />
        </div>
      </header>

      {/* Filter Bar */}
      <section className="filter-panel" aria-label="Filtros de torneos">
        <div className="filter-row">
          <div className="filter-group">
            <span className="filter-label">{t.filterGame}</span>
            {(['TCG', 'VG', 'GO', 'ALL'] as GameFilter[]).map((g) => (
              <button
                key={g}
                className={`pill-toggle ${gameFilter === g ? 'active' : ''}`}
                onClick={() => setGameFilter(g)}
              >
                {g === 'ALL' ? t.filterAll : g}
              </button>
            ))}
          </div>

          <div className="filter-group">
            <span className="filter-label">{t.filterEvents}</span>
            {ALL_KINDS.map((kind) => {
              const isOn = activeKinds.has(kind);
              const meta = EVENT_KIND_META[kind];
              return (
                <button
                  key={kind}
                  className={`pill-toggle ${isOn ? `active-${kind.toLowerCase()}` : ''}`}
                  onClick={() => toggleKind(kind)}
                >
                  {meta.emoji} {t.kindPlural[kind]}
                  <span className="mono" style={{ fontSize: '0.72rem', opacity: 0.85 }}>
                    {countsByKind[kind]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Province quick pills */}
        <div className="filter-row">
          <div className="filter-group">
            <button
              className={`pill-toggle ${provinceFilter === 'ALL' ? 'active' : ''}`}
              onClick={() => {
                setProvinceFilter('ALL');
                setStoreFilter('ALL');
              }}
            >
              {t.filterAllCatalunya}
            </button>
            {ALL_PROVINCES.map((prov) => {
              const count = payload?.stats.byProvince?.[prov] ?? 0;
              return (
                <button
                  key={prov}
                  className={`pill-toggle ${provinceFilter === prov ? 'active' : ''}`}
                  onClick={() => {
                    setProvinceFilter(prov);
                    setStoreFilter('ALL');
                  }}
                >
                  {t.provinceLabel[prov]}
                  <span className="mono" style={{ fontSize: '0.7rem', opacity: 0.8 }}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="filter-row">
          <div className="filter-group" style={{ flex: 1 }}>
            <select
              className="select"
              aria-label={t.filterAllStores}
              value={storeFilter}
              onChange={(e) => setStoreFilter(e.target.value)}
            >
              <option value="ALL">
                {t.filterAllStores} ({visibleStoresForDropdown.length})
              </option>
              {visibleStoresForDropdown.map((s) => (
                <option key={s.name} value={s.name}>
                  [{s.code}] {s.name} — {s.city} ({s.eventCount})
                </option>
              ))}
            </select>

            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <Search
                size={14}
                style={{ position: 'absolute', left: 10, color: 'var(--text-dim)', pointerEvents: 'none' }}
              />
              <input
                className="input"
                style={{ paddingLeft: 30, minWidth: 210 }}
                placeholder={t.searchPlaceholder}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-group">
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {filteredEvents.length} {t.resultsLabel}
            </span>
            <button
              className={`pill-toggle ${viewMode === 'calendar' ? 'active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              <CalendarIcon size={14} /> {t.viewCalendar}
            </button>
            <button
              className={`pill-toggle ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={14} /> {t.viewList}
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main>
        {loading && (
          <div className="calendar-panel" style={{ textAlign: 'center', padding: 48 }}>
            {t.loadingText}
          </div>
        )}

        {error && (
          <div className="calendar-panel" style={{ textAlign: 'center', padding: 36, color: '#fb7185' }}>
            {error}
          </div>
        )}

        {!loading && !error && viewMode === 'calendar' && (
          <MonthlyGrid
            year={calYear}
            monthIndex={calMonth}
            todayIso={todayIso}
            events={filteredEvents}
            t={t}
            onChangeMonth={(y, m) => {
              setCalYear(y);
              setCalMonth(m);
            }}
            onJumpToday={() => {
              setCalYear(today.getFullYear());
              setCalMonth(today.getMonth());
            }}
            onSelectEvent={setSelectedEvent}
            onSelectDayOverflow={(iso, evs) => setDayOverflow({ iso, events: evs })}
          />
        )}

        {!loading && !error && viewMode === 'list' && (
          <ListView
            events={filteredEvents}
            todayIso={todayIso}
            t={t}
            onSelectEvent={setSelectedEvent}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="footer">
        <div>
          <strong>Play Catalunya</strong> · {t.footerDisclaimer}
        </div>
        <div className="mono">
          {payload ? `${t.windowLabel} ${payload.region.windowStart} → ${payload.region.windowEnd}` : ''}
        </div>
      </footer>

      {/* Modals */}
      {dayOverflow && (
        <DayEventsModal
          isoDate={dayOverflow.iso}
          events={dayOverflow.events}
          t={t}
          onClose={() => setDayOverflow(null)}
          onSelectEvent={(ev) => setSelectedEvent(ev)}
        />
      )}

      {selectedEvent && (
        <EventModal event={selectedEvent} t={t} onClose={() => setSelectedEvent(null)} />
      )}

      {showWeeklyModal && payload && (
        <WeeklyLeaguesModal
          weeklyLeagues={payload.weeklyLeagues}
          t={t}
          onClose={() => setShowWeeklyModal(false)}
        />
      )}

      {showStoresModal && payload && (
        <StoresDirectoryModal
          stores={payload.stores}
          t={t}
          onClose={() => setShowStoresModal(false)}
          onFilterStore={(storeName) => {
            setProvinceFilter('ALL');
            setStoreFilter(storeName);
          }}
        />
      )}
    </div>
  );
}

export default App;
