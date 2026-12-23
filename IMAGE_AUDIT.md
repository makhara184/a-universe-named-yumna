# Image Audit — A Universe Named Yumna

Private technical record. This file is for the keeper of the diary and does not
appear anywhere in Yumna's experience. Every visual asset referenced by the
running app was inspected in source and in the browser on 23–24 December 2026.

## Summary

- **29 photographic / designed JPEGs** live in `public/images/` and all 29 are used.
- **26 real photographs** sourced from Wikimedia Commons (one with a CC0
  dedication, one public-domain archival scan). Each was downloaded through
  Wikimedia's `Special:FilePath` resizing service, cropped to its display aspect
  ratio and saved as an optimised JPEG with `sharp` (`mozjpeg`, quality 80–86).
- **2 birthday-cake artworks** (`cake-lit.jpg`, `cake-wish.jpg`) were generated
  for this project as a designed birthday graphic — the brief explicitly allows a
  designed birthday cake rather than a photograph.
- **1 personal illustration** (`penguin-dolphin.jpg`) is the original
  penguin-and-dolphin artwork kept as requested (the nicknames are personal and
  must not be replaced with a photograph). It was recompressed from 1.46 MB to
  107 KB with no resize (880×1184).
- **Removed:** `portrait-placeholder.jpg` (old illustrated placeholder, no longer
  referenced), plus the unused legacy pages and components that displayed it.
- **`scripts/make-assets.mjs`** now regenerates only the app icons, favicon and
  social card. It can no longer overwrite any photograph in `public/images/`.

## Real photographs in use

| File | Dimensions | Used in | Source (Wikimedia Commons) | Author | License |
| --- | --- | --- | --- | --- | --- |
| `opening-sky.jpg` | 1500×2101 | Opening background; celestial chapter "Whole sky" plate | [Milky Way Night Sky Black Rock Desert Nevada](https://commons.wikimedia.org/wiki/File:Milky_Way_Night_Sky_Black_Rock_Desert_Nevada.jpg) | Steve Jurvetson | CC BY 2.0 |
| `sky-moon.jpg` | 1400×1050 | Celestial chapter — Moon plate | [Waxing crescent moon (2)](https://commons.wikimedia.org/wiki/File:Waxing_crescent_moon_(2).jpg) | Bruno Rijsman | CC BY-SA 2.0 |
| `sky-orion.jpg` | 1400×2100 | Celestial chapter — Orion plate | [Orion 3008 huge](https://commons.wikimedia.org/wiki/File:Orion_3008_huge.jpg) | Mouser | CC BY-SA 3.0 |
| `sky-taurus.jpg` | 1400×1050 | Celestial chapter — Taurus plate | [Iades and Pleiades (32446251210)](https://commons.wikimedia.org/wiki/File:Iades_and_Pleiades_(32446251210).jpg) | Giuseppe Donatiello | CC0 1.0 |
| `sky-canis-major.jpg` | 1400×933 | Celestial chapter — Canis Major plate | [Orion, Canis Minor and Canis Major – 29 Dec. 2013](https://commons.wikimedia.org/wiki/File:Orion,_Canis_Minor_and_Canis_Major_-_29_Dec._2013.jpg) | nubobo | CC BY 2.0 |
| `flower-rose.jpg` | 1000×1250 | Garden — The Rose of Beauty | [Pink rose bloom of a climbing rose at Boreham, Essex, England 1](https://commons.wikimedia.org/wiki/File:Pink_rose_bloom_of_a_climbing_rose_at_Boreham,_Essex,_England_1.jpg) | Acabashi | CC BY-SA 4.0 |
| `flower-sunflower.jpg` | 1000×1250 | Garden — The Sunflower of Smiles | [Sunflower sky backdrop](https://commons.wikimedia.org/wiki/File:Sunflower_sky_backdrop.jpg) | Fir0002 | GFDL 1.2 |
| `flower-starflower.jpg` | 1000×1250 | Garden — The Starflower of Existence | [Ornithogalum umbellatum close-up2](https://commons.wikimedia.org/wiki/File:Ornithogalum_umbellatum_close-up2.jpg) | Meneerke bloem | CC BY-SA 3.0 |
| `flower-peony.jpg` | 1000×1250 | Garden — The Peony of Personality | [PaeoniaSuffruticosa7](https://commons.wikimedia.org/wiki/File:PaeoniaSuffruticosa7.jpg) | Fanghong | CC BY 2.5 |
| `flower-wildflower.jpg` | 1000×1250 | Garden — The Wildflower of Individuality | [Centaurea cyanus flower 001](https://commons.wikimedia.org/wiki/File:Centaurea_cyanus_flower_001.jpg) | Orikrin1998 | CC BY 3.0 |
| `flower-lily.jpg` | 1000×1250 | Garden — The Lily of Kindness | [Lilium candidum 1](https://commons.wikimedia.org/wiki/File:Lilium_candidum_1.jpg) | Stan Shebs | CC BY-SA 3.0 |
| `flower-orchid.jpg` | 1000×1250 | Garden — The Orchid of Importance | [Cattleya jongheana (flower) NT (cropped)](https://commons.wikimedia.org/wiki/File:Cattleya_jongheana_(flower)_NT_(cropped).jpg) | Naoki Takebayashi | CC BY-SA 4.0 |
| `flower-daisy.jpg` | 1000×1250 | Garden — The Daisy of Ordinary Magic | [Daisy close-up 2024](https://commons.wikimedia.org/wiki/File:Daisy_close-up_2024.jpg) | NinjaRobotPirate | CC BY 4.0 |
| `flower-tulip.jpg` | 1000×1250 | Garden — The Tulip of Grace | [Tulip with variegated colors](https://commons.wikimedia.org/wiki/File:Tulip_with_variegated_colors.jpg) | Ben Schumin | CC BY-SA 3.0 |
| `flower-cherry-blossom.jpg` | 1000×1250 | Garden — The Cherry Blossom of Gentleness | [Sakura and Moss Pink](https://commons.wikimedia.org/wiki/File:Sakura_and_Moss_Pink_-_%E6%A1%9C(%E3%81%95%E3%81%8F%E3%82%89)%E3%81%A8%E8%8A%9D%E6%A1%9C(%E3%81%97%E3%81%B0%E3%81%96%E3%81%8F%E3%82%89).jpg) | TANAKA Juuyoh | CC BY 2.0 |
| `flower-hydrangea.jpg` | 1000×1250 | Garden — The Hydrangea of Patience | [Pink Hydrangea Flowers](https://commons.wikimedia.org/wiki/File:Pink_Hydrangea_Flowers.jpg) | TheBirdsFeathers | CC BY-SA 3.0 |
| `flower-lavender.jpg` | 1000×1250 | Garden — The Lavender of Calm | [Single lavender flower02](https://commons.wikimedia.org/wiki/File:Single_lavender_flower02.jpg) | Fir0002 | GFDL 1.2 |
| `flower-babys-breath.jpg` | 1000×1250 | Garden — The Baby's Breath of Little Joys | [Close-up of 2 baby's breath flowers](https://commons.wikimedia.org/wiki/File:Close-up_of_2_baby%27s_breath_(Gypsophila_paniculata)_flowers.jpg) | Avenue (derivative) | CC BY-SA 3.0 |
| `beauty-rose.jpg` | 1200×1500 | Beauty of You / gallery — red rose portrait | [Red rose with black background](https://commons.wikimedia.org/wiki/File:Red_rose_with_black_background.jpg) | Laitche | CC BY-SA 4.0 |
| `beauty-moon.jpg` | 1200×1500 | Beauty of You / gallery — Moon portrait | [Waxing Crescent Moon WTR-MN-1](https://commons.wikimedia.org/wiki/File:Waxing_Crescent_Moon_WTR-MN-1.jpg) | Shadowmeld Photography | CC BY-SA 4.0 |
| `beauty-letter.jpg` | 1200×1500 | Beauty of You / gallery — handwritten letter | [Handwritten Letter to D. H. Cook (DPLA), page 1](https://commons.wikimedia.org/wiki/File:Handwritten_Letter_to_D._H._Cook_from_Carolina_Cook_-_DPLA_-_56162c270f60b61e1a3ee47c3f7b5a3f_(page_1).jpg) | Stanly County Museum / DPLA | Public domain |
| `beauty-garden.jpg` | 1200×1500 | Beauty of You / gallery — rose field | [Rose fields Vampula 1](https://commons.wikimedia.org/wiki/File:Rose_fields_Vampula_1.jpg) | kallerna | CC BY-SA 4.0 |
| `beauty-stars.jpg` | 1200×1500 | Beauty of You / gallery — winter star field | [Orion and Canis Major Regions](https://commons.wikimedia.org/wiki/File:Orion_and_Canis_Major_Regions_(32779482050).jpg) | Stephen Rahn | CC0 1.0 |
| `memory-books.jpg` | 1200×1200 | Memories — library shelves | [Library Books Bookshelves (Unsplash)](https://commons.wikimedia.org/wiki/File:Library_Books_Bookshelves_(Unsplash).jpg) | Davide Cantelli | CC0 1.0 |
| `memory-window.jpg` | 1200×1200 | Memories — rain on window | [Rain Drops On The Window (68419527)](https://commons.wikimedia.org/wiki/File:Rain_Drops_On_The_Window_(68419527).jpeg) | Joshua Sampson | CC BY 3.0 |
| `memory-petals.jpg` | 1200×1200 | Memories — dried rose petals | [Dried rose petals](https://commons.wikimedia.org/wiki/File:Dried_rose_petals.jpg) | Fumikas Sagisavas | CC0 1.0 |

All images retain their natural colours and composition; no filters, rotations,
animated overlays, fantasy colour grading or AI enhancement are applied to the
photographs. Photographs are displayed with `object-cover` inside fixed frames;
scroll/drag does not animate the image content itself.

### Moon phase accuracy (internal note)

On 16 January 2005 (Yumna's birth date) the Moon was a **waxing crescent**,
about 41–47% illuminated depending on the hour and source (New Moon 10 Jan 2005
12:03 UTC; First Quarter 17 Jan 2005 06:57 UTC). `sky-moon.jpg` is a genuine
photograph of a waxing crescent Moon, lit on the right, with real lunar maria and
terminator detail. It is a **representative real photograph of the same phase**,
not an image captured on 16 January 2005. No technical disclaimers or source
links are shown to Yumna; the chapter gives only the romantic, accurate line
that the Moon was a slim waxing crescent a little over six days old.

`beauty-moon.jpg` and `beauty-stars.jpg` in the gallery are also real
astronomical photographs (waxing crescent Moon; Orion and Canis Major region).

## Intentionally designed / illustrated assets (kept, not photographs)

| Asset | Where | Why it stays designed |
| --- | --- | --- |
| `penguin-dolphin.jpg` (880×1184, 107 KB) | Chapter 04 spread and journal page, chapter 11 favourite portrait, photograph gift fallback, gallery photo | Original personal penguin-and-dolphin artwork; the nicknames are personal and the artwork must not be replaced with a photograph. Recompressed only. |
| `cake-lit.jpg` (880×1184, 94 KB) | Opening birthday cake with glowing candles | Designed birthday-cake artwork generated for this project; the brief explicitly permits the cake as a designed graphic. |
| `cake-wish.jpg` (880×1184, 85 KB) | Opening cake after "Make a wish" (crossfade with smoke) | Matching candle-extinguished version of the same cake. |
| Diary cover, gold filigree, ribbon, wax seals, page borders, pressed flowers | Diary book and chapters (CSS / `src/diary/art.tsx`) | Intentional hand-bound diary illustration; vector/CSS, no raster image. |
| Opening corner filigree, botanic corner motif, chapter crests, `StarDots`, `PenguinMark`, `DolphinMark`, `CrescentMoon` | Opening and chapter ornaments | Intentionally drawn SVG ornaments and hidden personal marks. |
| Fireworks | Opening canvas (`src/components/diary/Fireworks.tsx`) | Procedural canvas effect; does not imitate a photograph. |
| PWA icons, favicon, `apple-touch-icon.png`, `favicon-64.png` | Browser/PWA chrome | Designed app icons generated by `scripts/make-assets.mjs`. |
| `og-image.jpg` (1200×630) | Social sharing preview | Real `opening-sky.jpg` photograph with a typographic gold overlay, regenerated by `scripts/make-assets.mjs`. |

## Replaced / removed in this upgrade

| Old asset or element | Replacement |
| --- | --- |
| Nine illustrated scene JPEGs (`portrait-placeholder`, old `beauty-*`, old `memory-*`) that were originally generated SVG scenes | Real photographs in every slot (see table above); `beauty-*` are now real photos and `memory-*` are real photos |
| `portrait-placeholder.jpg` | Deleted (no references) |
| Eight SVG cartoon garden flowers + animated cartoon butterflies | Thirteen distinct real flower photographs in a botanical photo grid with a photo diary card dialog; no animated flowers |
| Illustrated Moon / star map / constellation SVG in the celestial chapter | Five real photographic plates (Milky Way, Moon, Orion, Taurus, Canis Major); `CrescentMoon` remains only as a small diary-page motif |
| Animated "galaxy" opening background | Real Milky Way photograph (`opening-sky.jpg`) kept static, with canvas fireworks, petals and a real cake |
| Old placeholder badges and "original illustration / private editor / NASA source" copy | Removed from every public screen; attribution now lives only in this audit and README |
| Unused legacy world pages, header/footer/home components, `src/data/worlds.ts` | Deleted |

## Visual QA performed

- Contact-sheet review of all sourced candidates, final flower set, sky plates,
  cake pair, gallery and memory photos.
- Chromium screenshots reviewed at 1366×900 desktop and 390×844 phone:
  opening lines, cake, post-wish state, diary spread, real Moon/Orion plates,
  garden grid and flower card, mother's letter, universe (penguin/dolphin),
  voices, beauty portrait, final surprise and the secret door.
- Automated checks confirmed every referenced `<img>` in the garden, sky and
  chapter captures loaded (`naturalWidth > 0`) and that no old placeholder asset
  is referenced anywhere in `src/`, `api/`, `index.html` or `public/`.
