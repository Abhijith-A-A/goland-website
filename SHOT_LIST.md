# GO.Land Media Replacement & Shot List

Every image and the walk-in hero video are currently **clearly marked placeholders** matching the warm Golan mountain-lodge mood. No images or videos were generated.

## 1. Walk-In Hero Film (for `assets/walk.mp4` + `assets/poster.webp`)
Once you have real venue footage or AI-generated clips, set `walkVideoUrl: "assets/walk.mp4"` and `posterUrl: "assets/poster.webp"` in `data/site-config.js`. The scroll engine will automatically switch from the placeholder canvas walkthrough to the frame-by-frame WebCodecs MP4 scrubber.

1. **Still 01 (`poster.webp`)** — Exterior of GO.Land at Delek Mall, Katzrin at golden hour: warm timber beams, dark basalt stone, glowing double doors, Golan hills and oak trees in the dusk light.
2. **Still 02** — Threshold looking inside through the open timber doors: golden Edison pendant lights, stone pillars, welcoming lodge counter.
3. **Still 03** — Mid-hall view down the 10 warm wooden bowling lanes, with framed circular portals subtly hinting at VR Arena (blue accent) and Laser Tag (purple accent).
4. **Still 04** — Heart of the lodge gathering space: glowing timber lanes, busy wooden dining table of Glatt kosher food, friends and families laughing.
5. **Clip (`walk.mp4`)** — One continuous, steady forward camera move (4–8 seconds, 1920×1080, 25–30 fps, H.264, no audio, no cuts) walking from Still 01 through Still 02 and Still 03, ending on Still 04.

## 2. Page Photo Placeholders
Replace each labeled frame with a real candid photo in the same warm, golden-hour Golan lodge style:

| Placeholder Label | Where It Appears | What Belongs There |
|---|---|---|
| `[PLACEHOLDER: hero-lodge-gathering.jpg]` | Home Intro | Golden hour outside or warm interior with timber beams & families |
| `[PLACEHOLDER: photo-bowling.jpg]` | Home Pillar 1 | Warm lit bowling lanes with friends/families laughing |
| `[PLACEHOLDER: photo-vr.jpg]` | Home Pillar 2 | VR Arena gameplay moment with framed blue accent glow |
| `[PLACEHOLDER: photo-lasertag.jpg]` | Home Pillar 3 | Laser Tag action framed inside warm lodge tone (purple accent) |
| `[PLACEHOLDER: photo-food.jpg]` | Home Pillar 4 | Busy wooden table with kosher burgers, fries & drinks |
| `[PLACEHOLDER: bowling-lanes.jpg]` | Bowling Page | 10 modern lanes with warm seating and lane-side food |
| `[PLACEHOLDER: vr-portal.jpg]` | VR Arena Page | Shared virtual gameplay highlight (do not depict physical room layout) |
| `[PLACEHOLDER: lasertag-arena.jpg]` | Laser Tag Page | Two-level laser tag arena cover with vests & phasers |
| `[PLACEHOLDER: party-room.jpg]` | Parties Page | Reserved party area during a birthday or bar/bat mitzvah |
| `[PLACEHOLDER: corporate-event.jpg]` | Groups & Events Page | Coworkers or local Golan group playing together |
| `[PLACEHOLDER: kosher-kitchen.jpg]` | Food & Bar Page | Glatt kosher meat kitchen burgers, shnitzelonim & bar |
| `[PLACEHOLDER: golan-evening-lodge.jpg]` | Prices & Hours Page | Golan Hills at sunset / exterior welcome sign |
| `[PLACEHOLDER: soldiers-offduty.jpg]` | Soldiers & IDF Page | Off-duty young soldiers enjoying bowling/food together |
| `[PLACEHOLDER: kids-camp.jpg]` | Camps Page | Kids learning bowling in grade groups |
| `[PLACEHOLDER: founders-golan.jpg]` | About Us Page | Alan and Chana Frazin in the Golan Heights |
| `[PLACEHOLDER: delek-mall-katzrin.jpg]` | Contact Page | Entrance at Delek Mall, Katzrin |
| `[PLACEHOLDER: accessible-entrance.jpg]` | Accessibility Page | Accessible entrance / seating inside the lodge |
| `[PLACEHOLDER: MAP EMBED]` | Contact Page | Google Maps iframe embed for Delek Mall, Katzrin |

## 3. Easy Updates Without Touching Design
Edit `data/site-config.js` to update:
- `settings.wixBookingsUrl` — live Wix Bookings URL
- `settings.accessibilityCoordinator` — replace `[ACCESSIBILITY COORDINATOR CONTACT]`
- `banner` — opening Summer 2028 announcement text/toggle
- `pricing` — all activity, package & calculator receipt prices
- `hours` — weekly, summer/winter Friday & Saturday hours
- `menu` — Glatt kosher mains, sides, snacks & drinks
- `copy.he` — replace scaffolded Hebrew text with your final Hebrew copy (keeping `GO.Land` in Latin letters!)
