# Saheli Offline

Offline-first women's pregnancy and menstrual health companion.

SAHELI OFFLINE is an offline-first women's health companion built with React, TypeScript, Vite, IndexedDB, and a Progressive Web App service worker. It is an informational self-tracking tool, not a medical device or a substitute for advice from a qualified healthcare professional.

## Requirements

- Node.js 20 or newer
- npm

## Install and run

```bash
npm install
npm run dev
```

To create and inspect the production build:

```bash
npm test
npm run build
npm run preview
```

The Vite development server supports client-side route fallback. The production static host must also rewrite unknown paths to `/index.html` so direct navigation and refresh work on routes such as `/pregnancy/report`.

## Local data and privacy

- Application data stays in browser storage on the device. IndexedDB is preferred; localStorage is used when IndexedDB is unavailable.
- Browser storage is unencrypted until passphrase encryption is enabled in **Settings → Privacy & Security**. Enable it before entering sensitive information.
- The vault uses AES-GCM-256 with a unique random IV per encrypted payload and PBKDF2-SHA-256 passphrase derivation. The passphrase and derived key are not stored. If the passphrase is lost, the app cannot unlock that vault.
- Keep encrypted backups somewhere separate from the device. A backup passphrase is required to restore the file and cannot be recovered by the app.
- Clearing user data removes the app's saved health records and vault settings from this browser. It does not clear other websites' browser data or uninstall the PWA.
- Local storage is not protected from a person or malicious software that already has access to an unlocked device or browser session.

## Offline and installation

The production build includes a Workbox service worker and web app manifest. Serve the built `dist/` directory over HTTPS for installation on a device; localhost is suitable for development. The service worker precaches the application shell and static assets, not user health records.

No hosting provider is configured in this checkout. Vercel, Netlify, and GitHub Pages can serve this Vite application, but the selected provider must support HTTPS and SPA route fallback. GitHub Pages deployments under a repository subpath additionally require a matching Vite `base` path. Confirm the hosting target before adding provider-specific deployment configuration.

## Tests

`npm test` runs the existing Node unit suites for pregnancy calculations, weekly check-ins, symptom trends, medicines, appointments, reports, storage reliability, and encryption. There is currently no browser E2E runner or E2E test file in this checkout.

## Languages

The interface supports English, Hindi, and Kannada. Translation completeness should be verified for every screen when changing user-facing text.
