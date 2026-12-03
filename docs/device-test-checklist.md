# Device Test Checklist -- Proffera App

Use this checklist when testing on a real phone with Expo Go or a simulator.

## Booking acceptance on iPhone and Android

Run the booking scenarios on the `codex/mobile-booking-workflows` branch against a dedicated Proffera Preview configured for a disposable database and simulated email and SMS. Use two synthetic companies, an owner for each, and two synthetic customers. Set `EXPO_PUBLIC_PROFFERA_PREVIEW_ORIGIN` to that deployment's HTTPS origin before starting Expo. Use the verification code and signed link produced by the simulated delivery system.

1. From **Hem**, open **Hitta företag** and select a service that the first synthetic company accepts. On the directory, focus the service and address fields and check that typing leaves the viewport at its original scale.
2. Open that company's available time inside the app. Submit and verify a synthetic reservation. Check that the confirmation screen and **Konto → Mina bokningar** show the same appointment and initial status.
3. Open **Konto → Företagets bokningar** without a session and check that sign-in is required. Sign in as the first company owner. Find the appointment in bookings and the calendar, then confirm it.
4. Reopen the original customer's link and verify that it shows the confirmed time. Check that the other customer's link and the other company's dashboard show only their own bookings. Try a signed link after expiry and check that the portal rejects it.
5. Use the direct reschedule link from a simulated reminder. Check that the revised time appears in the company calendar and the customer's booking, then cancel according to the test company's policy. Verify the final status from both views.
6. Sign out from the company view and verify that protected routes require sign-in. Repeat with an expired company session. Record the OS version, build commit, and result for each platform without retaining customer links or credentials.

The disposable PostgreSQL checks in GitHub Actions exercise the booking engine and data isolation. Record device acceptance separately.

## Prototype navigation checks

---

## Setup

```bash
git clone https://github.com/ibboabdoli-ai/Proffera_app.git
cd Proffera_app
npm install
npx expo start
```

Scan the QR code with Expo Go (iOS or Android).

Note (sandbox/CI only): `npx expo start` will print a SyntaxError about `api.expo.dev`
being blocked. This is Expo CLI hitting a network restriction in CI.
Metro still starts. On a real dev machine with internet access, this error does not appear.

---

## Tab Navigation

Confirm each tab opens:

| Tab       | Expected screen                          | Pass |
|-----------|------------------------------------------|------|
| Hem       | HomeScreen with module list              | [ ]  |
| Tjänster  | ServicesScreen with 6 services           | [ ]  |
| Priser    | PriceScreen with 3 plans                 | [ ]  |
| Info      | InfoScreen with FAQ and Villkor          | [ ]  |
| Konto     | MyAccountScreen with placeholder profile | [ ]  |

---

## Navigation Flows

Confirm each flow is reachable:

| Flow                              | Steps                                   | Pass |
|-----------------------------------|-----------------------------------------|------|
| Home -> Service detail            | Tap module row in Hem tab               | [ ]  |
| Home -> Booking                   | Tap "Boka demo" on HomeScreen           | [ ]  |
| Services -> Service detail        | Tap any service card in Tjänster        | [ ]  |
| Services -> Service detail -> Booking | Tap "Boka demo" on detail screen   | [ ]  |
| Prices -> Booking                 | Tap "Kontakta oss" on any plan          | [ ]  |
| Booking -> Demo confirmation       | Tap "Visa demobekräftelse"; no request is sent | [ ] |
| Info -> Contact                   | Tap "Kontakta oss" on InfoScreen        | [ ]  |
| Konto -> Settings                 | Tap "Inställningar" on MyAccountScreen  | [ ]  |
| Back navigation                   | Hardware back / swipe back on all screens | [ ] |

---

## Safety Checks

All of these must pass:

| Check                   | Expected                                          | Pass |
|-------------------------|---------------------------------------------------|------|
| BookingScreen submit    | Shows [Submit kopplas i nästa fas] -- not tappable | [ ] |
| No API call fired       | No network request on any button tap              | [ ]  |
| No booking created      | Nothing sent to server                            | [ ]  |
| Logout button           | Shows [Logga ut -- kopplas i nästa fas] -- disabled | [ ] |
| Settings toggles        | All switches disabled and non-interactive         | [ ]  |

---

## Layout Checks

Confirm on small screen (iPhone SE or Android compact):

| Check                                          | Pass |
|------------------------------------------------|------|
| HomeScreen hero card not cut off               | [ ]  |
| Module rows fit without overflow               | [ ]  |
| ServicesScreen description text readable       | [ ]  |
| PriceScreen plan cards fully visible           | [ ]  |
| BookingScreen form fields scroll properly      | [ ]  |
| MyAccountScreen avatar row fits                | [ ]  |
| Tab bar labels visible and not clipped         | [ ]  |

---

## TypeScript

```bash
npx tsc --noEmit
```

Expected: 0 errors.

---

## Prototype demo forms

| Feature           | Status          |
|-------------------|-----------------|
| Demo booking submit | Disabled      |
| Demo confirmation | Display only    |
| Contact form      | Local demo state |

---
