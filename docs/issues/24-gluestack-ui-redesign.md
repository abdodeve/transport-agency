# 24 — Gluestack UI redesign and product identity

Status: in progress · Area: mobile · Blocked by: none · Plan: none (UX redesign; no plan task)

## Goal
Give the app a clear product identity and redesign the whole mobile UX with **Gluestack UI**, replacing hand-rolled `View`/`Text`/`Pressable`/`TextInput` UI. Core behaviour and existing functionality are preserved. Design and implementation decisions are the implementer's to make; no approval round-trip per screen.

## Context (inspected)
- Purpose: parcel tracking between transport agencies. Clients create shipments (QR code), follow them and collect them. Pros scan at pickup, arrival and handover. UI is French only.
- Stack: Expo `~58` (Expo Router `~58`), React Native `0.88.1`, React `19.3`, `react-native-web`, `react-native-svg`, `react-native-safe-area-context`, TanStack Query. Light theme only today (`userInterfaceStyle: "light"`).
- Screens to restyle (~1300 lines): `app/(auth)/{login,register,phone}.tsx`, `src/auth/{AuthForm,AuthGate}.tsx`, `app/(client)/{index,new-shipment,shipments}.tsx`, `app/(client)/agency/[id].tsx`, `app/(client)/shipment/[id].tsx`, `app/(pro)/{index,scan}.tsx`, plus the `_layout.tsx` files.
- Tests: `mobile/__tests__/*.test.tsx` (RNTL) rely on French text and roles.

## Scope

### Setup (verify before installing)
- Verify the current stable Gluestack UI release and its setup guide at the start (checked while writing this issue: `gluestack-ui` CLI `5.0.3` latest, `@gluestack-ui/core` `5.0.15`, `@gluestack-ui/utils` `5.0.6`). Confirm compatibility with Expo 58 / RN 0.88 / React 19 and with `react-native-web`.
- Gluestack v5 components are styled through a Tailwind-style layer (NativeWind or the setup the official guide prescribes at that time). That layer and any peers (Tailwind, Reanimated, etc.) are **not named in the plan**: list the exact packages and versions and **get the user's approval before `npm install`** (AGENTS.md rule). If the stable setup is incompatible with Expo 58 / RN 0.88, stop and report options instead of downgrading silently.
- Wire the provider (`GluestackUIProvider`) in `app/_layout.tsx`, plus Babel/Metro/`global.css`/TypeScript config the guide requires. Jest must keep working (`jest-expo`); add the mocks/transform config needed.

### Product identity
- Name, short tagline (French), colour palette (primary, accent, neutrals, status colours), typography scale, spacing and radius tokens, defined once as Gluestack theme tokens (single source; no scattered hex values).
- Logo/wordmark and app icon/splash updated in `mobile/assets/` and `app.json` (`name`, colours, adaptive icon background) to match the palette.
- A consistent status-badge system for the six statuses (`created, picked_up, in_transit, available_at_agency, delivered, cancelled`): colour + French label from `fr.ts` + icon/text so colour is never the only signal.

### Redesign
- Replace UI primitives with Gluestack components (Box, VStack/HStack, Text, Heading, Button, Input, FormControl, Select/Actionsheet or Modal where relevant, Badge, Card, Spinner, Toast/Alert, Divider, etc.).
- Navigation: clear tab or stack structure per role (client: Accueil / Mes colis / Nouveau colis; pro: Scan / Liste), consistent headers, back behaviour, safe areas.
- Screens: auth (login, register, phone), client home (cities), agency details, new-shipment flow (keep the filterable dropdown behaviour from issues 22 and 23), shipments list, shipment detail with QR, pro list and scanner overlay.
- States for every screen: loading (skeleton/spinner), empty, error with retry, disabled, pressed, focus, success feedback.
- Responsive: usable on small phones and tablets (`supportsTablet: true`) and on web (`react-native-web`); max content width on wide screens; keyboard avoidance on forms.
- Accessibility: `accessibilityLabel`/role/state on all interactive elements, touch targets at least 44 px, WCAG AA text contrast, dynamic font scaling does not break layouts, QR codes keep a text alternative.
- Optional: dark theme. Include it only if it comes cheaply from the token setup; otherwise leave `userInterfaceStyle: "light"` and list it as follow-up.

### Rules to respect
- All visible text stays French in `mobile/src/i18n/fr.ts`; no i18n library. New strings (tagline, a11y labels, empty/error states) go there.
- No change to API calls, auth flow, routing paths, the scan/QR payloads or notification behaviour.
- Dependencies beyond those approved above are not added.

### Out of scope
- Backend changes (none).
- New features, new screens or flows, maps/geolocation, payments, admin UI, store builds, English or other locales.
- Changing business rules in `docs/superpowers/specs/...`.

## Suggested order (TDD per step)
1. Approved setup + provider + theme tokens; a smoke test that a Gluestack component renders under Jest.
2. Shared building blocks (screen container, status badge, form field, empty/error/loading states) with tests.
3. Auth screens, then client screens, then pro screens; update existing tests to the new markup without weakening assertions.
4. Identity assets, `app.json`, accessibility and responsive pass.

## Decisions and packages (approved by the user)
- Styling engine: **UniWind** (Tailwind v4, no PostCSS step). NativeWind v5 only has an RC.
- Installed by `npx gluestack-ui@latest init --uniwind` (CLI 5.0.3, which pins `@gluestack-ui/core 5.0.0-alpha.0`): `@gluestack-ui/core`, `@gluestack-ui/utils`, `@legendapp/motion`, `@expo/html-elements`, `react-aria`, `react-stately`, `tailwind-variants`, `uniwind`, `react-native-reanimated 4.7.1`, `react-native-worklets 0.13.0`; dev: `tailwindcss`, `babel-plugin-module-resolver`.
- Deviations from what the CLI wrote: `uniwind` bumped to `^1.13.2` (1.3.0 broke the web bundle: missing `InputAccessoryView`); `react-native-safe-area-context` and `react-native-svg` re-pinned to the Expo-expected versions (the CLI had loosened them); the CLI's `.npmrc` (`legacy-peer-deps`) removed because it stops npm installing the `@react-native/jest-preset` peer that jest-expo needs.
- Jest: `jest.config.js` extends jest-expo's transform allowlist with the Gluestack/react-aria/UniWind packages, maps `@/` and `*.css`; `jest.setup.js` defines `window.screen` (react-aria probes it).
- Identity: "Relais" ("Vos colis, d'agence en agence."), deep teal primary + amber accent, tokens in `mobile/global.css`, hex mirror in `mobile/src/ui/theme.ts`, generated icon/splash/favicon in `mobile/assets/`.
- Light theme only (dark tokens are defined in `global.css`, not enabled). Navigation stays a Stack per role (branded headers); tabs were not introduced, to keep existing routes and tests unchanged.
- Project path contains spaces; Metro/UniWind built fine anyway (web and Android exports succeeded).

## Acceptance criteria
- [x] Gluestack UI installed per the official guide at the verified stable version; packages and versions approved by the user and recorded in this issue. (CLI 5.0.3; see list above)
- [ ] App runs (`npx expo start`) on at least web and one native target with the provider and theme applied. *Missing: web was served from `expo export` and rendered in headless Edge; the Android bundle exports, but it was not run on a device/emulator.*
- [x] Theme tokens (colours, typography, spacing, radius) defined in one place; identity (name, tagline, logo, icon, splash) updated. (`global.css`, `app.json`, `assets/`; typography/spacing/radius use the Gluestack/Tailwind scale)
- [x] No remaining hand-rolled `Pressable`/`TextInput`/raw styled `View` UI in screens where a Gluestack component exists. (grep: only a type-only `TextInput` import in `AuthForm.tsx`; layout `View`s use `className`)
- [x] Status badges for all six statuses, with French labels and a non-colour cue. (`__tests__/ui-kit.test.tsx`, 6 cases)
- [x] Loading, empty and error states present on every data-driven screen. (`src/ui/StateViews.tsx` used by home, agency, shipments, shipment detail, new-shipment, pro home, scan)
- [ ] Accessibility: labels/roles on interactive elements, 44 px targets, contrast checked. *Missing: labels, roles and min heights are in place; contrast was not measured and nothing was tested with a screen reader.*
- [ ] Layouts verified on a small phone, a tablet width and web width. *Missing: only a 1100 px web screenshot (login) was inspected; other screens and widths were not looked at.*
- [x] All user-visible strings in `mobile/src/i18n/fr.ts`. (new: `appName`, `tagline`, `common`, `nav`, `shipments.statusLabel`, `shipments.qrAlt`; only decorative glyphs are inline)
- [x] Existing behaviour preserved: login/register/phone, city and agency dropdowns, shipment creation with QR, lists, pro scanning. (all 64 pre-existing tests pass unchanged)
- [x] `cd mobile && npx jest && npx tsc --noEmit` pass. (9 suites, 74 tests; tsc clean)
- [x] `graphify update .` run after code changes.
