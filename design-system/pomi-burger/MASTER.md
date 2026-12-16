# Pomi Burger design system

## Creative direction

An after-dark burger counter with the tension of a racing pit lane: black enamel, cold metal, and one unmistakable red stripe. The food gets the warmth and texture; the interface stays crisp and nocturnal.

## Tokens

| Role | Token | Hex |
|---|---|---|
| Deep page ground | Obsidian | `#111214` |
| Recessed ground | Pit black | `#08090A` |
| Primary text / light panels | Ice grey | `#E8EAED` |
| Secondary text | Steel | `#A9ADB4` |
| Action / brand signal | Racing red | `#E32636` |
| Hairline / steel edge | Graphite | `#35383D` |

## Type

- Space Grotesk 700–700: wordmark, display headlines, compact product names.
- DM Sans 400–700: ordering UI, descriptions, form labels, and long copy.
- Use tight display leading and restrained tracking. Body copy remains sentence case and under 70 characters per line where practical.

## Layout concepts

**A — Pit lane hero (selected):** the nav sits above a split hero; huge type anchors the left, a warm food photograph breaks the right edge, and a red diagonal stripe cuts through both. A thin ticker is the bridge into the menu.

```text
┌──────────────────────────────────────────────────┐
│ POMI      MENU  STORY  FIND US            BAG  + │
├──────────────────────────────────────────────────┤
│ GOOD FOOD / NO  ┌───────────────────────┐        │
│ SMALL TALK      │                       │   red  │
│                 │    DOUBLE BURGER       │   pit  │
│ ORDER NOW       │    photo with cutout  │   stripe│
│                 └───────────────────────┘        │
└──────────────────────────────────────────────────┘
```

**B — Full-bleed menu billboard (rejected):** attractive for a campaign page, but it hides menu discovery and makes the ordering path harder to find. The selected layout puts food and a clear order action above the fold, then opens straight into the menu.

## Principles

1. One racing-red lane mark is the recurring signature; do not scatter red accents everywhere.
2. Show actual food photography with varied crops and sizes. Menu items do not share a repeated card template.
3. Keep ordering controls conventional and legible even when the surrounding composition gets expressive.
4. The ingredient sequence uses separate SVG layer artwork and scroll progress; no stretched whole-burger photo.
5. Motion responds to entry, scroll, selection, and cart changes. Respect reduced-motion preferences.
6. Unknown location, hours, contact details, reviews, and payment completion remain unset. Menu prices and offers are clearly labeled as editable demos.

## Mobile layout

On a narrow screen, the hero photo moves below the headline, category filters stay horizontally scrollable, menu items become a two-column editorial rhythm, and the cart action becomes a fixed thumb-reachable bar.
