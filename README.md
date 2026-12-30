# GO.Land Website

Walk-in website prototype for **GO.Land** — *Where Golanis Get Together* (`איפה הגולנים נפגשים`), Katzrin, Golan Heights.

Built with plain HTML, CSS, and vanilla JavaScript (no build step) following the `walk-in-skill` Barbershop Walk-In layout pattern, with warm mountain-lodge styling, mobile-first design, bilingual English / Hebrew (`dir="rtl"`) mirroring, and clearly marked image/video placeholders.

## Quick Edits (No Design Changes Needed)
Edit [`data/site-config.js`](data/site-config.js) to update:
- Opening Summer 2028 banner
- Prices, packages, and calculator receipt tabs
- Weekly and seasonal opening hours
- Glatt kosher menu items and prices
- `settings.wixBookingsUrl` (live Wix Bookings link)
- `settings.accessibilityCoordinator` (`[ACCESSIBILITY COORDINATOR CONTACT]`)
- `copy.he` (replace scaffolded Hebrew copy while keeping `GO.Land` in Latin letters)
- `settings.walkVideoUrl` / `posterUrl` (switch from the placeholder walkthrough canvas to a real `assets/walk.mp4`)

## Media Placeholders
No images or videos were generated. See [`SHOT_LIST.md`](SHOT_LIST.md) for every placeholder label and the recommended walk-in shot list.

## Run Locally
```bash
python3 -m http.server 8000
```
Then open `http://localhost:8000/`.
