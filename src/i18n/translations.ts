import type { EventKind, ProvinceZone } from '../types/events';

export type Locale = 'es' | 'ca';

export interface Translations {
  localeCode: string;
  pageTitle: string;
  radarBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  emblemTitle: string;
  emblemSub: string;
  emblemRegion: string;
  syncedLabel: string;
  lightMode: string;
  darkMode: string;
  weeklyLeaguesBtn: string;
  storesDirectoryBtn: string;
  subscribeBtn: string;
  exportIcsBtn: string;
  shareFilterBtn: string;
  copiedToast: string;
  subscribeEyebrow: string;
  subscribeTitle: string;
  subscribeSubtitle: string;
  subscribeAutoFeedLabel: string;
  subscribeGoogle: string;
  subscribeApple: string;
  subscribeCopyFeed: string;
  subscribeCopiedShort: string;
  subscribeCopiedToast: string;
  subscribeNote: string;
  subscribeSnapshotLabel: string;
  subscribeSnapshotDesc: (n: number) => string;
  reportStoreBtn: string;
  statsCups: string;
  statsChallenges: string;
  statsPrereleases: string;
  statsStores: string;
  upcomingStripTitle: string;
  todayBadge: string;
  inDays: (n: number) => string;
  filterGame: string;
  filterEvents: string;
  filterAll: string;
  filterAllStores: string;
  filterAllCatalunya: string;
  favoritesOnly: string;
  weekendOnly: string;
  hidePastLabel: string;
  clearFilters: string;
  searchPlaceholder: string;
  resultsLabel: string;
  viewCalendar: string;
  viewList: string;
  todayBtn: string;
  prevMonthAria: string;
  nextMonthAria: string;
  weekdaysShort: string[];
  weekdaysFull: string[];
  moreEvents: (n: number) => string;
  noEventsTitle: string;
  noEventsSubtitle: string;
  eventsCount: (n: number) => string;
  dayEventsSubtitle: (n: number) => string;
  loadingText: string;
  footerDisclaimer: string;
  windowLabel: string;
  detailDate: string;
  detailTime: string;
  detailLocalTimeSuffix: string;
  detailStore: string;
  detailKmFromBcn: string;
  detailAdmission: string;
  detailAskStore: string;
  detailStatusPrefix: string;
  detailAddress: string;
  detailStoreInfo: string;
  openMaps: string;
  googleCalendar: string;
  shareEventBtn: string;
  registerLink: string;
  officialLink: string;
  storeWeb: string;
  whatsappGroup: string;
  instagramLink: string;
  favoriteBtn: string;
  favoritedBtn: string;
  weeklyEyebrow: string;
  weeklyTitle: string;
  weeklySubtitle: string;
  weeklyEmpty: string;
  storesEyebrow: string;
  storesTitle: string;
  storesSubtitle: string;
  filterByThisStore: string;
  kindLabel: Record<EventKind, string>;
  kindPlural: Record<EventKind, string>;
  kindPillShort: Record<EventKind, string>;
  provinceLabel: Record<ProvinceZone, string>;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  es: {
    localeCode: 'es-ES',
    pageTitle: 'Play Catalunya · Calendario de Torneos Play! Pokémon',
    radarBadge: 'POKÉMON CATALUNYA TOURNAMENT RADAR',
    heroTitle: 'Calendario competitivo Pokémon de Catalunya',
    heroSubtitle:
      'Cups, Challenges, Prereleases y Ligas oficiales en Barcelona, Girona, Tarragona y Lleida sincronizados desde el Event Locator.',
    emblemTitle: 'PLAY CAT',
    emblemSub: 'Event Locator Sync',
    emblemRegion: 'BCN · GIR · TAR · LLE',
    syncedLabel: 'Sync:',
    lightMode: 'Claro',
    darkMode: 'Oscuro',
    weeklyLeaguesBtn: 'Ligas semanales',
    storesDirectoryBtn: 'Tiendas',
    subscribeBtn: 'Suscribirse / .ics',
    exportIcsBtn: 'Descargar .ics',
    shareFilterBtn: 'Compartir',
    copiedToast: 'Enlace copiado al portapapeles',
    subscribeEyebrow: 'Sincronización automática · cada 6 horas',
    subscribeTitle: 'Suscribirse al calendario de torneos',
    subscribeSubtitle:
      'Añade el feed oficial de Cups, Challenges y Prereleases TCG de Catalunya a tu calendario y recibe los nuevos torneos automáticamente.',
    subscribeAutoFeedLabel: 'Suscripción en vivo (webcal / .ics)',
    subscribeGoogle: 'Google Calendar',
    subscribeApple: 'Apple / Outlook',
    subscribeCopyFeed: 'Copiar URL feed',
    subscribeCopiedShort: 'Copiado',
    subscribeCopiedToast: 'URL del feed .ics copiada al portapapeles',
    subscribeNote:
      'Tu calendario refrescará automáticamente este enlace cada pocas horas sin tener que volver a descargarlo.',
    subscribeSnapshotLabel: 'Exportación puntual (filtros actuales)',
    subscribeSnapshotDesc: (n) => `Descarga un archivo .ics con los ${n} evento(s) visibles ahora mismo.`,
    reportStoreBtn: 'Sugerir / corregir tienda',
    statsCups: 'Cups',
    statsChallenges: 'Challenges',
    statsPrereleases: 'Pre',
    statsStores: 'Tiendas',
    upcomingStripTitle: 'Próximos torneos competitivos',
    todayBadge: 'HOY',
    inDays: (n) => (n === 0 ? 'HOY' : n === 1 ? 'Mañana' : `En ${n}d`),
    filterGame: 'Juego',
    filterEvents: 'Tipo',
    filterAll: 'Todos',
    filterAllStores: 'Todas las tiendas',
    filterAllCatalunya: 'Toda Catalunya',
    favoritesOnly: 'Favoritas',
    weekendOnly: 'Este finde',
    hidePastLabel: 'Ocultar pasados',
    clearFilters: 'Limpiar',
    searchPlaceholder: 'Buscar tienda o ciudad...',
    resultsLabel: 'eventos',
    viewCalendar: 'Calendario',
    viewList: 'Agenda',
    todayBtn: 'Hoy',
    prevMonthAria: 'Mes anterior',
    nextMonthAria: 'Mes siguiente',
    weekdaysShort: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    weekdaysFull: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    moreEvents: (n) => `+${n} más`,
    noEventsTitle: 'No hay torneos con los filtros seleccionados',
    noEventsSubtitle:
      'Activa más tipos de evento (por ejemplo Ligas), cambia la provincia o limpia los filtros activos.',
    eventsCount: (n) => `${n} evento(s)`,
    dayEventsSubtitle: (n) => `Eventos del día · ${n} programado(s)`,
    loadingText: 'Cargando eventos oficiales de Catalunya...',
    footerDisclaimer:
      'Datos sincronizados desde el Event Locator oficial vía pokedata.ovh. Proyecto comunitario independiente sin afiliación oficial con The Pokémon Company.',
    windowLabel: 'Ventana:',
    detailDate: 'Fecha',
    detailTime: 'Hora inicio',
    detailLocalTimeSuffix: 'h (hora local)',
    detailStore: 'Tienda',
    detailKmFromBcn: 'km de BCN',
    detailAdmission: 'Inscripción / Estado',
    detailAskStore: 'Consultar en tienda',
    detailStatusPrefix: 'Estado Play! Pokémon:',
    detailAddress: 'Dirección',
    detailStoreInfo: 'Información de la tienda',
    openMaps: 'Google Maps',
    googleCalendar: 'Google Calendar',
    shareEventBtn: 'Copiar enlace',
    registerLink: 'Preinscripción',
    officialLink: 'Play! Pokémon',
    storeWeb: 'Web tienda',
    whatsappGroup: 'WhatsApp',
    instagramLink: 'Instagram',
    favoriteBtn: 'Favorita',
    favoritedBtn: 'En favoritas',
    weeklyEyebrow: 'Horario fijo detectado · Tiendas Play! Pokémon Catalunya',
    weeklyTitle: 'Ligas Semanales · Toda Catalunya',
    weeklySubtitle:
      'Referencia rápida de ligas recurrentes generada desde los datos oficiales. Filtra por provincia y pulsa cualquier tienda para abrir Google Maps.',
    weeklyEmpty: 'Sin ligas fijas',
    storesEyebrow: 'Directorio comunitario · 4 provincias',
    storesTitle: 'Tiendas Play! Pokémon en Catalunya',
    storesSubtitle:
      'Marca tus tiendas habituales con ⭐ para filtrarlas en 1 clic, o abre directamente su web, Instagram, WhatsApp y mapa.',
    filterByThisStore: 'Ver torneos',
    kindLabel: {
      Cup: 'League Cup',
      Challenge: 'League Challenge',
      Prerelease: 'Prerelease',
      League: 'Liga',
    },
    kindPlural: {
      Cup: 'Cups',
      Challenge: 'Challenges',
      Prerelease: 'Prereleases',
      League: 'Ligas',
    },
    kindPillShort: {
      Cup: 'Cup',
      Challenge: 'Chal',
      Prerelease: 'Pre',
      League: 'Liga',
    },
    provinceLabel: {
      'Barcelona ciudad': 'Barcelona ciudad',
      'Barcelona (Prov.)': 'Barcelona (Prov.)',
      Girona: 'Girona',
      Tarragona: 'Tarragona',
      Lleida: 'Lleida',
    },
  },
  ca: {
    localeCode: 'ca-ES',
    pageTitle: 'Play Catalunya · Calendari de Tornejos Play! Pokémon',
    radarBadge: 'POKÉMON CATALUNYA TOURNAMENT RADAR',
    heroTitle: 'Calendari competitiu Pokémon de Catalunya',
    heroSubtitle:
      'Cups, Challenges, Prereleases i Lligues oficials a Barcelona, Girona, Tarragona i Lleida sincronitzats des de l’Event Locator.',
    emblemTitle: 'PLAY CAT',
    emblemSub: 'Event Locator Sync',
    emblemRegion: 'BCN · GIR · TAR · LLE',
    syncedLabel: 'Sync:',
    lightMode: 'Clar',
    darkMode: 'Fosc',
    weeklyLeaguesBtn: 'Lligues setmanals',
    storesDirectoryBtn: 'Botigues',
    subscribeBtn: 'Subscriure’s / .ics',
    exportIcsBtn: 'Descarregar .ics',
    shareFilterBtn: 'Compartir',
    copiedToast: 'Enllaç copiat al porta-retalls',
    subscribeEyebrow: 'Sincronització automàtica · cada 6 hores',
    subscribeTitle: 'Subscriure’s al calendari de tornejos',
    subscribeSubtitle:
      'Afegeix el feed oficial de Cups, Challenges i Prereleases TCG de Catalunya al teu calendari i rep els nous tornejos automàticament.',
    subscribeAutoFeedLabel: 'Subscripció en directe (webcal / .ics)',
    subscribeGoogle: 'Google Calendar',
    subscribeApple: 'Apple / Outlook',
    subscribeCopyFeed: 'Copiar URL feed',
    subscribeCopiedShort: 'Copiat',
    subscribeCopiedToast: 'URL del feed .ics copiada al porta-retalls',
    subscribeNote:
      'El teu calendari actualitzarà automàticament aquest enllaç cada poques hores sense haver de tornar-lo a descarregar.',
    subscribeSnapshotLabel: 'Exportació puntual (filtres actuals)',
    subscribeSnapshotDesc: (n) => `Descarrega un fitxer .ics amb els ${n} esdeveniment(s) visibles ara mateix.`,
    reportStoreBtn: 'Suggerir / corregir botiga',
    statsCups: 'Cups',
    statsChallenges: 'Challenges',
    statsPrereleases: 'Pre',
    statsStores: 'Botigues',
    upcomingStripTitle: 'Propers tornejos competitius',
    todayBadge: 'AVUI',
    inDays: (n) => (n === 0 ? 'AVUI' : n === 1 ? 'Demà' : `En ${n}d`),
    filterGame: 'Joc',
    filterEvents: 'Tipus',
    filterAll: 'Tots',
    filterAllStores: 'Totes les botigues',
    filterAllCatalunya: 'Tota Catalunya',
    favoritesOnly: 'Preferides',
    weekendOnly: 'Aquest cap de setmana',
    hidePastLabel: 'Ocultar passats',
    clearFilters: 'Netejar',
    searchPlaceholder: 'Cercar botiga o ciutat...',
    resultsLabel: 'esdeveniments',
    viewCalendar: 'Calendari',
    viewList: 'Agenda',
    todayBtn: 'Avui',
    prevMonthAria: 'Mes anterior',
    nextMonthAria: 'Mes següent',
    weekdaysShort: ['Dl', 'Dm', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'],
    weekdaysFull: ['Dilluns', 'Dimarts', 'Dimecres', 'Dijous', 'Divendres', 'Dissabte', 'Diumenge'],
    moreEvents: (n) => `+${n} més`,
    noEventsTitle: 'No hi ha tornejos amb els filtres seleccionats',
    noEventsSubtitle:
      'Activa més tipus d’esdeveniment (per exemple Lligues), canvia la província o neteja els filtres.',
    eventsCount: (n) => `${n} esdeveniment(s)`,
    dayEventsSubtitle: (n) => `Esdeveniments del dia · ${n} programat(s)`,
    loadingText: 'Carregant esdeveniments oficials de Catalunya...',
    footerDisclaimer:
      'Dades sincronitzades des de l’Event Locator oficial via pokedata.ovh. Projecte comunitari independent sense afiliació oficial amb The Pokémon Company.',
    windowLabel: 'Finestra:',
    detailDate: 'Data',
    detailTime: 'Hora d’inici',
    detailLocalTimeSuffix: 'h (hora local)',
    detailStore: 'Botiga',
    detailKmFromBcn: 'km de BCN',
    detailAdmission: 'Inscripció / Estat',
    detailAskStore: 'Consultar a la botiga',
    detailStatusPrefix: 'Estat Play! Pokémon:',
    detailAddress: 'Adreça',
    detailStoreInfo: 'Informació de la botiga',
    openMaps: 'Google Maps',
    googleCalendar: 'Google Calendar',
    shareEventBtn: 'Copiar enllaç',
    registerLink: 'Preinscripció',
    officialLink: 'Play! Pokémon',
    storeWeb: 'Web botiga',
    whatsappGroup: 'WhatsApp',
    instagramLink: 'Instagram',
    favoriteBtn: 'Preferida',
    favoritedBtn: 'A preferides',
    weeklyEyebrow: 'Horari fix detectat · Botigues Play! Pokémon Catalunya',
    weeklyTitle: 'Lligues Setmanals · Tota Catalunya',
    weeklySubtitle:
      'Referència ràpida de lligues recurrents generada des de les dades oficials. Filtra per província i prem qualsevol botiga per obrir Google Maps.',
    weeklyEmpty: 'Sense lligues fixes',
    storesEyebrow: 'Directori comunitari · 4 províncies',
    storesTitle: 'Botigues Play! Pokémon a Catalunya',
    storesSubtitle:
      'Marca les teves botigues habituals amb ⭐ per filtrar-les en 1 clic, o obre directament la web, Instagram, WhatsApp i mapa.',
    filterByThisStore: 'Veure tornejos',
    kindLabel: {
      Cup: 'League Cup',
      Challenge: 'League Challenge',
      Prerelease: 'Prerelease',
      League: 'Lliga',
    },
    kindPlural: {
      Cup: 'Cups',
      Challenge: 'Challenges',
      Prerelease: 'Prereleases',
      League: 'Lligues',
    },
    kindPillShort: {
      Cup: 'Cup',
      Challenge: 'Chal',
      Prerelease: 'Pre',
      League: 'Lliga',
    },
    provinceLabel: {
      'Barcelona ciudad': 'Barcelona ciutat',
      'Barcelona (Prov.)': 'Barcelona (Prov.)',
      Girona: 'Girona',
      Tarragona: 'Tarragona',
      Lleida: 'Lleida',
    },
  },
};
