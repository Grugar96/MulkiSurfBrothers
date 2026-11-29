# Life at Mulki Surf Brothers: lifestyle illustrations + lifestyle board

**The idea:** coming to Mulki is a lifestyle, not just surfing. There's more to it than popping up on a board.
The lifestyle board says that in one picture. A surfboard silhouette is built entirely out of small illustrations of
everything that happens here, so people read "surfing" first and then discover the life inside it. The technique is
*semantic compounding*: combining many subjects into one familiar shape so the image carries a bigger idea, like a
Land Rover drawn entirely from passport stamps.

## What's in this folder

```
icons/light/<name>-light.svg|.png   37 illustrations, charcoal paint, for off-white backgrounds (PNG 512 px, transparent)
icons/dark/<name>-dark.svg|.png     same, off-white paint, for Deep Ocean / Charcoal / footage
lifestyle-icons-sheet-light.png     contact sheet with every name (and -dark)
board/lifestyle-board-light.png     the board on off-white, 2160×2700 (4:5 for Instagram), + .svg
board/lifestyle-board-dark.png      the board on Deep Ocean, + .svg
board/lifestyle-board-*-transparent.png|.svg   same boards with no background, to place on anything
board/board-shape.svg               the plain slim board shape (Deep Ocean fill), as a container or mask
src/                                the generator (see "Rebuilding" below)
```

### The 37 moments
Chai · dance nights · jeep rides · wake-up call · warm-up · pop-up · riding waves · new friends · good times · archery ·
badminton · volleyball · beach cricket · cycle to town · kayaking · surfskate · sunsets · Sasihitlu beach · temple visits ·
long rides (bike) · road trips (car) · cooking together · camping · bonfires · ice baths · well-water bath · ice cream ·
starfish · shells · beach dogs · house cats · peacocks · bumpy roads · prawn ghee roast · fish tawa fry · waterfall days ·
crashing waves.

## Illustration style
- Same family as the Warli-inspired figures: people are two triangles meeting at the waist, a round head and stick limbs.
  Objects are solid, flat shapes with a few knock-out lines (the background colour cut through them), never outlines-only.
- **One paint colour per illustration.** On off-white: Charcoal (singles), or Deep Ocean / Ocean Blue / Charcoal when
  several sit together. On dark: off-white or Lime.
- Drawn on a 100×100 grid. They read down to about 60 px; below that use them only as texture.
- No emoji, no stock icon packs. New moments get drawn in this same style (add them to `src/icons.py`).

## The lifestyle board: rules we learned
1. **Slim, long board shape only.** Proportion about 1 : 3 (420 × 1240). No stringer (centre line), no tail
   lines, no fin, no outline. The illustrations alone make the silhouette (`board/board-shape.svg`).
2. **Every moment appears once**, and the big story moments (riding waves, pop-up, kayaking, jeep, bonfire, peacock,
   temple, waterfall) are drawn larger, about 1.35× the rest.
3. **No overlaps.** Each illustration keeps a small gap (about 8 px at 1080 wide) and sits fully inside the board, so
   none is cut off or loses its identity.
4. **An edge band defines the rails.** A tight row of small shells, starfish, sparkles, dots and wavelets traced just
   inside the outline makes the board's edge read cleanly without drawing a line. This and the slim shape are what turn
   it from a leaf into a surfboard. A pointed nose with a single fin read as a feather, so don't use those.
5. **Small fillers close the gaps** (lighter, 75% opacity) so the shape reads as solid while the main illustrations stay
   the heroes.
6. **Colours:** light version: main illustrations in Deep Ocean, Ocean Blue and Charcoal, neighbours never the same;
   fillers in Lime, Sand and Ocean Blue; **the sunset is the one Gold moment**. Dark version (on Deep Ocean): main in
   off-white and Lime, fillers in Ocean Blue, Sand and Lime. No Laterite (that stays on Warli frieze bands) and no
   colours outside the brand palette.
7. Tilt the board about 12° (nose to the top right) so it feels like it's moving. Text, when needed, goes in the empty
   corner in Caveat ("more than a pop-up") with a small Oswald label, never over the board.

## Where to use it
- An Instagram post or carousel cover ("more than a pop-up"), the first slide of a lifestyle recap, a reel cover.
- **Reveal reel:** start on the empty frame (or the plain `board-shape.svg` faded right down), then let the
  illustrations pop in one by one until the board is full. Hold, then the caption writes itself.
- The website (About / Packages "what's included"), merch, stickers. Single illustrations work as small spot icons
  for "what's included" lists, the map or itineraries.
- Max one board per post. Don't put it over footage; use the transparent version on a calm off-white or Deep Ocean area.

## Rebuilding (after adding or changing an illustration)
Needs Python 3 with numpy, scipy, matplotlib and Pillow, plus Node with Playwright. Run everything inside `src/`.
1. `python3 masks.py` then `node maskshot.js` renders each illustration's silhouette into `mask/`.
2. `python3 pack3.py <seed> <hero-size> <size> edge,slim es` packs the board. It searches for the biggest size that
   fits and fails if one doesn't, so try a few seeds and step the sizes down: the current board is
   `pack3.py 5 132 98 edge,slim es`. Don't pass the `nosetail` option; it adds the tail row and fin we dropped.
3. `python3 kit.py layout-es.json ..` writes the SVGs, then `node kitpng.js` writes the PNGs and contact sheets
   (it reads the fonts from `brand/fonts/`). Contact-sheet HTML files it writes alongside can be deleted.
