# onepe_fe_v2 — frontend

Next.js 15 static export inside Capacitor 8 (Android, iOS), React 19, MUI 7, Tailwind 4, React Query, Zustand. Port 3000. npm.
General rules are in `../CLAUDE.md`. Screens, theme and UI rules are in `README.md`; read it before changing UI.

## Commands

| Task | Command |
|---|---|
| Run | `npm run dev` |
| Typecheck | `npx tsc --noEmit` |
| Lint | `npx eslint src` (0 warnings) |
| Test | `npm test` |
| Colour contrast | `npm run check:contrast`, after palette changes |
| Build | `npm run build` into `out/`; stop the dev server first |
| Update native apps | `npx cap sync`, after a build |
| Page-change speed | in `../tool`: `npm run nav -- --dir ../onepe_fe_v2/out` |

## Where things are

- `src/app/`: routes, kept thin
- `src/modules/`: `recharge`, `bills`, `orders` (shared by both), `rewards`
- `src/components/`: shared UI; reuse it before adding more
- `src/hooks/`, `src/services/`: React Query hooks and API calls
- `src/store/`: Zustand stores
- `src/lib/`: money, dates, API errors, services, links, receipts
- `tests/`: test setup and fake network; tests sit next to the code
- `src/theme/`: MUI theme; colours come only from `palette.ts`
- `src/config/routes.ts`: every route

## Must know

- **Static export:** no server code, API routes or middleware.
- **Units:** wallet, transactions, top-ups and rewards are paise (`formatPaise`). Plans, bills and orders are rupees.
- **Services:** the server decides what is shown (`useAppServices`). Never hard-code the list.
- **Payments:** show only what the server confirms. If a recharge result is unclear, don't offer a retry.
- **Navigation:** use `useNavigation()`, and add new routes to `config/routes.ts` first.
- **Speed:** no entrance animations on pages. Add often-opened pages to `usePreloadPages`. Judge speed on a build, not the dev server.
- **Overlays and messages:** `openSheet`, `openModal`, `showSnackbar` from `store/app-store.ts`.
- **Every request:** loading, empty and error states. No placeholder data or dead buttons.
- **Every UI change:** check the sizes listed in `README.md`, in light and dark.

## Tools and docs

- Rules: `../.claude/rules/frontend-conventions.md`
- Skills: `/verify`, `/feature-delivery`
- Plan and status: `../docs/frontend-todos.md`
- Timing tool: `../tool/README.md`
- Component preview: `/design-system` on the dev server
