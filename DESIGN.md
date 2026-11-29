# Yuwa app: design context

Read this before changing any screen. Saved 2026-11-28; the code is the final word if they disagree.

## The brief, in the order it was given

1. Website and app are **pink**, with better fonts, storytelling and more galleries.
2. App follows the website's design convention and takes cues from **Rendezvous** (barber app).
3. First app version felt like the website: lots of scrolling and photos, **no header, no directions**, users would be confused. Asked for splash screens and a profile.
4. Second version (headers, text lists, rows) was judged **worse than the first**: wanted "more cards, more photos, bento grid design style", studying **Pinterest** and other app designs.

**The rule that satisfies both 3 and 4:** photo-rich bento and pin grids, inside a fixed frame that always says where you are and what to do next. Never trade photos for plain text lists. Never show a photo wall with no instruction.

## References

| Source | What was taken |
|---|---|
| myrendezvous.ca | Huge serif statement on flat colour; the app's job is book, reschedule, remind |
| drinksanzo.com | Confident pink colour blocking with berry and blush |
| shopfunner.com/collections/treat | Pill controls, rounded colour-coded cards |
| Pinterest (public beauty page; search needs login) | Staggered grid, pill search, round categories, board covers (1 large + 2 small), "more like this" |
| Dribbble salon app shots | Greeting + search, big photo tiles, pink service cards |

## Tokens (`src/theme.ts`, converted from the website's OKLCH)

| Name | Hex | Use |
|---|---|---|
| rose | `#cd1061` | Primary: header, main buttons |
| berry | `#6f0d3d` | Deep accent |
| pink | `#fc90bc` | Support on dark grounds |
| dusty | `#fbb7d0` | Photo placeholder, inactive dots |
| blush | `#ffdce9` | Soft cards, chips, search, borders |
| butter | `#ffe283` | The one non-pink pop: badges, tips, fee boxes |
| ink | `#30101e` | Text, dark tiles, photo scrim |
| muted | `#6d4e59` | Secondary text |
| porcelain / white | `#fff7f9` / `#fffcfd` | Page and cards. No pure black or white |

Type: **Fraunces** (`Display`, `Italic` for the accent words), **League Gothic** (`Poster`, shouted headings), **Figtree** (`Body`, `Label` in tracked caps).

Shape: tiles 24 radius, cards 22, large cards 28, buttons and chips fully round. Grid gap 10 (`GAP`). Touch targets 44 minimum.

## Building blocks

| File | Gives |
|---|---|
| `components/screen.tsx` | The frame: rose header (mark or back, title, one-line guidance, profile button), pinned strip, scroll, pinned action |
| `components/bento.tsx` | `PhotoTile` (scrim, badge, title, hint), `ColourTile`, `Board`, `Masonry`, `SearchBar`, `Cols`/`Col` |
| `components/blocks.tsx` | `Section`, `Row`, `Tip`, `Steps`, `Numbered`, `StatusPill`, `Field` |
| `components/ui.tsx` | Type, `Button`, `Chip`, `Photo`, `Press`, `DashLine` |
| `components/receipt.tsx`, `sticker.tsx`, `logo.tsx`, `splash.tsx` | Till-slip receipt, animated braid/lipstick sticker, Y-braid logo, launch screen |

## Screens

- **Launch:** logo on rose, name rises in, fades. **Intro:** 3 slides, skippable, optional name; replay from Profile.
- **Home:** search, then a bento board. Top tile is the next step (next visit, or "Book your next look"). Then service photos, consult and visits colour tiles, saved board, how-it-works tile, fresh looks grid, story tiles.
- **Looks:** search, round photo categories, staggered grid with hearts. **A look:** large photo, service and price, pinned "Book this style", "More like this".
- **Book:** progress bar Service → Time → Confirm. Service = photo tiles, tap for that group's options. Pinned button is always the next action.
- **Visits:** Upcoming/Past, photo cards with date; photo tiles when empty. **A visit:** what happens next first, then actions, prep list, receipt.
- **Profile:** board cover, avatar, two colour tiles, details form, settings, help, legal, clear data.

Tabs: Home, Looks, Book, Visits, Profile.

## Rules

- Every tile or card says what tapping it does (title + hint with `→`, or a badge).
- One main action per screen, pinned at the bottom where there is one.
- Words on photos always sit on the scrim.
- Motion is short and purposeful (press shrink 120ms, splash); loops stop for reduced motion.
- Money is stated plainly: $30 booking fee, 48-hour refund rule, "refunded" or "kept" before the user confirms.
- Honest content: photos are Unsplash references and say so. No invented testimonials, address, founder story or store badges.
- Dashed lines use `DashLine` (Android cannot dash one border edge). Line heights are taller on phones to avoid clipped glyphs.

## Still open

- Bento redesign and Android fixes not yet checked on a real phone.
- Yuwa's own photography is the biggest visual upgrade available.
- The logo is a proposal; confirm Yuwa has no existing one. It is on the app and receipts, not the website nav.
- No accounts: the profile lives on the phone.
