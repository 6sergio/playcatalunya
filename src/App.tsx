import { useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CalendarRange,
  Clock,
  EyeOff,
  List,
  Moon,
  RotateCcw,
  Rss,
  Search,
  Share2,
  Star,
  Store,
  Sun,
} from 'lucide-react';
import { BcnEmblem } from './components/BcnEmblem';
import { DayEventsModal } from './components/DayEventsModal';
import { EventModal } from './components/EventModal';
import { ListView } from './components/ListView';
import { MonthlyGrid } from './components/MonthlyGrid';
import { StoresDirectoryModal } from './components/StoresDirectoryModal';
import { SubscribeModal } from './components/SubscribeModal';
import { WeeklyLeaguesModal } from './components/WeeklyLeaguesModal';
import { TRANSLATIONS, type Locale } from './i18n/translations';
import type { CleanEvent, EventKind, EventsPayload, GameCode, ProvinceZone } from './types/events';
import {
  EVENT_KIND_META,
  downloadIcs,
  formatUpdatedAt,
  generateEventsIcs,
  getUpcomingWeekendRange,
  parseIsoDate,
  sortEventsForDisplay,
  toIsoDate,
} from './utils/calendar';

const REPORT_STORE_URL =
  'https://github.com/6sergio/playcatalunya/issues/new?template=store-update.yml';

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

function readInitialQuery() {
  const params = new URLSearchParams(window.location.search);
  const langParam = params.get('lang');
  const gameParam = params.get('game')?.toUpperCase();
  const provinceParam = params.get('province');
  const storeParam = params.get('store');
  const viewParam = params.get('view');
  const leaguesParam = params.get('leagues');
  const weekendParam = params.get('weekend');
  const eventParam = params.get('event');

  return {
    lang: (langParam === 'ca' || langParam === 'es' ? langParam : null) as Locale | null,
    game: (gameParam && ['TCG', 'VG', 'GO', 'ALL'].includes(gameParam) ? gameParam : null) as GameFilter | null,
    province: (provinceParam && ALL_PROVINCES.includes(provinceParam as ProvinceZone)
      ? provinceParam
      : null) as ProvinceFilter | null,
    store: storeParam || null,
    view: (viewParam === 'calendar' || viewParam === 'list' ? viewParam : null) as ViewMode | null,
    includeLeagues: leaguesParam === '1',
    weekendOnly: weekendParam === '1',
    eventId: eventParam || null,
  };
}

function loadFavorites(): Set<string> {
  try {
    const raw = window.localStorage.getItem('play_cat_favorites');
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((v): v is string => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

export function App() {
  const initialQuery = useMemo(() => readInitialQuery(), []);
  const defaultViewMode = useMemo<ViewMode>(
    () => (window.innerWidth <= 720 ? 'list' : 'calendar'),
    [],
  );

  const [payload, setPayload] = useState<EventsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = window.localStorage.getItem('play_cat_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [locale, setLocale] = useState<Locale>(() => {
    if (initialQuery.lang) return initialQuery.lang;
    const saved = window.localStorage.getItem('play_cat_locale');
    return saved === 'ca' ? 'ca' : 'es';
  });

  const t = TRANSLATIONS[locale];

  const [gameFilter, setGameFilter] = useState<GameFilter>(initialQuery.game ?? 'TCG');
  // Default to high-signal competitive events (Cups + Challenges + Prereleases), Leagues 1 click away!
  const [activeKinds, setActiveKinds] = useState<Set<EventKind>>(() => {
    const base: EventKind[] = ['Cup', 'Challenge', 'Prerelease'];
    if (initialQuery.includeLeagues) base.push('League');
    return new Set<EventKind>(base);
  });
  const [provinceFilter, setProvinceFilter] = useState<ProvinceFilter>(initialQuery.province ?? 'ALL');
  const [storeFilter, setStoreFilter] = useState<string>(initialQuery.store ?? 'ALL');
  const [favoriteStores, setFavoriteStores] = useState<Set<string>>(() => loadFavorites());
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [weekendOnly, setWeekendOnly] = useState<boolean>(initialQuery.weekendOnly);
  const [hidePast, setHidePast] = useState<boolean>(true);
  const [searchText, setSearchText] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (initialQuery.view) return initialQuery.view;
    return defaultViewMode;
  });

  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => toIsoDate(today), [today]);
  const weekendRange = useMemo(() => getUpcomingWeekendRange(todayIso), [todayIso]);
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  const [selectedEvent, setSelectedEvent] = useState<CleanEvent | null>(null);
  const [dayOverflow, setDayOverflow] = useState<{ iso: string; events: CleanEvent[] } | null>(null);
  const [showWeeklyModal, setShowWeeklyModal] = useState(false);
  const [showStoresModal, setShowStoresModal] = useState(false);
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('play_cat_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t.pageTitle;
    window.localStorage.setItem('play_cat_locale', locale);
  }, [locale, t.pageTitle]);

  useEffect(() => {
    window.localStorage.setItem('play_cat_favorites', JSON.stringify(Array.from(favoriteStores)));
  }, [favoriteStores]);

  // Sync key filters to URL cleanly without polluting history (wait until initial load completes so ?event= isn't wiped)
  useEffect(() => {
    if (loading) return;
    const params = new URLSearchParams();
    if (locale !== 'es') params.set('lang', locale);
    if (gameFilter !== 'TCG') params.set('game', gameFilter);
    if (provinceFilter !== 'ALL') params.set('province', provinceFilter);
    if (storeFilter !== 'ALL') params.set('store', storeFilter);
    if (activeKinds.has('League')) params.set('leagues', '1');
    if (weekendOnly) params.set('weekend', '1');
    if (viewMode !== defaultViewMode) params.set('view', viewMode);
    if (selectedEvent) params.set('event', selectedEvent.id);
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }, [loading, locale, gameFilter, provinceFilter, storeFilter, activeKinds, weekendOnly, viewMode, defaultViewMode, selectedEvent]);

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
        if (initialQuery.eventId) {
          const match = data.events.find((e) => e.id === initialQuery.eventId);
          if (match) setSelectedEvent(match);
        }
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
  }, [initialQuery.eventId]);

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

  const toggleFavoriteStore = (storeName: string) => {
    setFavoriteStores((prev) => {
      const next = new Set(prev);
      if (next.has(storeName)) next.delete(storeName);
      else next.add(storeName);
      return next;
    });
  };

  const filteredEvents = useMemo(() => {
    if (!payload) return [];
    const query = searchText.trim().toLowerCase();
    return payload.events.filter((ev) => {
      if (hidePast && ev.date < todayIso) return false;
      if (weekendOnly && (ev.date < weekendRange.startIso || ev.date > weekendRange.endIso)) {
        return false;
      }
      if (gameFilter !== 'ALL' && !ev.games.includes(gameFilter)) return false;
      if (!activeKinds.has(ev.type)) return false;
      if (provinceFilter !== 'ALL' && ev.province !== provinceFilter) return false;
      if (storeFilter !== 'ALL' && ev.store !== storeFilter) return false;
      if (favoritesOnly && !favoriteStores.has(ev.store)) return false;
      if (query) {
        const hay = `${ev.name} ${ev.store} ${ev.city} ${ev.province} ${ev.address} ${ev.type}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [
    payload,
    hidePast,
    weekendOnly,
    weekendRange,
    todayIso,
    gameFilter,
    activeKinds,
    provinceFilter,
    storeFilter,
    favoritesOnly,
    favoriteStores,
    searchText,
  ]);

  const countsByKind = useMemo(() => {
    const counts: Record<EventKind, number> = { Cup: 0, Challenge: 0, Prerelease: 0, League: 0 };
    if (!payload) return counts;
    for (const ev of payload.events) {
      if (hidePast && ev.date < todayIso) continue;
      if (gameFilter !== 'ALL' && !ev.games.includes(gameFilter)) continue;
      if (provinceFilter !== 'ALL' && ev.province !== provinceFilter) continue;
      if (favoritesOnly && !favoriteStores.has(ev.store)) continue;
      counts[ev.type] += 1;
    }
    return counts;
  }, [payload, hidePast, todayIso, gameFilter, provinceFilter, favoritesOnly, favoriteStores]);

  const countsByProvince = useMemo(() => {
    const counts: Record<ProvinceZone, number> = {
      'Barcelona ciudad': 0,
      'Barcelona (Prov.)': 0,
      Girona: 0,
      Tarragona: 0,
      Lleida: 0,
    };
    if (!payload) return counts;
    for (const ev of payload.events) {
      if (hidePast && ev.date < todayIso) continue;
      if (gameFilter !== 'ALL' && !ev.games.includes(gameFilter)) continue;
      if (!activeKinds.has(ev.type)) continue;
      counts[ev.province] += 1;
    }
    return counts;
  }, [payload, hidePast, todayIso, gameFilter, activeKinds]);

  // Next 6 upcoming competitive tournaments matching game/province
  const nextCompetitiveEvents = useMemo(() => {
    if (!payload) return [];
    const list = payload.events.filter((ev) => {
      if (ev.date < todayIso || ev.type === 'League') return false;
      if (gameFilter !== 'ALL' && !ev.games.includes(gameFilter)) return false;
      if (provinceFilter !== 'ALL' && ev.province !== provinceFilter) return false;
      return true;
    });
    return sortEventsForDisplay(list).slice(0, 6);
  }, [payload, todayIso, gameFilter, provinceFilter]);

  const visibleStoresForDropdown = useMemo(() => {
    if (!payload) return [];
    if (provinceFilter === 'ALL') return payload.stores;
    return payload.stores.filter((s) => s.province === provinceFilter);
  }, [payload, provinceFilter]);

  const hasDefaultKinds =
    activeKinds.size === 3 &&
    activeKinds.has('Cup') &&
    activeKinds.has('Challenge') &&
    activeKinds.has('Prerelease');

  const hasCustomFilters =
    gameFilter !== 'TCG' ||
    provinceFilter !== 'ALL' ||
    storeFilter !== 'ALL' ||
    favoritesOnly ||
    weekendOnly ||
    !hidePast ||
    !hasDefaultKinds ||
    searchText.trim().length > 0;

  const resetFilters = () => {
    setGameFilter('TCG');
    setProvinceFilter('ALL');
    setStoreFilter('ALL');
    setFavoritesOnly(false);
    setWeekendOnly(false);
    setHidePast(true);
    setSearchText('');
    setActiveKinds(new Set<EventKind>(['Cup', 'Challenge', 'Prerelease']));
  };

  const handleExportFilteredIcs = () => {
    const ics = generateEventsIcs(
      filteredEvents,
      `Play Catalunya (${gameFilter === 'ALL' ? 'Todos' : gameFilter})`,
    );
    downloadIcs(ics, `playcatalunya-${gameFilter.toLowerCase()}.ics`);
  };

  const copyShareUrl = async (eventToShare?: CleanEvent) => {
    const url = new URL(window.location.href);
    if (eventToShare) {
      url.searchParams.set('event', eventToShare.id);
    }
    try {
      await navigator.clipboard.writeText(url.toString());
      showToast(t.copiedToast);
    } catch {
      showToast(url.toString());
    }
  };

  const daysUntil = (iso: string) => {
    const diff = parseIsoDate(iso).getTime() - parseIsoDate(todayIso).getTime();
    return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
  };

  return (
    <div className="container">
      {/* Compact Hero */}
      <header className="hero-panel">
        <div className="hero-top">
          <div className="radar-pill">
            <span className="pulse-dot" />
            {t.radarBadge}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {payload && (
              <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {t.syncedLabel} {formatUpdatedAt(payload.updatedAt, t.localeCode)}
              </span>
            )}

            <div
              role="group"
              aria-label="Idioma"
              style={{
                display: 'inline-flex',
                borderRadius: 9,
                border: '1px solid var(--border)',
                background: 'var(--bg-input)',
                padding: 2,
              }}
            >
              <button
                className="btn btn-sm"
                style={{
                  border: 0,
                  padding: '3px 8px',
                  background: locale === 'es' ? 'var(--cyan-bg)' : 'transparent',
                  color: locale === 'es' ? 'var(--accent)' : 'var(--text-muted)',
                }}
                onClick={() => setLocale('es')}
              >
                ES
              </button>
              <button
                className="btn btn-sm"
                style={{
                  border: 0,
                  padding: '3px 8px',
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
              {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
              {theme === 'dark' ? t.lightMode : t.darkMode}
            </button>
          </div>
        </div>

        <div className="hero-body">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 className="hero-title">{t.heroTitle}</h1>
            <p className="hero-subtitle">{t.heroSubtitle}</p>

            <div className="hero-bottom-row">
              <div className="hero-actions">
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => setShowWeeklyModal(true)}
                  disabled={!payload}
                >
                  <Clock size={14} /> {t.weeklyLeaguesBtn}
                </button>
                <button
                  className="btn btn-sm"
                  onClick={() => setShowStoresModal(true)}
                  disabled={!payload}
                >
                  <Store size={14} /> {t.storesDirectoryBtn} ({payload?.stats.storesCount ?? 0})
                </button>
                <button
                  className="btn btn-sm btn-gold"
                  onClick={() => setShowSubscribeModal(true)}
                  disabled={!payload}
                >
                  <Rss size={14} /> {t.subscribeBtn}
                </button>
                <button className="btn btn-sm" onClick={() => void copyShareUrl()}>
                  <Share2 size={14} /> {t.shareFilterBtn}
                </button>
              </div>

              {payload && (
                <div className="hero-inline-stats">
                  <span className="inline-stat">
                    <strong style={{ color: 'var(--gold)' }}>{countsByKind.Cup}</strong> {t.statsCups}
                  </span>
                  <span className="inline-stat">
                    <strong style={{ color: 'var(--accent)' }}>{countsByKind.Challenge}</strong>{' '}
                    {t.statsChallenges}
                  </span>
                  <span className="inline-stat">
                    <strong style={{ color: 'var(--emerald)' }}>{payload.stats.storesCount}</strong>{' '}
                    {t.statsStores}
                  </span>
                </div>
              )}
            </div>
          </div>

          <BcnEmblem t={t} />
        </div>
      </header>

      {/* Upcoming Competitive Quick Strip */}
      {nextCompetitiveEvents.length > 0 && (
        <div className="upcoming-strip" aria-label={t.upcomingStripTitle}>
          {nextCompetitiveEvents.map((ev) => {
            const meta = EVENT_KIND_META[ev.type];
            const d = daysUntil(ev.date);
            return (
              <button
                key={ev.id}
                className={`upcoming-chip kind-${ev.type}`}
                onClick={() => setSelectedEvent(ev)}
              >
                <div className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: d <= 7 ? 'var(--gold)' : 'var(--accent)' }}>
                  {t.inDays(d)}
                  <div style={{ fontSize: '0.67rem', color: 'var(--text-dim)', fontWeight: 500 }}>
                    {ev.date.slice(5)} · {ev.time}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                    {meta.emoji} {ev.store}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {t.kindPillShort[ev.type]} · {ev.city}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Compact Filter Bar */}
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
                  <span className="mono" style={{ fontSize: '0.7rem', opacity: 0.85 }}>
                    {countsByKind[kind]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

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
            {ALL_PROVINCES.map((prov) => (
              <button
                key={prov}
                className={`pill-toggle ${provinceFilter === prov ? 'active' : ''}`}
                onClick={() => {
                  setProvinceFilter(prov);
                  setStoreFilter('ALL');
                }}
              >
                {t.provinceLabel[prov]}
                <span className="mono" style={{ fontSize: '0.68rem', opacity: 0.8 }}>
                  {countsByProvince[prov]}
                </span>
              </button>
            ))}
          </div>

          <div className="filter-group">
            <button
              className={`pill-toggle ${weekendOnly ? 'active-cup' : ''}`}
              onClick={() => {
                setWeekendOnly((v) => {
                  const next = !v;
                  if (next) {
                    const start = parseIsoDate(weekendRange.startIso);
                    setCalYear(start.getFullYear());
                    setCalMonth(start.getMonth());
                  }
                  return next;
                });
              }}
              title={`${weekendRange.startIso} → ${weekendRange.endIso}`}
            >
              <CalendarRange size={12} /> {t.weekendOnly}
            </button>
            <button
              className={`pill-toggle ${favoritesOnly ? 'active-fav' : ''}`}
              onClick={() => {
                if (!favoritesOnly && favoriteStores.size === 0) {
                  setShowStoresModal(true);
                  return;
                }
                setFavoritesOnly((v) => !v);
              }}
            >
              <Star size={12} fill={favoritesOnly ? 'currentColor' : 'none'} /> {t.favoritesOnly} ({favoriteStores.size})
            </button>
            <button
              className={`pill-toggle ${hidePast ? 'active' : ''}`}
              onClick={() => setHidePast((v) => !v)}
            >
              <EyeOff size={12} /> {t.hidePastLabel}
            </button>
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
                  {favoriteStores.has(s.name) ? '★ ' : ''}
                  {s.code} · {s.name} — {s.city} ({s.eventCount})
                </option>
              ))}
            </select>

            <div className="search-wrap" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
              <Search
                size={13}
                style={{ position: 'absolute', left: 10, color: 'var(--text-dim)', pointerEvents: 'none' }}
              />
              <input
                className="input"
                style={{ paddingLeft: 29, minWidth: 195 }}
                placeholder={t.searchPlaceholder}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>

            {hasCustomFilters && (
              <button className="btn btn-sm" onClick={resetFilters}>
                <RotateCcw size={12} /> {t.clearFilters}
              </button>
            )}
          </div>

          <div className="filter-group">
            <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {filteredEvents.length} {t.resultsLabel}
            </span>
            <button
              className={`pill-toggle ${viewMode === 'calendar' ? 'active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              <CalendarIcon size={13} /> {t.viewCalendar}
            </button>
            <button
              className={`pill-toggle ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={13} /> {t.viewList}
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
            hidePast={hidePast}
            favoriteStores={favoriteStores}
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
            hidePast={hidePast}
            favoriteStores={favoriteStores}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <a
            href={REPORT_STORE_URL}
            target="_blank"
            rel="noreferrer"
            style={{ color: 'var(--accent)', fontWeight: 600 }}
          >
            {t.reportStoreBtn}
          </a>
          <span className="mono">
            {payload ? `${t.windowLabel} ${payload.region.windowStart} → ${payload.region.windowEnd}` : ''}
          </span>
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
        <EventModal
          event={selectedEvent}
          isFavorite={favoriteStores.has(selectedEvent.store)}
          t={t}
          onToggleFavorite={toggleFavoriteStore}
          onShareEvent={(ev) => void copyShareUrl(ev)}
          onClose={() => setSelectedEvent(null)}
        />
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
          favoriteStores={favoriteStores}
          t={t}
          onToggleFavorite={toggleFavoriteStore}
          onClose={() => setShowStoresModal(false)}
          onFilterStore={(storeName) => {
            setProvinceFilter('ALL');
            setStoreFilter(storeName);
            setActiveKinds(new Set<EventKind>(['Cup', 'Challenge', 'Prerelease', 'League']));
          }}
        />
      )}

      {showSubscribeModal && payload && (
        <SubscribeModal
          filteredCount={filteredEvents.length}
          t={t}
          onDownloadFilteredIcs={handleExportFilteredIcs}
          onCopiedFeed={() => showToast(t.subscribeCopiedToast)}
          onClose={() => setShowSubscribeModal(false)}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;
