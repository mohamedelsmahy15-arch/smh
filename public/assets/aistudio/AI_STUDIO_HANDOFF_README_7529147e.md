# SMH Digital Solutions — Google AI Studio Light Package

This **lightweight** ZIP contains everything Google AI Studio needs to continue upgrading the **SMH Digital Solutions** website (`From Idea to Impact — من الفكرة إلى الأثر`) **without heavy video files**.

> **Note on excluded videos:** `.mp4` / `.webm` / `.mov` files inside `website/a/` were excluded to keep this archive small and fast to upload. All poster images (`poster*.jpg` / `poster*.webp`), logos, UI images, and project demos are **included**. Keep existing `<video>` tags and `data-vid` paths intact so they continue working seamlessly when dropped back into the full `d:\SMH\website\` folder.

---

## 1. Folder Map
- **`website/`** — Active static website (no build step):
  - `index.html`, `styles/` (7 CSS modules), `scripts/` (5 ES modules).
  - `a/` — Images, WebP variants, posters, and official `logo.png` (no videos).
  - `projects/` — Live demos (`waqid`, `nos-el-leil`, `nadara`, `salahco`, `restaurant-demo`, `demo-v1`).
  - `templates/offer-menu/` — Reusable Offer & Menu client template + `admin.html`.
- **`brand_and_strategy/`** — Authoritative brand & business truth:
  - `SMH_BRAND_GUIDELINES.md` (Locked PDF v1.0 identity & colors).
  - `BRAND_DNA.md` (Voice & visual direction).
  - `SMH_وثيقة_الهوية_والاستراتيجية_v1.md` (Business Identity & Strategy v1.0).
  - `SMH_خطة_العمل_والباقات.md` (S01 Product Definition & MediaShrink policy).
  - `تقرير_التعارضات_والخطة_الموحدة.md` (Conflicts & decisions ledger).
  - `FILE_DIRECTORY_GUIDE.md` (Safe editing guide).
- **`skills/`** — Focused operating guides for AI Studio to follow automatically:
  - `smh-core.md` — Always-on workspace rules.
  - `00_دليل_الاستخدام_الشامل.md` — Master index of SMH skills.
  - `smh-brand-intelligence/` — Protects SMH identity & tone.
  - `smh-visual-art-direction/` — Mood, composition, lighting, motion.
  - `smh-digital-experience/` — Responsive bilingual web/UI/conversion standards.
  - `smh-quality-seo/` — Evidence-based QA & SEO checklist.
  - `frontend-design/` — Intentional, distinctive visual design.
  - `design-taste-frontend/` — Anti-slop frontend craft & spacing discipline.

## 2. Locked Tokens & Verified Facts
- **Colors (PDF v1.0):** Midnight Navy `#020D1E`, Deep Blue `#081C40`, Gold `#DBA434`, Light Gold `#FCD978`, Platinum `#D3D3D3`, Alexandria Green `#074C40`. Dark navy canvas only.
- **Fonts:** `Montserrat` (headings), `Inter` (body), `Cairo` (Arabic RTL).
- **Official WhatsApp:** `+20 102 423 5205` (`https://wa.me/201024235205`).
- **Tiers (no unapproved fixed prices):** `SMH Launch`, `SMH Smart Ordering`, `SMH Business`.
- **MediaShrink Studio:** Independent local product (`Launch`: optional/special offer; `Smart Ordering`: preferential symbolic price; `Business`: included free).

## 3. Recommended Next Steps for Google AI Studio
1. Read `skills/smh-core.md`, `brand_and_strategy/SMH_BRAND_GUIDELINES.md`, and `brand_and_strategy/SMH_وثيقة_الهوية_والاستراتيجية_v1.md` first.
2. Create an English-clean version or overlay for `website/a/hero-after.webp` (currently contains a baked-in Arabic WhatsApp bubble in EN mode).
3. Consider adding a dedicated `#try` interactive ordering section right after `#hero` or `#work` so visitors can tap `+` items and preview a live WhatsApp order.
4. Polish `#services` detail imagery (avoid repeating `ms-devices-760.webp` and `bg-ecom-800.webp` between cards and detail panels).
5. Keep EN (`LTR`) and AR (`RTL`) verified at `390px`, `820px`, and `1440px` with `0` horizontal overflow and `0` console errors. Never invent clients, testimonials, metrics, or unapproved pricing.
