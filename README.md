# LuxeDine — Web + Android starter

A responsive restaurant QR-ordering prototype packaged as a web app and a Capacitor Android app.

## What works in this starter
- Responsive customer menu with categories and sample dishes
- QR/table number support via URL, e.g. `?table=7`
- Cart and order placement
- Cash or UPI payment preference capture (no live charge)
- Staff dashboard with demo PIN `1234`
- Order status updates and menu item visibility toggles
- Local browser storage for demo orders/menu settings
- PWA manifest and basic service worker
- Capacitor Android wrapper configuration

## Important demo limitations
This is a front-end prototype. Orders are stored only in the browser/device that created them. It does **not** yet sync between customer phones and the restaurant dashboard. The demo staff PIN is not secure. Do not use it for real restaurant operations or store real customer/payment data yet. Production requires a backend database/API, real authentication and authorization, server-side order validation, HTTPS, and a payment gateway integration for live UPI payments.

## Run the web app (Windows PowerShell)
1. Install Node.js LTS and Android Studio (only needed for APK).
2. Extract this ZIP.
3. Open PowerShell in the extracted `LuxeDine` folder.
4. Run:

```powershell
npm install
npm run dev
```

5. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Build Android project / APK
From the same folder:

```powershell
npm install
npm run android:add
npm run android:sync
npm run android:open
```

Android Studio opens the generated `android` project. Wait for Gradle sync, then choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

APK output is normally:
`android\app\build\outputs\apk\debug\app-debug.apk`

If `android:add` says the platform already exists, skip it and run `npm run android:sync`.

## QR table links
When hosted, print one QR code per table pointing to:
- `https://YOUR-DOMAIN/?table=1`
- `https://YOUR-DOMAIN/?table=2`
- `https://YOUR-DOMAIN/?table=3`

The QR link sets the visible table number. For production, table identity must be validated by the server and must not rely only on a URL parameter.

## Deploy web app
Run `npm run build`; upload the generated `dist` folder to a static host. For a live restaurant, connect it to the production backend before accepting orders.
