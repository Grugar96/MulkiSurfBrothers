# Life at Mulki Surf Brothers: lifestyle illustrations + lifestyle board

> **Style (Dec 2026): Mulki mural style**, inspired by the wall paintings of **Shree Varahi Art, Hejamadi** (local artist, 89512 87492). Figures have round heads with a bun, ringed necks, bowl tops or shirts, balloon dhoti lobes with painted bands and dots, and pointed hands and feet. Shapes are outlined in a deeper shade of their own colour; details are painted in charcoal (off-white on dark). Credit the artist wherever the style is shown. The previous flat style is archived in `../_archive/lifestyle-v1-flat/` and on the branch `backup/before-mural-style`.

**The idea:** coming to Mulki is a lifestyle, not just surfing. There's more to it than popping up on a board.
The lifestyle board says that in one picture. A surfboard silhouette is built entirely out of small illustrations of
everything that happens here, so people read "surfing" first and then discover the life inside it. The technique is
*semantic compounding*: combining many subjects into one familiar shape so the image carries a bigger idea, like a
Land Rover drawn entirely from passport stamps.

## What's in this folder

```
board/lifestyle-board-color.png        THE board: colourful, on off-white, 2160×2700 (4:5 for Instagram), + .svg
board/lifestyle-board-color-transparent.png|.svg   same with no background
board/lifestyle-board-animated.mp4     the moments pop in one by one, then the small pieces fill in and everything
                                       keeps a gentle in-place loop. 1080×1350, 7 s (same animation as the website)
board/lifestyle-board-light|dark(.png/.svg, + -transparent)   on-palette alternates (brand colours only)
board/board-shape.svg                  the plain slim board shape, as a container or mask
icons/color/<name>-color.svg|.png      39 illustrations in close-to-life colours (PNG 512 px, transparent)
icons/light/<name>-light.svg|.png      same, charcoal paint, for off-white
icons/dark/<name>-dark.svg|.png        same, off-white paint, for Deep Ocean / Charcoal / footage
lifestyle-icons-sheet-color|light|dark.png   contact sheets with every name
src/                                   the generator (see "Rebuilding" below)
```

### The 39 moments
Chai · dance nights · jeep rides · wake-up call (loud music on a speaker) · warm-up · pop-up · riding waves · new friends · good times · archery ·
badminton · volleyball · beach cricket · cycle to town · kayaking · surfskate · sunsets · Sasihitlu beach · temple visits ·
scooty rides · road trips (car) · auto rides · cooking together · camping · bonfires · ice baths · well-water bath ·
ice cream · starfish · shells · beach dogs · house cats · peacocks · bumpy roads · prawn ghee roast · fish tawa fry ·
waterfall days · bioluminescence · crashing waves.

## Illustration style
- Same family as the Warli-inspired figures: people are two triangles meeting at the waist, a round head and stick limbs.
  Objects are solid, flat shapes with a few knock-out lines (the background colour cut through them), never outlines-only.
- Drawn on a 100×100 grid. They read down to about 60 px; below that use them only as texture.
- **Women and men both:** about half the people are Warli women (a hair bun at the back of the head and a wider,
  longer skirt triangle): dancing, warm-up, riding waves, new friends, good times and kayaking.
- Drawn from the real thing where we can: the jeep is our white jeep seen from the front; the wake-up call is the
  loud music from a JBL-style cylinder speaker; surfskate is just the board (a rider on it looked too small).
- Look-alikes must stay clearly different: the kayak has a pointed hull, a cockpit, a seated paddler and a double paddle,
  so it can't be mistaken for the pop-up surfer on a board.
- **Contrast:** each illustration's strongest colour must reach at least 3:1 against off-white (#F5F3EC). Light colours are
  deepened within the same hue to get there (e.g. volleyball yellow #B0830C, sunset orange #D3700E).
- No emoji, no stock icon packs. New moments get drawn in this same style (add them to `src/icons.py`).

## Colour: the one exception to the brand palette
The lifestyle board and the `icons/color` set **deliberately break the brand palette** (approved by Guru, 30 Nov 2026):
each moment is drawn in roughly its real colour so the board reads as joyful and full of life:
- fire-coloured bonfire with brown logs, white jeep with black details;
- bioluminescence as cyan glow in navy night water;
- green palm, red alarm clock, orange kayak;
- yellow-and-black auto, peacock blue with a green tail;
- coral prawn, pink ice cream, laterite temple.

The colours live in `COLORS` in `src/icons.py`. Everywhere else (text, bands, title cards, the website chrome) the
brand palette still applies. The on-palette `light`/`dark` boards remain for places that must stay strictly on brand.

## The lifestyle board: rules we learned
1. **Slim, long board shape only.** Proportion about 1 : 3 (420 × 1240). No stringer (centre line), no tail
   lines, no fin, no outline. The illustrations alone make the silhouette (`board/board-shape.svg`).
2. **Every moment appears once**, and the big story moments (riding waves, pop-up, kayaking, jeep, bonfire, peacock,
   temple, waterfall) are drawn larger, about 1.35× the rest.
3. **No overlaps.** Each illustration keeps a small gap (about 8 px at 1080 wide) and sits fully inside the board, so
   none is cut off or loses its identity.
4. **Spread the look-alikes** into different thirds of the board, nose / middle / tail:
   - kayak / surfskate / pop-up;
   - riding waves / crashing waves;
   - jeep / scooty / car / auto;
   - dance / new friends / good times.
5. **An edge band defines the rails.** A tight row of small shells, starfish, sparkles, dots and wavelets traced just
   inside the outline makes the edge read cleanly without drawing a line. This and the slim shape are what turn it from
   a leaf into a surfboard. A pointed nose with a single fin read as a feather, so don't use those.
6. **Small fillers close the gaps** (lighter, 75% opacity) so the shape reads as solid while the main illustrations stay
   the heroes.
7. Tilt the board about 12° (nose to the top right) so it feels like it's moving. Text, when needed, goes beside it
   (Caveat "more than a pop-up" + a small Oswald label), never over the board.

## Animation (website + `lifestyle-board-animated.mp4`)
- **Pop in:** the moments pop in one by one, about 70 ms apart, with a small overshoot. The story moments come first,
  then the rest roughly nose to tail. After that, the shells, stars and dots fade in.
- **In-place loops:** once in, every moment loops a small motion where it sits, never moving around the board:
  - the pop-up surfer springs up from a crouch, and the bonfire flickers;
  - steam rises from the chai and the cooking pot;
  - the vehicles bump along, and people dance and bounce;
  - the waves sway, the kayak rocks and the waterfall flows;
  - the dog wags, the cat's tail swishes and the peacock's eyes pulse;
  - the clock rings, the ice bath shivers and the starfish turns.
- Reduced-motion users see the finished board, still.
- On the website it's the "More than a pop-up" section on the About page (`components/LifestyleBoard.js`, data in
  `lib/lifestyleBoard.js`, styles under `.lb` in `app/globals.css`). Hover or tap a drawing to see its name.

## Where to use it
- An Instagram post or carousel cover ("more than a pop-up"), the first slide of a lifestyle recap, a reel cover.
- **Reveal reel** (planned): real footage of each moment transitions into its illustration, then it speeds up and the
  board completes, ending on the caption. Use `icons/color/*` for each moment and the board files for the finish.
- **The website uses them everywhere**, always in their own colours, via `<Illo name="…" />` (`components/Illo.js`):
  - page-hero badges;
  - the "what you can do" tiles and the stickers on the "Everything that happens here" photo prints;
  - "what's included" lists (matched by words in `ILLO_RULES` in `components/Sections.js`);
  - the packages "how a day goes" plan;
  - the booking tabs and extras.
  The map pins keep the small painted icons.
- Merch and stickers.
- Max one board per post. Don't put it over footage; use the transparent version on a calm off-white area.

## Rebuilding (after adding or changing an illustration)
Needs Python 3 with numpy, scipy, matplotlib and Pillow, plus Node with Playwright. Run everything inside `src/`.
1. `python3 masks.py` then `node maskshot.js` renders each illustration's silhouette into `mask/`.
2. `python3 pack3.py <seed> <hero-size> <size> edge,slim es` packs the board. It fails if something doesn't fit, so try
   a few seeds and step the sizes down. Set `SNUG=1` so each illustration goes where it fits most snugly (spreads them along
   the whole board instead of leaving the tail to fillers): the current board is `SNUG=1 pack3.py 5 128 94 edge,slim es`. Look-alike zones are in
   `ZONES`. Don't pass the `nosetail` option; it adds the tail row and fin we dropped.
3. `python3 kit.py layout-es.json ..` writes the SVGs, then `node kitpng.js` writes the PNGs and contact sheets
   (fonts come from `brand/fonts/`). Delete the contact-sheet HTML files it leaves behind.
4. `python3 webdata.py` regenerates `lib/illustrations.js` (every illustration with its colours, used across the site
   through `components/Illo.js`) and `lib/lifestyleBoard.js` (the board layout).
5. The animated MP4 is recorded from the website's About page, frame by frame, with Playwright (30 fps, 7 s).
