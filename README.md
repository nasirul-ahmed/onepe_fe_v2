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
| `npx cap sync` | Copy `out/` into the `android/` and `ios/` projects (run after a build) |

`NEXT_PUBLIC_*` values are fixed at build time, so rebuild after changing them. `npm run start` doesn't work with a static export. There is no automated frontend test suite yet.

## Screens

| Route | What it does |
|---|---|
| `/login`, `/select-language` | Phone and OTP sign-in. Languages: "coming soon" page |
| `/home` | Banners, wallet balance, services, recent transactions |
| `/home/wallet-topup` | Add money (₹1–₹50,000) and top-up history |
| `/transactions` | Wallet history with search and status filters. Both apply to the transactions loaded so far |
| `/services`, `/services/[slug]` | Service list. Only mobile recharge is built; the others show "coming soon" |
| `/services/recharge?step=…` | `details` → `plans` → `confirm` → `recharge-status` |
| `/search` | Finds services by name or keyword, using the search API and `config/config.json` |
| `/notifications` | Empty until the backend has a notifications endpoint (M11.3) |
| `/profile`, `/profile/manage-notifications` | Account details, theme, and notification preferences saved to the server |

## Where things are

| Path in `src/` | Contents |
|---|---|
| `app/` | Routes. Pages stay thin and render a view |
| `modules/recharge/` | Recharge flow: views, components, plan filtering |
| `components/` | Shared UI |
| `hooks/` | React Query hooks, navigation, device hooks |
| `services/` | API calls, one file per backend area |
| `store/` | Zustand stores for UI and session state |
| `lib/` | Helpers: money, API errors, receipts, service search |
| `config/routes.ts` | Every navigable route |
| `styles/` | Theme tokens (`globals.css`) and CSS modules |

## Rules to know before changing code

**Money**
- Wallet, transaction and top-up amounts are **paise**: format them with `formatPaise` from `lib/money.ts`. Plan and service-order amounts are **rupees**.
- A transaction's `amount` is always positive. Its `type` (`credit` or `debit`) gives the direction.
- Show only what the server confirms. A balance that failed to load is an error, never ₹0.00.
- If a recharge request ends without a clear answer (timeout, 5xx), don't offer a retry: the first one may have gone through. `store/recharge-attempt-store.ts` blocks a new recharge until the user says they've checked. The backend doesn't yet have an idempotency key for this (M11.2).

**Navigation**
- Use `useNavigation()`. It ignores paths that aren't in `config/routes.ts`, so add new routes there first.
- Bottom tabs need `isBottomTabRoute: true` and an entry in `components/Footer.tsx`.

**UI**
- Every request needs loading, empty and error states. `SkeletonList` and `ErrorState` are ready to use.
- No placeholder data and no buttons without an action.
- Colours come from the tokens in `globals.css`. They are hex values, so use `color-mix()` for transparency; `rgb(var(--color-x))` is invalid CSS.
- Touch targets are at least 44 px. Icon-only buttons need an `aria-label`.
- The header and bottom bar take their own space. A page fills the area between them (`h-full overflow-y-auto`) and needs no padding to clear them.

## Devices

The app supports phones and tablets in portrait and landscape. On screens wider than 800 px it is a centred column (`--app-max-width`).

Check UI changes in light and dark at 320×568, 360×800, 390×844, 430×932, 768×1024, 820×1180, 1024×1366, 844×390 and 1180×820. Nothing may be clipped or scroll sideways.

Planned work: [`../docs/frontend-todos.md`](../docs/frontend-todos.md).
