# Proffera App

Mobile prototype for Proffera, a Swedish SaaS platform for service businesses.

Built with React Native, Expo, and TypeScript.

## Safety Notice

Company search and the public marketplace menu open in the app. **Konto → Öppna företagskonto** opens the official Proffera dashboard in an embedded app screen. Use an existing company account to sign in and the dashboard menu to manage bookings, settings or sign out. The website handles the session and workspace permissions. Actions taken in the live dashboard affect the real workspace.

The separate “Boka demo” form is a local demonstration. Use an isolated Preview with simulated delivery for tests that change bookings.

## Current Baseline

- The app uses Expo SDK 58.
- Company search was tested on an iPhone using Expo Go.
- Main branch is the stable branch.
- Booking submit remains disabled; the separate demo confirmation is reachable without sending data.
- Native authentication and payments are outside the preview scope.

### Booking workflow development

- **Konto → Mina bokningar** opens a customer's existing Proffera booking link inside the app. The web portal still verifies the link and applies the company's booking policy. The app does not save the link.
- Set `EXPO_PUBLIC_PROFFERA_PREVIEW_ORIGIN` to the HTTPS origin of a verified isolated Proffera Vercel Preview for testing. The company account, settings, directory and customer booking links then use that Preview. This also enables the **Företagets bokningar** preview WebView. Use a disposable workspace and synthetic bookings.
- The company Preview reuses web sign-in, bookings and calendar. Test the session on a device before relying on it after switching tabs or leaving the app.
- Directory links to a public company booking page and its verification page stay inside the app in Preview. The website decides which companies and services can accept a booking.
- Run the focused navigation rules tests with `node --test tests/customerBookingPortal.test.mjs` on Node 24.

## Project Paths

Proffera app:
D:\HTML\Proffera_App\Proffera_app

Do not confuse this project with:
D:\HTML\Iboren_app

## Install

Run:
git clone https://github.com/ibboabdoli-ai/Proffera_app.git
cd Proffera_app
npm install

Requirements:
- Node.js >= 20.9.0, Node 22 recommended
- npm >= 9
- Expo Go on iOS or Android

## Local Run

Preferred PowerShell flow on this machine:
$env:Path = "C:\Users\IAI\AppData\Local\nvm\v22.23.1;$env:Path"
node -v
npm.cmd -v
npx.cmd -v
npx.cmd expo start --lan --clear --port 8082

If port 8081 is busy, use 8082 or 8083.

Tunnel fallback:
npx.cmd expo start --tunnel --clear

Tunnel can fail because of ngrok or network issues. That is not automatically a code problem.

More details: docs/mobile-run-guide.md

## Installable internal previews

Run these commands from the app repository after signing in to the Expo account that owns the project:

```sh
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest device:create
npx eas-cli@latest build --platform ios --profile preview
```

The Android build produces an APK. The iOS build requires an Apple Developer team and a provisioning profile for the registered iPhones. Each successful build provides an Expo install link and runs independently of the local Expo Go server.

## Validation

Run:
npm.cmd ci
npx.cmd expo install --check
npm.cmd run typecheck
npm.cmd run lint
npx.cmd expo-doctor

Expected: 0 TypeScript errors.

Do not run npm audit fix or npm audit fix --force unless a separate dependency maintenance phase is approved.

## Manual Device Test

Latest recorded device test: docs/phase-7a-device-test.md

Quick checklist:
- App opens in Expo Go.
- Home screen loads.
- Bottom navigation works.
- Booking screen opens.
- Submit remains disabled.
- No crash observed.
- Text and layout fit the screen.

## Project Structure

Proffera_app/
|-- index.js
|-- App.tsx
|-- app.json
|-- README.md
|-- docs/
|   |-- mobile-run-guide.md
|   |-- phase-7a-device-test.md
|-- src/
|   |-- components/
|   |-- navigation/
|   |-- screens/
|   |-- theme/

## Navigation Map

Bottom tabs:
- Hem
- Tjänster
- Priser
- Info
- Konto

Main flows:
- Home -> Service detail -> Booking -> Confirmation
- Services -> Service detail -> Booking -> Confirmation
- Prices -> Booking -> Confirmation
- Info -> Contact
- Account -> Settings

## What Is Not Connected

| Feature | Status |
|---|---|
| Booking submit | Disabled |
| Auth / login | Not implemented |
| Company search | Public Proffera directory in the app |
| Real email | None |
| Payment | None |
| Push notifications | None |

## Related Repos

- Website: https://github.com/ibboabdoli-ai/Proffera -- do not modify from this app phase.
- App: https://github.com/ibboabdoli-ai/Proffera_app -- this repo.

## Branch and PR Rules

Use branch names like:
work/proffera-app-<description>

Always work on a feature branch.
Open a PR.
Never merge without approval.
