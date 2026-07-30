# Nexuspro Ionic App Context

Use this as compact handoff context for a new chat.

## Project

- Path: `D:\Ionic_Mobile_Application`
- App: Ionic Angular healthcare mobile app, currently Android-focused.
- Stack: Angular 20, Ionic Angular 8, Capacitor 8.
- Android project exists in `android/`; no `ios/` folder currently.
- Design: Inter font, Navy / Teal / White, mobile-only UI.
- Code style: preserve existing behavior, keep pages reusable/content-only, follow SOLID/DRY/KISS/Clean Architecture.

## Commands

```bash
npm run build
npx cap sync android
```

Android native compile:

```powershell
cd D:\Ionic_Mobile_Application\android
$env:JAVA_HOME='C:\Program Files\Android\Android Studio\jbr'
.\gradlew.bat :app:assembleDebug
```

## API And Shared HTTP

- Base URL: `https://application.nexuspro.pk/api/v1`
- Env file: `src/environments/environment.ts`
- Shared HTTP: `src/app/shared/services/global-http.service.ts`
- `GlobalHttpService` uses Angular `HttpClient`, adds Bearer token, shows loader, handles toast errors.
- Keep login and normal APIs on `GlobalHttpService`.
- Use `CapacitorHttp` only for native PDF download.
- Loader: `src/app/shared/services/loader.service.ts`, Ionic dots spinner, request-count aware.

## Routes

Routes file: `src/app/app.routes.ts`

Auth routes outside layout:

- `/login`
- `/login/verify-auth`

Authenticated routes inside `AppLayoutComponent`:

- `/home`
- `/profile`
- `/test-rate-calculator`
- `/test-menu`
- `/my-reports`
- `/my-reports/details`
- `/my-reports/report-viewer`
- `/patient-profiles`
- `/addresses`
- `/customer-support`
- `/terms-services`

Root redirects to `/login`; wildcard redirects to `/login`.

Route data:

- `data.title` controls header title.
- `data.headerAction` controls header icon.
- `/home` uses `headerAction: 'menu'`.
- Other authenticated pages mostly use `headerAction: 'back'`.

## Layout

Layout folder: `src/app/layouts/app-layout/`

`AppLayoutComponent` owns:

- fixed top header
- central `router-outlet`
- fixed bottom tabs
- Ionic side menu
- route title/action reading
- custom authenticated back navigation

Header:

- `src/app/layouts/app-layout/components/app-header/`
- Shows hamburger for `menu`, back arrow for `back`.

Bottom tabs:

- `src/app/layouts/app-layout/components/bottom-tabs/`
- Current tabs: Home `/home`, Profile `/profile`.

Back behavior:

- `/my-reports` and `/my-reports/details` go to `/home`.
- Otherwise uses previous authenticated URL, fallback `/home`.

## Auth

Login service: `src/app/pages/login/login.service.ts`

Endpoints:

- `POST /auth/patientlogin`
- `POST /auth/verifyAuthCode`

Static `ApplicationID`: `4`

Behavior:

- Login saves patient login response.
- OTP verify saves verify response.
- Patient profiles come from verify response data.
- Selected profile is stored in `LoginService`.
- OTP success navigates to `/home`.

## Pages

Home:

- `src/app/pages/home/`
- Content-only inside layout.
- Has dummy carousel and feature cards.
- Cards route to Test Rate Calculator, Test Menu, My Reports, Patient Profiles.

Placeholder:

- `src/app/pages/placeholder/`
- Generic content-only page reading route title/description.

Profile:

- `src/app/pages/profile/`
- Used for `/profile`, currently also reused for `/my-reports` and `/patient-profiles`.

## My Reports

Service: `src/app/pages/my-reports/my-reports.service.ts`

List page:

- `src/app/pages/my-reports/reports-placeholder/`

Viewer page:

- `src/app/pages/my-reports/report-viewer/`

Endpoint:

- `POST /patient/patientcases`

Important report behavior:

- Reports page requires selected patient profile from `LoginService`.
- If missing profile, navigates to `/my-reports`.
- Default date range is last 2 years.
- Search by case number/test name.
- Date filtering and expandable cases exist.
- `SessionID` is currently hardcoded as `13533` in `MyReportsService`; intended `profile.sessionID` is commented.
- Report URL priority: `case.url`, then first non-empty `caseDetails[].url`.

`View Report`:

- Navigates to `/my-reports/report-viewer`.
- Passes query params: `caseNumber`, `url`.

`Download Report`:

- Existing anchor-based download/open behavior is preserved on reports list.

## In-App PDF Viewer

Do not use:

- iframe
- PDF.js
- proxy config
- external PDF viewer apps
- `@capacitor/file-viewer`

Current native Android viewer:

- Angular page: `src/app/pages/my-reports/report-viewer/report-viewer.page.ts`
- Plugin: `android/app/src/main/java/com/example/todomobile/NativePdfViewerPlugin.java`
- Activity: `android/app/src/main/java/com/example/todomobile/PdfViewerActivity.java`
- Registered in:
  - `android/app/src/main/java/com/example/todomobile/MainActivity.java`
  - `android/app/src/main/AndroidManifest.xml`

Flow:

1. Angular reads `url` and `caseNumber`.
2. Validates URL is `http` or `https`.
3. Downloads full PDF using `CapacitorHttp.get` with `responseType: 'arraybuffer'` and 60s timeouts.
4. Saves PDF to `Directory.Cache` with `Filesystem.writeFile`.
5. Calls `NativePdfViewer.open({ path, title })`.
6. Android opens in-app `PdfViewerActivity`.
7. Angular deletes cached PDF with `Filesystem.deleteFile` on `ngOnDestroy`.
8. Android recycles rendered bitmaps in `PdfViewerActivity.onDestroy`.

Android viewer details:

- Uses Android `PdfRenderer`.
- Renders pages vertically as bitmaps.
- Has native header with back arrow, title, zoom out, zoom in.
- Header applies system window insets and aligned 44dp controls.
- Zoom range: `1.0` to `2.5`, step `0.25`.

iOS note:

- No iOS project exists yet.
- If added later, implement same plugin name `NativePdfViewer` using iOS `PDFKit` / `PDFView`.

## Styling

- Global styles: `src/global.scss`
- Theme tokens: `src/theme/variables.scss`
- Inter is global.
- Text utilities exist: `.text-xs`, `.text-sm`, `.text-md`, `.text-lg`, `.text-xl`, `.font-regular`, `.font-medium`, `.font-semibold`, `.font-bold`.
- Authenticated child pages should not duplicate header/footer.

## Dependencies

Used:

- Angular, Ionic Angular, Capacitor core/android/app/filesystem/haptics/keyboard/preferences/status-bar, Ionicons, RxJS.

Not used:

- `pdfjs-dist`
- `@capacitor/file-viewer`

## Rules For Future Work

- Preserve login/OTP flow.
- Preserve report download behavior unless explicitly changed.
- Keep normal APIs on `GlobalHttpService`.
- Keep native Android PDF viewer in-app.
- Keep cached PDF cleanup for privacy.
- Keep header behavior route-data driven.
- Avoid broad refactors unless needed.


## COMMANDS for Project 

npm run build                                               
npx cap sync android

ionic serve --host 127.0.0.1 --port 8100

## Run in andriod folder to create APK
$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"
$env:Path="$env:JAVA_HOME\bin;$env:Path"
.\gradlew.bat assembleDebug


## launch emulator
$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"    
$env:ANDROID_HOME="$env:LOCALAPPDATA\Android\Sdk"
$env:Path="$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\emulator;$env:Path"


ionic capacitor run android -l --external
