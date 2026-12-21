import type { EventKind, ProvinceZone } from '../types/events';

export type Locale = 'es' | 'ca';

export interface Translations {
  localeCode: string;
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
  exportIcsBtn: string;
  competitiveOnlyBtn: string;
  statsCups: string;
  statsChallenges: string;
  statsPrereleases: string;
  statsStores: string;
  filterGame: string;
  filterEvents: string;
  filterAll: string;
  filterAllStores: string;
  filterAllCatalunya: string;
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
  // Event modal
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
  registerLink: string;
  officialLink: string;
  storeWeb: string;
  whatsappGroup: string;
  instagramLink: string;
  // Weekly modal
  weeklyEyebrow: string;
  weeklyTitle: string;
  weeklySubtitle: string;
  weeklyEmpty: string;
  // Stores directory modal
  storesEyebrow: string;
  storesTitle: string;
  storesSubtitle: string;
  filterByThisStore: string;
  // Kinds & Provinces
  kindLabel: Record<EventKind, string>;
  kindPlural: Record<EventKind, string>;
  kindPillShort: Record<EventKind, string>;
  provinceLabel: Record<ProvinceZone, string>;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  es: {
    localeCode: 'es-ES',
    radarBadge: 'POKÉMON CATALUNYA TOURNAMENT RADAR',
    heroTitle: 'El calendario competitivo para la comunidad Pokémon de Catalunya',
    heroSubtitle:
      'Consulta de un vistazo todos los torneos oficiales Play! Pokémon en Barcelona, Girona, Tarragona y Lleida: Cups, Challenges, Prereleases y Ligas sincronizados desde la API oficial.',
    emblemTitle: 'PLAY CAT',
    emblemSub: 'Event Locator Sync',
    emblemRegion: 'BCN · GIR · TAR · LLE',
    syncedLabel: 'Sincronizado:',
    lightMode: 'Modo claro',
    darkMode: 'Modo oscuro',
    weeklyLeaguesBtn: 'Ligas · Horario semanal',
    storesDirectoryBtn: 'Tiendas y enlaces',
    exportIcsBtn: 'Exportar filtro (.ics)',
    competitiveOnlyBtn: 'Solo competitivos',
    statsCups: 'Cups',
    statsChallenges: 'Challenges',
    statsPrereleases: 'Prereleases',
    statsStores: 'Tiendas CAT',
    filterGame: 'Juego',
    filterEvents: 'Eventos',
    filterAll: 'Todos',
    filterAllStores: 'Todas las tiendas',
    filterAllCatalunya: 'Toda Catalunya',
    searchPlaceholder: 'Buscar tienda o ciudad...',
    resultsLabel: 'resultados',
    viewCalendar: 'Calendario',
    viewList: 'Lista',
    todayBtn: 'Hoy',
    prevMonthAria: 'Mes anterior',
    nextMonthAria: 'Mes siguiente',
    weekdaysShort: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    weekdaysFull: ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'],
    moreEvents: (n) => `+${n} más`,
    noEventsTitle: 'No hay torneos próximos con los filtros seleccionados',
    noEventsSubtitle:
      'Prueba a activar más tipos de evento (Cups, Challenges, Ligas) o cambiar la provincia o tienda seleccionada.',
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
    openMaps: 'Abrir en Google Maps',
    googleCalendar: 'Google Calendar',
    registerLink: 'Preinscripción',
    officialLink: 'Play! Pokémon',
    storeWeb: 'Web tienda',
    whatsappGroup: 'WhatsApp',
    instagramLink: 'Instagram',
    weeklyEyebrow: 'Horario fijo detectado · Tiendas Play! Pokémon Catalunya',
    weeklyTitle: 'Ligas Semanales · Toda Catalunya',
    weeklySubtitle:
      'Referencia rápida de ligas recurrentes generada desde los datos oficiales. Filtra por provincia si lo necesitas y pulsa cualquier tienda para abrir Google Maps.',
    weeklyEmpty: 'Sin ligas fijas',
    storesEyebrow: 'Directorio comunitario · 4 provincias',
    storesTitle: 'Tiendas Play! Pokémon en Catalunya',
    storesSubtitle:
      'Accesos directos a webs, preinscripciones, grupos de WhatsApp, Instagram y mapas de todas las tiendas activas.',
    filterByThisStore: 'Ver sus torneos',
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
      Challenge: 'Chal.',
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
    radarBadge: 'POKÉMON CATALUNYA TOURNAMENT RADAR',
    heroTitle: 'El calendari competitiu per a la comunitat Pokémon de Catalunya',
    heroSubtitle:
      'Consulta d’un cop d’ull tots els tornejos oficials Play! Pokémon a Barcelona, Girona, Tarragona i Lleida: Cups, Challenges, Prereleases i Lligues sincronitzats des de l’API oficial.',
    emblemTitle: 'PLAY CAT',
    emblemSub: 'Event Locator Sync',
    emblemRegion: 'BCN · GIR · TAR · LLE',
    syncedLabel: 'Sincronitzat:',
    lightMode: 'Mode clar',
    darkMode: 'Mode fosc',
    weeklyLeaguesBtn: 'Lligues · Horari setmanal',
    storesDirectoryBtn: 'Botigues i enllaços',
    exportIcsBtn: 'Exportar filtre (.ics)',
    competitiveOnlyBtn: 'Només competitius',
    statsCups: 'Cups',
    statsChallenges: 'Challenges',
    statsPrereleases: 'Prereleases',
    statsStores: 'Botigues CAT',
    filterGame: 'Joc',
    filterEvents: 'Esdeveniments',
    filterAll: 'Tots',
    filterAllStores: 'Totes les botigues',
    filterAllCatalunya: 'Tota Catalunya',
    searchPlaceholder: 'Cercar botiga o ciutat...',
    resultsLabel: 'resultats',
    viewCalendar: 'Calendari',
    viewList: 'Llista',
    todayBtn: 'Avui',
    prevMonthAria: 'Mes anterior',
    nextMonthAria: 'Mes següent',
    weekdaysShort: ['Dl', 'Dm', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'],
    weekdaysFull: ['Dilluns', 'Dimarts', 'Dimecres', 'Dijous', 'Divendres', 'Dissabte', 'Diumenge'],
    moreEvents: (n) => `+${n} més`,
    noEventsTitle: 'No hi ha tornejos propers amb els filtres seleccionats',
    noEventsSubtitle:
      'Prova d’activar més tipus d’esdeveniment (Cups, Challenges, Lligues) o canviar la província o botiga.',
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
    openMaps: 'Obrir a Google Maps',
    googleCalendar: 'Google Calendar',
    registerLink: 'Preinscripció',
    officialLink: 'Play! Pokémon',
    storeWeb: 'Web botiga',
    whatsappGroup: 'WhatsApp',
    instagramLink: 'Instagram',
    weeklyEyebrow: 'Horari fix detectat · Botigues Play! Pokémon Catalunya',
    weeklyTitle: 'Lligues Setmanals · Tota Catalunya',
    weeklySubtitle:
      'Referència ràpida de lligues recurrents generada des de les dades oficials. Filtra per província i prem qualsevol botiga per obrir Google Maps.',
    weeklyEmpty: 'Sense lligues fixes',
    storesEyebrow: 'Directori comunitari · 4 províncies',
    storesTitle: 'Botigues Play! Pokémon a Catalunya',
    storesSubtitle:
      'Accessos directes a webs, preinscripcions, grups de WhatsApp, Instagram i mapes de totes les botigues actives.',
    filterByThisStore: 'Veure els seus tornejos',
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
      Challenge: 'Chal.',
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
