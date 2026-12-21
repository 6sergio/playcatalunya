# Play Catalunya · Calendario de Torneos Play! Pokémon

Web comunitaria para consultar todos los torneos oficiales **Play! Pokémon** en **Catalunya** (Barcelona ciudad, provincia de Barcelona, Girona, Tarragona y Lleida) con sincronización automática desde la API oficial (`pokedata.ovh/events/apiv2`), selector bilingüe **ES / CAT** y coste **0 €/mes**.

🌐 **Producción:** https://play-catalunya.vercel.app/

## Características
- **Cobertura Catalunya (4 provincias):** sincronización automática de Cups, Challenges, Prereleases y Ligas con normalización de tiendas (`data/stores-config.json`), conversión horaria `Europe/Madrid` y extracción de enlaces de WhatsApp/Instagram.
- **Bilingüe ES / CAT:** interfaz completa en español y catalán con preferencia persistente.
- **Calendario mensual + Vista lista móvil + Directorio de tiendas + Ligas semanales L–D.**
- **Exportación a Google Calendar y `.ics` (RFC 5545).**
- **Arquitectura 0 €/mes:**
  - **GitHub Actions** (`.github/workflows/sync-events.yml`) ejecuta `npm run sync` cada 6 horas.
  - **Sin commits ni deploys vacíos:** el sincronizador solo modifica `public/data/events_clean.json` si realmente cambian torneos o tiendas (ignorando `updatedAt`), manteniendo el consumo de Vercel Hobby prácticamente a cero.

## Comandos
```bash
npm install
npm run sync   # Descarga eventos de Catalunya -> public/data/events_clean.json (solo escribe si hay cambios)
npm run dev    # Arranca en http://localhost:5174
npm test       # Ejecuta tests unitarios (Vitest)
npm run build  # Compila TypeScript + Vite (dist/)
```
