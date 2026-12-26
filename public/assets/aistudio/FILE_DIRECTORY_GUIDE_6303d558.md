# SMH Digital Solutions — File Directory Guide

This guide explains the modular structure of the SMH website (`d:\SMH\website\`), what each file does, and how to safely update it in Visual Studio Code.

---

## Directory Tree

```text
d:\SMH\
├── docs/
│   ├── UX_AUDIT_REPORT.md          # Phase A pre-redesign audit findings
│   ├── FILE_DIRECTORY_GUIDE.md     # This guide
│   └── SMH_REENGINEERING_REPORT.md # Phase G final validation & test results
└── website/
    ├── index.html                  # Semantic HTML entry point (EN default, AR via switcher)
    ├── styles/
    │   ├── tokens.css              # Brand colors, fluid clamp() typography, spacing, radii
    │   ├── base.css                # Reset, focus rings, reduced-motion, buttons, reveal
    │   ├── layout.css              # Container (.w), section rhythm, canvas layer
    │   ├── components.css          # Header, mobile drawer, cards, amber smoke, modal
    │   ├── sections.css            # Section-specific layouts (Hero -> Footer)
    │   ├── responsive.css          # Mobile-first breakpoints (320px -> 1920px)
    │   └── rtl.css                 # Arabic RTL overrides & Cairo font rules
    ├── scripts/
    │   ├── main.js                 # App entry point (initializes all modules)
    │   ├── i18n.js                 # EN/AR dictionary & language switcher
    │   ├── navigation.js           # Sticky header, progress bar, scroll-spy, mobile drawer
    │   ├── interactions.js         # Counters, hover smoke, ARIA tabs, carousel, video modal, particles
    │   └── contact.js              # Form validation, package pre-select, clipboard export
    ├── a/                          # Preserved media assets (images, posters, videos)
    └── projects/                   # Live demos & completed websites (waqid, nos-el-leil, nadara, salahco, restaurant-demo, demo-v1)
```

---

## Safe Modification Guide

- **Colors, Fonts, or Spacing:** Edit `website/styles/tokens.css` only. All components read from CSS custom properties (`--bg-midnight`, `--gold`, `--space-*`).
- **Arabic or English Copy:** Edit `website/scripts/i18n.js` for Arabic (`I18N.ar`) and `website/index.html` for English default text (`[data-i]` keys must match).
- **Adding a Portfolio Project:**
  1. Place the project folder inside `website/projects/<slug>/` and its 16:9 thumbnail in `website/a/<slug>-16x9.png`.
  2. Add a `<article class="card pcard rv">` block inside `.minis` or `.minis.extra` in `website/index.html` with the matching category (`catDemo` vs `catReal`).
- **Updating Contact Channels:** Once Mohamed's official WhatsApp number, email, and social URLs are ready, update `#contact` `.chan` and `footer .soc` in `website/index.html` and `website/scripts/i18n.js`.
- **RTL Layout Changes:** Put directional (`rtl`) overrides in `website/styles/rtl.css` rather than mixing them into `sections.css`.


---

## Responsive WebP Asset Variants (`website/a/`)
Original `.jpg`/`.png` assets are preserved untouched. The live page serves these compressed WebP variants:
- Hero (`srcset` 800w / 1600w): `hero-studio-800.webp` (29 KB), `hero-studio-1600.webp` (94 KB), `hero-alexandria-800.webp` (26 KB), `hero-alexandria-1600.webp` (86 KB).
- MediaShrink Studio: `ms-app-900.webp` (41 KB, 4px right edge cropped), `ms-devices-760.webp` (35 KB).
- Portfolio 16:9 thumbnails: `waqid-16x9.webp`, `nos-el-leil-16x9.webp`, `nadara-16x9.webp`, `salahco-16x9.webp`, `restaurant-demo-16x9.webp`, `demo-v1-16x9.webp`.
- Section backgrounds: `bg-ai-800.webp`, `bg-ecom-800.webp`, `bg-cine-800.webp`.


---

## Reusable Client Template (`website/templates/offer-menu/`)
- `config.json`: Single settings file (brand name, WhatsApp number, hero image, colors, menu items, prices).
- `index.html` / `styles.css` / `app.js`: Bilingual Offer & Menu page with category tabs, live cart, and formatted WhatsApp order builder.
- `admin.html`: Simple Client Control Panel to edit brand info, offers, prices, and images with instant preview and `config.json` download.
