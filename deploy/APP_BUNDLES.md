# Editor bundles: staging contract

The Video and Photo editors are served by `apps/web/src/routes/apps/$slug/$.ts`
through `apps/web/src/lib/apps/respond.ts`.

## Contract
- `APP_BUNDLES_DIR` must point at a directory with one subfolder per app:
  - `<APP_BUNDLES_DIR>/video/index.html` (and its assets)
  - `<APP_BUNDLES_DIR>/photo/index.html` (and its assets)
- Production value: `APP_BUNDLES_DIR=/opt/quantcooks/bundles`, outside `apps/web/dist`,
  because `dist/client` is served without sign-in.
- `APP_BUNDLES_DIR` unset, or a missing folder or file: every `/apps/<slug>/...` request
  returns 404. The route fails closed.
- Unknown slugs return 404. Signed-out visitors get a 302 to `/signin?return=/apps/<slug>/`.

## Staging (manual, by the coordinator, until automated)
1. Download `video-web` and `photo-web` artifacts from the private `quant-craft-apps` runs.
2. Unpack into `/opt/quantcooks/bundles/video` and `/opt/quantcooks/bundles/photo`.
3. Confirm `/opt/quantcooks/bundles/<slug>/index.html` exists before setting the variable.
4. Keep a backup of the previous bundles folder for rollback.

## Verification before ship
- `node --test scripts/apps-gate.test.mjs scripts/apps-serve.test.mjs scripts/apps-route.test.mjs`
- `scripts/smoke-server.mjs` (signed-out `/apps/video/` redirects, unknown slug 404).
- Browser check at 1366 and 390 signed in: both editors load, no console errors.
