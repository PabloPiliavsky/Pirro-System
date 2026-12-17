# Especificación: Feature 013 — Hardening de Producción, PWA y CI/CD

## Requisitos

- **REQ-PRD-001 (Seguridad RLS y Bundle):** Verificar que no existan políticas `*_dev_anon_read` activas (ya removidas en `20261209000001_audit_rls_hardening.sql`) y que el bundle mantenga code-splitting (`React.lazy` + `manualChunks`).
- **REQ-PRD-002 (PWA Instalable):** Configurar `manifest.webmanifest`, ícono vectorial/PWA y meta tags móviles en `index.html` para instalar Pirro-System en la pantalla de inicio del celular.
- **REQ-PRD-003 (Service Worker Producción):** Registrar un Service Worker liviano (`/sw.js`) en producción con estrategia network-first para navegación y cache-first para assets estáticos inmutables (`/assets/*`), sin interferir con llamadas a APIs ni con el entorno de desarrollo/tests.
- **REQ-PRD-004 (Resiliencia UI — ErrorBoundary y Banner Offline):**
  - Envolver la aplicación en un `ErrorBoundary` global que capture errores de renderizado y ofrezca recuperación en 1 clic.
  - Mostrar un banner discreto `OfflineStatusBanner` cuando el dispositivo pierda conexión (`navigator.onLine === false`), informando que los borradores locales de entrenamiento siguen protegidos.
- **REQ-PRD-005 (CI/CD y Supabase Keep-Alive):**
  - Workflow `.github/workflows/ci.yml` que ejecute `npm test` y `npm run build` en PRs y pushes a `main`.
  - Workflow `.github/workflows/supabase-keepalive.yml` programado cada 72h para evitar la pausa automática de Supabase Free Tier.
