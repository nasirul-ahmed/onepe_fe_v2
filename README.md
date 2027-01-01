# OnePe frontend

The OnePe wallet, payments and mobile-recharge app. Next.js 15 (App Router, static export) wrapped by Capacitor 8 for Android and iOS. The backend is in `../onepe_be`.

## Run it

Needs Node.js 22 or later (required by the Capacitor CLI), npm, and the backend running (see `../onepe_be/README.md`).

```bash
npm install
cp example.env .env.local   # then adjust; every variable is explained in the file
npm run dev                 # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Static export into `out/`. Stop the dev server first: both use `.next` |
| `npx tsc --noEmit` | Typecheck |
| `npx eslint src` | Lint |
| `npm test` | Unit and component tests (Vitest, Testing Library) |
| `npm run check:contrast` | Checks the theme's colour pairs against WCAG AA in light and dark. Run it after changing `src/theme/palette.ts` |
| `npx cap sync` | Copy `out/` into the `android/` and `ios/` projects (run after a build) |

`NEXT_PUBLIC_*` values are fixed at build time, so rebuild after changing them. `npm run start` doesn't work with a static export.

## Screens

| Route | What it does |
|---|---|
| `/login`, `/select-language` | Phone and OTP sign-in, with a 30-second wait between codes. Error texts are in `lib/otpErrors.ts`. Languages: "coming soon" page |
| `/home` | Wallet balance (and money on hold), services, live banners (the whole banner is tappable), the 5 latest transactions. Signed-out visitors see the services and a login button |
| `/home/wallet-topup` | Add money (₹1–₹50,000) and top-up history. After any checkout, `hooks/useWalletTopup.ts` asks the server for the result and keeps checking an undecided one for a few minutes. An open top-up is saved on the device and picked up on the next visit |
| `/transactions` | Wallet history grouped by day, with search (name, amount, reference) and status filters. The API can't search, so both cover only the transactions loaded so far; the screen says how many and offers to load older ones |
| `/services`, `/services/[slug]` | Services from the server, managed in the CMS. A hidden one says it isn't available. `/services/open?service=<slug>` opens services added after this build |
| `/services/<bill service>?step=…` | Company → customer details → `confirm` → status. The bill is kept in memory only, so a reload starts again |
| `/rewards` | Scratch cards with their prize and last day, and what the user won. A coupon's code arrives when the card is scratched |
| `/rewards/how-it-works` | The rules of rewards, with the server's current amounts and limits |
| `/invite` | Invite code, link, and where the reward for each friend stands. With `?code=…` it is the page a guest lands on |
| `/services/recharge?step=…` | `details` → `plans` → `confirm` → `recharge-status`. The 10th digit starts one operator lookup; if it fails, the user stays on `details` |
| `/search` | Finds services by name or keyword, using the search API and the server's service list |
| `/notifications` | Results of top-ups, recharges and bills. Opening the page marks them as read; the bell in the header has a dot while there are new ones |
| `/profile`, `/profile/manage-notifications` | Account details, theme, and notification preferences saved to the server |
| `/profile/devices` | Signed-in devices. Sign out one of them, or all of them, this one included |
| `/design-system` | Developer preview of the theme and components. Not in released builds |

## Where things are

| Path in `src/` | Contents |
|---|---|
| `app/` | Routes. Pages stay thin and render a view |
| `modules/recharge/` | Recharge flow: views, components, plan filtering |
| `modules/bills/` | One flow for every bill service |
| `modules/orders/` | What recharges and bills share: the payment guard, failure messages and the status page |
| `modules/rewards/` | Scratch cards and invites |
| `components/` | Shared UI |
| `hooks/` | React Query hooks, navigation, device hooks |
| `services/` | API calls, one file per backend area |
| `store/` | Zustand stores for UI and session state |
| `lib/auth/session.ts` | Where credentials live: access token in memory, refresh token in an httpOnly cookie (web) or Keychain/Keystore via `@aparajita/capacitor-secure-storage` (native). Restore on start, shared refresh, early refresh. See [docs/phase-a-sessions.md](../docs/phase-a-sessions.md) |
| `lib/` | Helpers: money, dates, API errors, receipts, services |
| `config/routes.ts` | Every navigable route |
| `../tests/` | Test setup and the fake network and router. The tests themselves sit next to the code they cover |
| `theme/` | MUI theme: palette, typography, shape, shadows, and one override file per component |
| `styles/` | Tailwind tokens (`globals.css`) and CSS modules |

## Theme

MUI v7 is the design system. The shared components use it. Tailwind is for layout and spacing. A few screens (login, search, splash) still have a CSS module; don't add new ones. All of them share the same colours:

`theme/palette.ts` → `--mui-palette-*` variables → `--color-*` tokens in `globals.css` → Tailwind classes and CSS modules

- Change colours only in `theme/palette.ts`. In MUI overrides and `sx`, read them from `theme.vars.palette`; `theme.palette` always holds the light values.
- Read and set the theme with `hooks/useTheme.ts`. New users follow their device; a choice is saved in `localStorage` under `theme`.
- CSS layers run `theme, base, mui, components, utilities`, and CSS modules sit above them all. So a Tailwind class or a module can adjust an MUI component. An unlayered global rule also overrides MUI, so avoid adding those to `globals.css`.
- Import components by path (`@mui/material/Button`). Icons come from Lucide.
- Extra variants: `soft` (Button, Chip), `tonal` (Paper, Card) and `amount` (Typography, for money).
- Name a developer-only page `page.dev.tsx`. To include those pages in a build, set `INCLUDE_DEV_PAGES=true`.

## Rules to know before changing code

**Money**
- Wallet, transaction and top-up amounts are **paise**: format them with `formatPaise` from `lib/money.ts`. Plan and service-order amounts are **rupees**: use `formatRupees`.
- After money moved, or may have moved, call `useRefreshWallet()`. A cached list could hide the payment and invite a second one.
- A payment without a clear answer blocks the next one until the user says they checked. It is saved in `store/recharge-attempt-store.ts` and `store/open-topup-store.ts`.
- A `failed` top-up can still become `success`: gateways allow a retry inside one order.
- A transaction's `amount` is always positive. Its `type` (`credit` or `debit`) gives the direction.
- Show only what the server confirms. A balance that failed to load is an error, never ₹0.00.
- Every recharge and top-up sends a `clientRequestId`, and the server answers a repeat with the first order. Get it from `requestIdFor()` in `store/recharge-attempt-store.ts` (recharges) and reuse it on every retry; a new id for the same payment could charge twice.
- A recharge sends the price the user saw. If it changed, the confirm step shows both prices and the user decides again.
- After an unclear recharge the same one can be tried again. A different one is blocked until the user says they've checked.

**Navigation**
- Use `useNavigation()`. It ignores paths that aren't in `config/routes.ts`, so add new routes there first.
- Bottom tabs need `isBottomTabRoute: true` and an entry in `components/Footer.tsx`.
- The header shows search, theme and notifications on the four tabs only. Other pages get a back button and the full width for their title, which comes from `RouteUtils.getRouteName`.
- Back follows the steps taken in the app; after a deep link or reload it goes to the route's `parentRoute`. Opening a tab clears the steps.
- Don't add entrance animations to pages. `PageTransition` already fades each one in, and the waits add up.
- Pages often opened from the tabs belong in `hooks/usePreloadPages.ts`, because `router.push` doesn't preload. Check speed on a build with `../tool`, not on the dev server.
- Pages listed in `dontShowNavsOn` in `config/config.json` have no header or bottom bar, so they need their own `h1`.

**UI**
- Every request needs loading, empty and error states: use `SkeletonList`, `EmptyState` and `ErrorState`.
- Use the shared `Button`, `TextField`, `Chip`, `Switch`, `Typography` and `SectionHeader` from `components/`. They wrap MUI.
- Lists that load more as you scroll end with `LoadMore`. A page with only one message (coming soon, nothing here) uses `MessagePage`.
- Ask before something that can't be undone with `openModal(MODAL_TYPES.CONFIRM_ACTION, …)`.
- Change pages with `useNavigation()` only. Redirects and finished steps need `navigate(to, { replace: true })`, or Back goes in circles. Opening a page that is already behind the current one goes back to it.
- Bottom sheets, dialogs and brief messages go through `store/app-store.ts`: `openSheet`, `openModal` and `showSnackbar`. `AppLayout` renders one of each. Closing the demo checkout sheet counts as a cancelled payment.
- Show payment errors inline, not in a snackbar that disappears.
- Services are added in the CMS, not here. A new *kind* of screen needs its name in `lib/appServices.ts` and its component in `app/services/factory.tsx`; a new icon goes in `components/ServiceIcon.tsx` and in the CMS list (`onepe_admin/src/lib/services.ts`).
- Turn an incoming link into a page with `toAppPath` (`lib/links.ts`) only. It keeps links inside the app, and a link must never start a payment.
- No placeholder data and no buttons without an action.
- Use the colour tokens, never fixed values. For transparency use `color-mix()`; `rgb(var(--color-x))` is invalid CSS.
- Touch targets are at least 44 px. Icon-only buttons need an `aria-label`.
- Text must stay readable at 200% size: let rows wrap, never fix a text container's height, and give icon circles a size in px.
- `AppLayout` provides the page's only `<main>`. Pages use `ContentLayout` or a `div`.
- The header and bottom bar take their own space. A page fills the area between them (`h-full overflow-y-auto`) and needs no padding to clear them.

**Tests**
- `mockApi` in `tests/api.ts` fakes only the network, so hooks, stores and error handling are the real ones.
- Cover every state of a screen that shows or moves money: loading, failed, unknown and double tap.

## Devices

The app supports phones and tablets in portrait and landscape. On screens wider than 800 px it is a centred column (`--app-max-width`).

Check UI changes in light and dark at 320×568, 360×800, 390×844, 430×932, 768×1024, 820×1180, 1024×1366, 844×390 and 1180×820. Nothing may be clipped or scroll sideways.

Planned work: [`../docs/frontend-todos.md`](../docs/frontend-todos.md).
