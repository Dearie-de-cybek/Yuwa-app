# Session state: Yuwa app (saved 2026-11-28)

## Intent
Expo SDK 58 app for Yuwa Hair World: browse looks, book, pay the fee, reschedule, cancel, prepare.

## Read first
`DESIGN.md` (feedback history, tokens, components, screens, rules), then `README.md` and `AGENTS.md`.

## Layout
- Screens `src/app/`; frame `src/components/screen.tsx`; tiles `bento.tsx`.
- `src/lib/`: `api.ts` (website API), `store.tsx` (on-phone data), `use-visit-sync.ts` (status and reminders).
- `src/content/` is copied from `../Yuwa/content/` by `npm run sync`. Never edit it here.

## Run
Website first (`npm run dev` in `../Yuwa`), then `npm start` here. Payments use the website's test page until Stripe keys exist.

## State
- Photo bento redesign is in the first commit. `DESIGN.md` and a README link were uncommitted when saved.
- Last checks (2026-11-25): type check, 20/20 expo-doctor, Android and iOS bundles.
- Not verified on a real phone: bento layouts, keyboard, back button, dashed lines, heading clipping, reminders, splash.

## Next
Phone check of the list above; Yuwa's own photos; store release (live API URL, developer accounts, bundle ids, final legal pages).
