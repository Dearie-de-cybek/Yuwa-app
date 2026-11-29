# Session state: Yuwa app (saved 2026-11-29)

## Intent
Expo SDK 58 app for Yuwa Hair World: browse looks, book, pay the fee, reschedule, cancel, prepare.

## Read first
`DESIGN.md` (feedback history, tokens, components, screens, rules), then `README.md` and `AGENTS.md`.

## Layout
- Screens `src/app/`; frame `src/components/screen.tsx`; tiles `bento.tsx`.
- `src/lib/`: `api.ts` (website API), `store.tsx` (on-phone data), `use-visit-sync.ts` (status and reminders).
- Content comes from the website CRM: `src/lib/content.tsx` (`useContent()`), cached on the phone.
- `src/content/` is the built-in starting content, copied by `npm run sync`. Never edit it here.

## Run
Website first (`npm run dev` in `../Yuwa`), then `npm start` here. Payments use the website's test page until Stripe keys exist.

## State
- 2026-11-29: app reads CRM content and offers full payment. Uncommitted.
- Checks that day: type check, Android and iOS bundles, web preview (home edit, lookbook, book, pay on test page, receipt).
- expo-doctor 19/20: newer SDK 58 patch releases exist (`npx expo install --check`); not upgraded.
- Not verified on a real phone: bento layouts, keyboard, back button, dashed lines, heading clipping, reminders, splash.

## Next
Phone check of the list above; Yuwa's own photos; store release (live API URL, developer accounts, bundle ids, final legal pages).
