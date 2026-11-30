# Yuwa Hair World - mobile app

Expo SDK 58 · React Native · Expo Router · TypeScript. Same pink system, logo, sticker and receipt as the website. Type is Plus Jakarta Sans (upright), with League Gothic for the wordmark.

Before changing any screen, read [DESIGN.md](DESIGN.md).

## Run it

The app books through the website, so start both (same computer):

```
cd ../Yuwa && npm run dev      # website and booking API on port 3000
cd ../Yuwa-app && npm start    # then scan the QR code with Expo Go (phone on the same Wi-Fi)
```

If the phone cannot load times, allow Node through the Windows firewall on private networks. `w` in the Expo terminal opens a browser preview.

## What's in it

| Tab | Does |
|---|---|
| Home | Greeting, search, booking banner, next visit, style filter, popular services, fresh looks |
| Looks | Search, style and service filters, saved looks, staggered grid; a look page with its options, "Book this style" and "More like this" |
| Book | Three numbered steps: style (then its options), month calendar and times, details and fee |
| Visits | Upcoming and past list; open one to pay, reschedule, cancel or tick off prep |
| Profile | Your details (prefill bookings), reminders switch, help, legal, clear phone data |

Also: launch splash, four-slide intro on first run (swipe or tap; replay from Profile), and a "How it works" screen.
Every screen uses `src/components/screen.tsx`: heading, content, floating next action. The tab bar is
`src/components/tab-bar.tsx`; search, chips and the look grid are in `src/components/browse.tsx`; shared motion is in
`src/components/motion.tsx` (transform and opacity, still when the phone asks for reduced motion).

Fees and terms come from the Yuwa CRM. Clients pay the booking fee or, if switched on, the full price. Payment opens the website's checkout in an
in-app browser: Stripe when the website has a key, a pretend page in local development.

Bookings, saved looks and contact details are stored on the phone only. A local reminder is set the day before (or two hours before for short notice).

## Content

Studio staff edit photos, words, services, prices and terms in the website's CRM (`/admin`). The app loads them from
`/api/content` when opened and keeps a copy for offline use (`src/lib/content.tsx`). Screens read it with `useContent()`.

`src/content/` is the **starting content built into the app**, copied from the website: after changing
`../Yuwa/content/`, run `npm run sync`. Never edit it here.

## Not built yet

- Returning from payment automatically: the customer closes the browser, then the app checks the booking.
- Managing bookings made on the website from the app (the emailed private link does that).
- Accounts or syncing bookings across phones. Push notifications from the studio.
- Store release: needs the live website address (`EXPO_PUBLIC_API_URL`, defaults to `site.url`), Apple and Google developer accounts, bundle identifiers, final icon sign-off and finalised legal pages.
- Opening hours are still placeholders (set them in the CRM) and photos are Unsplash references until Yuwa uploads their own.
