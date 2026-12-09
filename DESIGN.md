# Surf Brothers design system

Read this before changing anything on the site. The tokens live in `app/globals.css` (`:root`) and the content lives in `lib/site.js`. This file explains why things are the way they are, and lists what we've tried and dropped.

## The brief

- **What:** the website for Surf Brothers, a surf stay in Mulki, Karnataka: AC hostel dorms and tents by the Shambhavi backwater, daily surf lessons, and a crew that plans your days.
- **Who it's for:** mostly first-time surfers, many of them unable to swim, from Bengaluru, Mumbai and Chennai, aged about 22–40, coming solo or with friends for 3–7 days. They're nervous about the water and they want to belong.
- **Job of the site:** answer "can a beginner like me do this safely?", show what a few days here feel like, show the price, then get them to message on WhatsApp.
- **Positioning:** every Mulki school sells lessons. Surf Brothers sells the first wave *and everything around it*: the stay, the people and the slow life. Surf answers the fear; life is the reason to choose us.
- **Content split:** Home about half surf, half life. The Surf page is all surf. Experiences and Our story are all life.

## Visual direction: "coastal magazine, scrapbook"

A bold coastal magazine with scrapbook photos and wavy section edges. It should feel loud in story sections and calm when people are booking.

| Element | Rule |
| --- | --- |
| Canvas | Off-white `#F5F3EC`, alternating with white `#FFFFFF` bands |
| Colour bands | Ocean `#3B96B5`, deep ocean `#1F6F8B` / `#185A72`, charcoal `#231F20` |
| Action colour | Lime `#CFDE58` for primary buttons only |
| Accent | Gold `#E1A748`: one moment per page (the brush underline, the star) |
| Earth | Sand `#D8B991`, laterite `#9E4A2C` (the local stone and wall-painting red) |
| Headlines | Oswald 600, uppercase, tight. Poster size only in the hero. |
| Body | Roboto, 1.07–1.15rem, line height around 1.6 |
| Hand accent | Caveat, standing in for Brilanys Signature. One short phrase per section at most. |
| Shape | Wavy section edges, 12px card radius, pill buttons |
| Photos | Real only, slightly tilted scrapbook stickers with short handwritten captions. No stock photos, no heavy filters. |
| Motion | Transform and opacity only, slow, respecting reduced motion. No auto-advancing carousels on touch. |

## Hard rules

1. **Brand name** is "Surf Brothers", two words. Mulki is the place, not the name.
2. **At most two buttons in any one place:** one primary (lime) and one secondary (outline). The main button says "Come find your wave".
3. **Bookings go through WhatsApp** until BookingSutra is ready (`BOOKING_URL` in `lib/site.js`).
4. **Only true claims.** Only Manju is ISA-certified, so say "ISA-certified head coach". There's no licence on the site until the Karnataka Tourism certificate arrives. Wi-Fi is "good enough for calls", not "high-speed fibre". Only real Google reviews.
5. **Few, large icons** in black or white silhouette. Never rows of small detailed icons.
6. **Every page must work without JavaScript:** real numbers rendered on the server, content visible without animation.
7. **Contrast:** body text at least 4.5:1. No text-shadows inside `overflow: hidden` (they draw dark boxes).
8. **Write like a person:** short sentences, "you", no hype words (amazing, epic, paradise, unforgettable).

## Tried and dropped: don't bring these back

- The frieze band of small detailed mural figures ("people look bad"). Keep the art credit on Our story only.
- Small icons, the sun icon, and coloured people icons.
- More than two buttons in the hero.
- Auto-scrolling rows that move on phones (they got stuck). On touch, rows snap and only move when swiped.
- Per-letter animated text (it broke in Safari). Split text by word.
- Clipped text-shadows behind headlines and numbers.
- "Mulki Surf Brothers" as the name.
- Made-up testimonials.
- Leading with surf only, or swinging to 30% surf when guests are first-time surfers.

## Known AI-look risks to fix next

- **The same eyebrow on every section.** Almost every section opens with a small uppercase label and then an uppercase H2. That's the most common sign of a generated site. Keep labels only where they add information (a time, a place or a price) and let other sections open with the headline or a photo.
- **Same-size card grids.** Vary the rhythm: one big photo next to two small ones, or an offset column, rather than four equal cards.
- **Even spacing everywhere.** Let story sections breathe and keep booking sections tight.

## How we work on design

1. **Brief first:** what it is, who it's for, what must appear, which rule above applies.
2. **Two or three directions** for any new section or page before building one.
3. **Build, then screenshot** on a 390px phone and a 1440px laptop, with JavaScript off and on.
4. **Critique:** hierarchy, spacing, contrast, the number of buttons, and the AI-look risks above. Then fix and screenshot again.
5. **Ship** to GitHub (Hostinger and Vercel deploy automatically) and add any new lesson to this file.
