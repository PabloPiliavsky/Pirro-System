# Plan Técnico: Feature 013 — Hardening de Producción, PWA y CI/CD

1. **PWA (`workspace/frontend/public/` + `index.html` + `main.jsx`):**
   - Crear `public/manifest.webmanifest` con `display: "standalone"`, `theme_color: "#090d16"`, `background_color: "#090d16"` e ícono SVG `public/icon-pirro.svg`.
   - Crear `public/sw.js` con cache versionado (`pirro-static-v1`), precache de `/` y `/manifest.webmanifest`, cache-first para `/assets/*` y network-first para documentos HTML (ignorando peticiones no-GET y orígenes externos como Supabase).
   - Registrar `/sw.js` en `src/main.jsx` solo en producción (`import.meta.env.PROD && 'serviceWorker' in navigator`).
   - Agregar `<link rel="manifest">`, `theme-color` y meta tags Apple Web App en `index.html`.
2. **Resiliencia UI (`workspace/frontend/src/components/shared/`):**
   - Crear `ErrorBoundary.jsx` (clase React con `getDerivedStateFromError` y botón de recarga).
   - Crear `OfflineStatusBanner.jsx` (escucha eventos `online`/`offline` y muestra aviso cuando `isOnline === false`).
   - Integrar ambos en `App.jsx`.
3. **CI/CD (`.github/workflows/`):**
   - Crear `.github/workflows/ci.yml` (Node 20, `npm ci`, `npm test`, `npm run build`).
   - Crear `.github/workflows/supabase-keepalive.yml` (cron `0 9 */3 * *` + `workflow_dispatch`).
4. **Tests:**
   - Crear `workspace/frontend/src/tests/ProductionHardening.test.jsx` verificando `ErrorBoundary` y `OfflineStatusBanner`.
