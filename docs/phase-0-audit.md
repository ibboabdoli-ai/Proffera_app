# Phase 0 audit — Proffera mobile app

## Company account update, 2026-12-03

The default app now opens the official company dashboard from **Konto → Öppna företagskonto**. Company operators use their existing Proffera business credentials. The app opens the website in a WebView limited to the configured Proffera host and leaves sign-in, session cookies, workspace selection, settings and sign-out with the website. A signed customer booking link still opens in the separate private customer view. The optional Preview continues to support its scoped booking WebView.

The public directory now supports the Swedish and English marketplace menu and footer. Its sign-in action opens the company account. The old hardcoded company identity and inactive notification switches have been replaced with entry points to the business dashboard and settings. Native push notifications remain unimplemented.

The mobile checks cover the account destination, directory links and customer portal boundaries. An integration test now exercises wrong-password rejection, successful sign-in, restoring the session cookie and sign-out against the website's Better Auth handler on disposable PostgreSQL. Device acceptance includes opening the embedded dashboard, signing in, viewing the correct workspace and returning to the app on both platforms.

## Mobile booking update, 2026-12-01

[Draft PR #22](https://github.com/ibboabdoli-ai/Proffera_app/pull/22) adds booking workflows to the Expo SDK 58 branch that contains the in-app company directory. The five native tabs remain in place. The original ten-screen inventory below describes the earlier prototype. The directory and the customer and company booking screens were added afterward.

| Flow | Current implementation |
| --- | --- |
| Customer bookings | `Konto` → `Mina bokningar` opens an existing signed link inside the app, including direct reschedule links from reminders. The app limits navigation to that link's customer scope. The website validates expiry and customer ownership and applies the booking policy. |
| Company bookings | With an explicit Proffera Preview origin, an in-app view opens the existing sign-in, booking dashboard, and calendar. Better Auth and workspace membership checks run on the website. |
| Search to booking | The in-app directory permits the website's booking and verification routes on the configured Preview. The default build opens the public company directory. |

The screens keep the customer link in component state and use WebViews in incognito mode with shared and third-party cookies disabled. The app has no native Better Auth session or token store. Verify company sign-in, cookie handling, sign-out, and session expiry on iOS and Android before relying on the embedded session in a release. Keep the Preview origin public and the website credentials on the server.

The [GitHub Actions run for `2a264ea`](https://github.com/ibboabdoli-ai/Proffera_app/actions/runs/46558646710) passed dependency installation, TypeScript, lint, eight app navigation tests, and 21 booking-engine tests against website commit `4a70797335ec8c9f44f5b448afb44f70d38c2f63`. The backend tests use disposable PostgreSQL and simulated delivery. The new isolation test uses simulated workspace membership and checks that a different company cannot confirm the booking, a different customer cannot see it, and the correct customer sees the confirmation. The existing suites cover verified booking, rescheduling and cancellation.

After aligning Expo to 58.1.0 and `expo-splash-screen` to 58.0.15, Expo Doctor passed 20/20 checks. TypeScript, lint, and all eight navigation tests passed locally. The local Expo server responded as running, and Metro exported bundles for both Android and iOS.

`npm audit` reports three moderate entries and zero high or critical entries for the SDK 58 lockfile. They trace one advisory through `minimatch`, `@expo/fingerprint`, and `expo`. The audit tool's suggested Expo downgrade crosses major SDK versions, so it was left for a separate dependency fix. [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)

The inspected Vercel Preview redirected anonymous dashboard requests to sign-in and rejected a synthetic customer link. Its Preview configuration includes real email delivery to a controlled recipient. The remaining acceptance test is sign-in, booking, confirmation, rescheduling, and cancellation from both device platforms using two synthetic customers and companies in a dedicated Preview with simulated notifications. The current PR is a draft.

## Earlier prototype audit, 2026-11-26

This snapshot describes `ibboabdoli-ai/Proffera_app` main `8d9edd7fbcecd9fa96ce33fc6d6057389759bba3` and the SDK 54 prototype work that followed.

## Repository and history

| Repository | Role observed |
| --- | --- |
| `ibboabdoli-ai/Proffera_app` | Proffera Expo/React Native TypeScript prototype; the mobile source of truth. |
| `ibboabdoli-ai/iboren-app` | Separate Iboren Expo app with its own booking work. Do not reuse its identity or booking integration for Proffera. |
| `ibboabdoli-ai/Proffera` | Production Next.js website and backend. Read-only for this mobile phase. |

PR #1 in `Proffera_app` was merged and included an Expo app, navigation, screens, and the original audit. The earlier claim that it contained only a status file is false for this repository. Subsequent merged PRs reached Expo SDK 54 and an iPhone Expo Go smoke test. The old audit's statements that the app repository did not exist and Better Auth was inactive are obsolete.

## Architecture and Phase 1 inventory

`App.tsx` mounts `SafeAreaProvider` and `AppNavigator`. React Navigation has five tabs (Hem, Tjänster, Priser, Info, Konto) with native stacks. The ten implemented screen files are Home, Services, ServiceDetail, Price, Booking, Confirmation, Contact, Info, MyAccount, and Settings. Shared `Screen`, `Card`, and `AppButton` components and `src/theme/colors.ts` style the prototype.

The documented routes are Home/Services → ServiceDetail → Booking, Prices → Booking, Info → Contact, and Account → Settings. The Booking submit action remains disabled. Before this follow-up, Confirmation was registered but had no reachable action; the separate demo-confirmation link makes that screen reachable without submitting data. This is a demonstration route, not a booking result.

The supplied historical context mentions 11 planned screens. PR #1 explicitly described ten screens; current source and documentation also identify ten. A named eleventh screen or approved specification was not found in these repositories. Do not create one from a guess.

## Data, authentication, and tenant boundaries

- The mobile `src/` contains no `fetch`, API client, Better Auth integration, session manager, token store, or workspace selector. Displayed data and form state are local prototype data. There are no mobile production API calls or write actions to test.
- The website uses Better Auth at `/api/auth/[...all]` and derives workspace access server-side from the session and membership. Its selected-workspace cookie is `proffera_workspace_id`. Those web cookie/session contracts are not yet a reviewed native-app authentication contract.
- Do not copy web session cookies into unreviewed native storage, accept a client-supplied workspace as authority, put secrets in `app.json`/Expo public variables, or connect booking/contact/payment actions before a scoped API and mobile auth design are approved. A future session implementation needs OS-backed secure storage, logout/revocation handling, and server-side workspace membership checks.

## Android, iOS, dependencies, and CI

- `app.json` names `se.proffera.app` for both platforms. Expo SDK 54 is configured. The recorded iPhone Expo Go test is from 2026-06-24; no current device or Android runtime result is recorded here. Store builds are not configured or verified.
- `npm audit --json` initially reported 34 findings, including critical advisories in `shell-quote` and `tar`. The SDK 54 compatibility updates reduced the count to 26. A subsequent lockfile update moved the only `shell-quote` copy, pulled in by `react-native → react-devtools-core`, from 1.8.4 to 1.12.0 within the existing dependency range. The follow-up audit no longer listed `shell-quote` and reported 25 findings, with 13 high, 12 moderate, and zero critical. The remaining findings still need review.
- The baseline `npx tsc --noEmit` passed. The initial `npm run lint` lacked an ESLint config, and Expo Doctor initially failed four of 18 checks. This follow-up added SDK-compatible `expo-font`, aligned Expo patch versions, and configured Expo ESLint. `npm run typecheck` and `npm run lint` pass; Expo Doctor passes 18/18 checks. Metro started offline and served HTTP 200 bundles for both Android and iOS. No emulator or physical device was available in this session; tap-through navigation smoke and native runtime behavior were not verified. The only checked-in workflow is a Graphify cache workflow; there is no mobile test/build CI gate. There is no unit-test script or suite.

## Branding and current-content drift

The checked-in theme uses a dark navy/blue palette, while `app.json` and `docs/phase-4-branding.md` specify green and a light neutral background. A deliberate visual decision and device review are needed before changing the full theme. The app's old Professional price of 699 SEK/month differs from the website's canonical 599 SEK/month in `src/lib/billing-plans.ts`; this follow-up corrects the displayed prototype price. Mobile copy remains a snapshot and must be checked before any public release.

## Phase status and next gate

Phase 0 source/security audit is updated. Phase 1 Expo TypeScript foundation and navigation prototype exist, with all ten documented screens reachable after the demo link. Live authentication, API integration, real workspace data, booking submission, payment, email, and SMS remain out of scope. Before a functional customer release, define and review the mobile auth/API contract, prove tenant isolation in an isolated environment, resolve reachable dependency advisories, establish lint/test/CI, and run fresh iOS and Android device checks. Do not use a store build or production endpoint as the first test of these boundaries.
