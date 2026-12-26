# INSTRUCTIONS.md — دليل المطور والأيجنت لنظام القوالب

هذا الملف يشرح البنية المعمارية لنظام القوالب وقواعد التعديل والإضافة بحيث يقدر أي مطور أو AI Agent ينسخ المشروع لنشاط جديد أو يضيف تمبليت أو نوع نشاط من غير ما يكسر الموجود.

---

## 1. الهيكل العام للمشروع

```text
/
├── config.json                  # ملف بيانات النشاط الفعّال (المصدر الوحيد للحقيقة)
├── config.blank.json            # قالب فارغ بنفس الهيكل بالضبط للبدء لعميل جديد
├── config.schema.json           # JSON Schema للتحقق في المحرر (VS Code وغيرها)
├── config.example.json          # مثال مطعم مشويات (وقيد — dark-grill / editorial)
├── config.cafe.example.json     # مثال كافيه (سكّر وقهوة — light-cafe / minimal-clean)
├── config.clinic.example.json   # مثال عيادة (نور دينتال — mode: "booking")
├── config.fashion.example.json  # مثال ملابس (فريد ستور — street-bold)
├── scripts/
│   └── validate-config.js       # أداة تحقق تطبع أخطاء واضحة بالعربي
├── public/
│   └── assets/
│       └── menu/                # صور WebP محسّنة بأسماء واضحة (hero.webp, kofta.webp...)
├── css/
│   └── themes.css               # متغيرات CSS للثيمات وقواعد التخطيط (editorial / street-bold / minimal-clean)
├── js/                          # منطق نقي قابل للنقل بدون React أو DOM معقّد
│   ├── cart.js                  # السلة، أكواد الخصم، التوصيل، وحفظ السلة وآخر عنوان في localStorage
│   ├── menu.js                  # البحث العربي المطبّع، الفلترة، التجميع، الأسعار
│   ├── whatsapp.js              # التحقق من الرقم المصري، UTM، بناء رسائل الطلب والحجز، النسخ الآمن
│   ├── hours.js                 # حساب حالة "مفتوح الآن / مغلق الآن" بتوقيت Africa/Cairo
│   ├── seo.js                   # تحديث meta / OpenGraph / JSON-LD ديناميكياً
│   ├── tracking.js              # Meta Pixel / GA4 / TikTok Pixel (اختياري)
│   └── *.test.ts                # اختبارات الوحدات (node:test عبر tsx)
└── src/
    ├── App.tsx                  # تجميع الصفحة ديناميكياً حسب config.sections و business.mode
    ├── types.ts                 # أنواع TypeScript
    ├── hooks/                   # useScrollSpy, usePWAInstall, useOnlineStatus
    └── components/              # مكونات الواجهة (كل النصوص والألوان تأتي من config و --t-*)
```

---

## 2. قواعد صارمة (لا تكسرها)

1. **لا تكتب أي نص أو سعر أو لون أو رقم تليفون ثابت داخل مكونات React.** كل شيء يُقرأ من `config.json` أو متغيرات `--t-*`.
2. **مسارات الصور نسبية دائماً** مثل `assets/menu/hero.webp` (بدون `/` في البداية، وبدون `/public/`). الملف الفعلي يكون داخل `public/assets/<folder>/`.
3. **صيغة الصور WebP** بحجم مثالي أقل من 150KB للصورة الواحدة وأقل من 1.5MB إجمالي تحميل الموبايل.
4. **أسماء ملفات الصور بالإنجليزية وبـ kebab-case مرتبطة بالصنف** (مثال: `lamb-chops.webp`، `shish-tawook.webp`، `fire-banner.webp`).
5. **لا تستخدم `window.alert` أو `window.confirm`**؛ استخدم رسائل مضمنة داخل الواجهة أو Modal.
6. **بعد أي تعديل في `config*.json` شغّل أداة التحقق**:
   ```bash
   npm run validate
   # أو لفحص ملف معيّن:
   node scripts/validate-config.js config.clinic.example.json
   ```
7. **في ملفات `js/*.js`** استخدم `{any}` أو `{Array<any>}` في JSDoc لتجنب تعارض فحص TypeScript 7 الصارم مع `tsc --noEmit`.

---

## 3. قواعد التسمية

- **معرّفات الأقسام (`menu.categories[].id`) والأصناف (`menu.items[].id`)**: حروف إنجليزية صغيرة وشرطة فقط (`grill`, `mixed-grill`, `combo-family`).
- **الألوان (`theme.presets.*.colors`)**: صيغة Hex أو `rgba(...)` صالحة.
- **رقم الواتساب (`business.whatsapp`)**: صيغة دولية مصرية بدون `+` وبدون صفر بعد `20` (مثال: `201001234567`).
- **الأوقات (`workingHours.schedule`)**: صيغة 24 ساعة `HH:MM` (مثال: `"12:00"` إلى `"01:00"`).
- **الأسعار (`price`, `fee`, `freeOver`, `minOrder`)**: أرقام حقيقية (`number`) وليست نصوصاً (`"220"` خطأ وسيتم رفضه من `validate-config.js`).

---

## 4. كيف تضيف تمبليت (Layout) جديد؟

لا تكتفِ بتغيير الألوان؛ التمبليت الحقيقي يغيّر **الشكل والتركيب وترتيب الأقسام**:

1. **أضف اسم التخطيط** في `src/types.ts`:
   ```ts
   export type TemplateLayout = 'editorial' | 'street-bold' | 'minimal-clean' | 'new-layout';
   ```
2. **أضف قواعده في `scripts/validate-config.js`** داخل شرط `layout`:
   ```js
   if (preset.layout && !['editorial', 'street-bold', 'minimal-clean', 'new-layout'].includes(preset.layout))
   ```
3. **أضف preset جديد** داخل `theme.presets` في `config.json` (و`config.schema.json`) يحتوي على:
   - `"layout": "new-layout"`
   - `"mode": "dark"` أو `"light"`
   - `"colors"`, `"fonts"`, `"radius"`
   - `"defaultSections": [...]` بترتيب الأقسام المناسب لروح التمبليت.
4. **أضف قواعد CSS البنيوية** في `css/themes.css` باستخدام `:root[data-layout="new-layout"]`.
5. **أضف التخطيط الفعلي** داخل:
   - `src/components/Hero.tsx`
   - `src/components/FeaturedSection.tsx`
   - `src/components/MenuSection.tsx`
   - (واختيارياً) `src/components/OffersSection.tsx`
6. **اختبر التبديل** بين جميع الثيمات من أسفل الصفحة (Footer) وتأكد من عدم وجود Overflow أفقي على عرض `390px`.

---

## 5. كيف تضيف نوع نشاط جديد؟

المشروع يدعم حالياً وضعين عبر `business.mode`:
- `"order"`: سلة طلبات، كميات، أحجام، إضافات، كوبونات خصم، مناطق توصيل، رسالة طلب واتساب + زر نسخ. (مناسب للمطاعم، الكافيهات، محلات الملابس، الحلويات، المخابز).
- `"booking"`: زر "احجز الآن" على كل خدمة، نافذة `BookingModal` (تاريخ + موعد + اسم + موبايل مصري + ملاحظات)، رسالة حجز واتساب + زر نسخ، مع إخفاء `StickyCartBar` تلقائياً. (مناسب للعيادات، الصالونات، المراكز التدريبية، الاستوديوهات).

### خطوات إنشاء نشاط جديد لعميل:
1. انسخ `config.blank.json` إلى `config.json`.
2. املأ `business` (الاسم، `mode`، رقم الواتساب، الساعات، العنوان).
3. اختر `theme.preset` وحدّد `sections` بالترتيب الذي تريده من:
   `hero`, `trust`, `featured`, `menu`, `offers`, `story`, `reviews`, `delivery`, `faq`.
4. ضع الصور بصيغة WebP داخل `public/assets/<folder>/` واكتب مساراتها النسبية في `config.json`.
5. شغّل `npm run validate` للتأكد من خلو الملف من أي أخطاء أو أسعار نصية.
6. شغّل الاختبارات والبناء:
   ```bash
   npx --yes tsx --test js/*.test.ts
   npm run build
   ```

---

## 6. إضافة قسم جديد بالكامل (Section)

1. أنشئ المكون في `src/components/NewSection.tsx`.
2. أضف `case 'newSection':` داخل `renderSection()` في `src/App.tsx`.
3. أضف `'newSection'` إلى `ALLOWED_SECTIONS` في `scripts/validate-config.js` وإلى `config.schema.json`.
4. أضفه داخل `sections` في أي `config*.json` تريده يظهر فيه.
