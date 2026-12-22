# Play Catalunya · Calendario de Torneos Play! Pokémon

[![CI](https://github.com/6sergio/playcatalunya/actions/workflows/ci.yml/badge.svg)](https://github.com/6sergio/playcatalunya/actions/workflows/ci.yml)
[![Sync Events](https://github.com/6sergio/playcatalunya/actions/workflows/sync-events.yml/badge.svg)](https://github.com/6sergio/playcatalunya/actions/workflows/sync-events.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8.svg)](./LICENSE)
[![Producción](https://img.shields.io/badge/Web-playcatalunya.vercel.app-10b981.svg)](https://playcatalunya.vercel.app/)

Web comunitaria para consultar todos los torneos oficiales **Play! Pokémon** en **Catalunya** (Barcelona ciudad, provincia de Barcelona, Girona, Tarragona y Lleida) con sincronización automática desde el Event Locator (`pokedata.ovh/events/apiv2`), interfaz bilingüe **ES / CAT** y arquitectura **0 €/mes**.

🌐 **Producción:** https://playcatalunya.vercel.app/

![Play Catalunya · Vista de calendario](docs/preview.png)

## Características principales

- **Cobertura en toda Catalunya (4 provincias):** sincronización automática de League Cups, League Challenges, Prereleases y Ligas con normalización de tiendas (`data/stores-config.json`), conversión horaria a `Europe/Madrid` y extracción de enlaces de comunidad (web, preinscripción, WhatsApp e Instagram).
- **Filtros rápidos y favoritos:** filtro por juego (`TCG`, `VG`, `GO`), tipo de evento, provincia, tienda, botón de 1 clic **«Este finde»**, búsqueda instantánea, tiendas favoritas persistentes (`localStorage`) y URLs compartibles (`?province=`, `?store=`, `?weekend=1`, `?event=`, `?lang=`).
- **Calendario mensual + Agenda móvil + Modales rápidos:** vista de calendario con semanas pasadas colapsadas, agenda optimizada para móvil, directorio de **41 tiendas con enlaces verificados**, cuadrante de ligas semanales L–D y formulario para sugerir o corregir tiendas.
- **Suscripción automática (`webcal://`) y exportación:** feed vivo `public/data/tcg-competitive.ics` (actualizado cada 6 horas) para suscribirse en 1 clic desde **Google Calendar**, **Apple Calendar** y **Outlook**, además de exportación puntual `.ics` (RFC 5545 con `VTIMEZONE` `Europe/Madrid`).
- **Bilingüe ES / CAT + PWA:** cambio de idioma y tema claro/oscuro persistente, listo para instalar en pantalla de inicio en móvil.
- **Arquitectura 0 €/mes:**
  - **GitHub Actions** (`.github/workflows/sync-events.yml`) ejecuta `npm run sync` cada 6 horas.
  - **Cero commits ni deploys vacíos:** el sincronizador solo escribe `public/data/events_clean.json` si realmente cambian torneos o tiendas (ignorando `updatedAt`), manteniendo el consumo de Vercel Hobby prácticamente a cero.

## Stack

- **Frontend:** React 19, TypeScript, Vite 6, Lucide Icons
- **Sync & Tests:** `pokedata-events`, `tsx`, Vitest
- **Infraestructura:** GitHub Actions (CI + cron sync) + Vercel

## Desarrollo local

```bash
npm install
npm run sync   # Descarga eventos de Catalunya -> public/data/events_clean.json (solo escribe si hay cambios)
npm run dev    # Arranca en http://localhost:5174
npm test       # Ejecuta tests unitarios (Vitest)
npm run build  # Compila TypeScript + Vite (dist/)
```

## Aviso

Proyecto comunitario independiente sin afiliación oficial con The Pokémon Company International. Los datos proceden del Event Locator oficial vía `pokedata.ovh`.

## Licencia

[MIT](./LICENSE) © 2026 Sergio (`6sergio`)
