# SMH Digital Solutions — Antigravity Safe Handoff Guide

Read this file BEFORE making any change in this repository.

## 1. Brand & Core Rules
- **Brand:** SMH Digital Solutions (Alexandria restaurants & cafes ordering platform).
- **Primary Contact (Centralized):** WhatsApp **`01024235205`** (`https://wa.me/201024235205`) — always import helpers from `src/utils/smhSite.ts`, never hardcode phone numbers in multiple components.
- **Language & Direction:** Arabic-first (`dir="rtl"`), full English toggle where supported.
- **Typography:** Unified **`Cairo`** font across all templates and previews.
- **Honesty Rule:** Never invent client reviews, live revenue, vaccination/health claims, or backend integrations. Always label demonstration prices, offers, and POS simulations clearly.

## 2. Architecture Map (Key Files Only)
- `src/components/smh/SmhLandingPage.tsx` — Main SMH agency landing page (shares `venueMode`, `selectedCategories`, `brandName`, `logoDataUrl`, `logoPalette` across sections).
- `src/components/smh/SmhHeroSection.tsx` — Hero builder:
  - Desktop: open side-by-side form + live iPhone preview with **zero duplicate buttons** (2-card CTA pair: `الموقع الكامل للبراند` | `تطبيق الطلب السريع`).
  - Mobile (`390×844`): tall iPhone first, compact draggable `خصّص` floating bubble (`46×46`, `localStorage` key `smh_mobile_fab_pos_v2`, default `x: 6, y: 126`), bottom 2-CTA bar (`الموقع الكامل` | `تطبيق الطلب السريع`).
- `src/components/smh/SmhLivePhonePreview.tsx` — Live interactive iPhone demo (inline brand editing, logo upload, light/dark toggle, branch delivery fees + free threshold, swappable offers, calm hairline delivery strip).
- `src/components/smh/SmhCampaignLandingPage.tsx` — Quick Ordering App (`المنيو الكامل` + `صفحة العروض`), light/dark synced via `?appearance=light`, AA-readable logo accent via `pickReadableAccentForSurface`, pinned desktop sidebar cart checkout button, compact mobile offers view.
- `src/components/smh/SmhOperationsSection.tsx` — Interactive **WAQID POS × SMH Business** workflow simulator (`01 المدير` → `02 الكاشير POS` → `03 المطبخ KDS`).
- `src/components/Hero.tsx`, `src/components/Header.tsx`, `src/components/BrandLogoMark.tsx` — Full Brand Site hero/header with all 5 layout variants, crisp 2-button CTAs, reassuring closed-hours note, and smart dark/ivory contrast seals for uploaded logos.
- `src/utils/smhLogoTheme.ts` — Logo color extraction, background edge knockout, warm-cream/white foreground detection, and **`pickReadableAccentForSurface`** (WCAG AA `>= 4.5:1`).
- `src/utils/smhComboBuilder.ts` & `src/config/smhStyleMeta.ts` — Specialty composition, default presets per specialty (pizza uses wood-fired terracotta-amber `velvet-roma`), and style mood metadata.

## 3. Adding Raw WAQID POS Screenshots Safely
When adding actual cropped screenshots from WAQID POS into the Operations section:
1. Crop OUT the promotional poster headers, bullet lists, logos, and phone-number footers (keep ONLY the app UI itself).
2. Save optimized WebP files under `public/assets/smh/`:
   - `waqid-manager.webp`
   - `waqid-cashier.webp`
   - `waqid-kitchen.webp`
3. Keep the interactive ticket/PIN flow intact alongside or toggleable above the raw screenshot preview.

## 4. Safe Workflow & Verification Commands
Before committing ANY edit:
```bash
node --import tsx --test src/utils/*.test.ts js/*.test.ts
npm run lint
npm run build
```
- **GitHub Safety:** Always work on a feature branch (`git checkout -b feat/...`) so `main` stays deployable.
- **No Unnecessary Rewrites:** Make surgical edits to the target component only. Preserve existing `data-testid` attributes.
- **Env Vars:** Never commit secrets or API keys. Keep `.env.example` clean.
