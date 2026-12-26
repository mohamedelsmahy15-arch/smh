/**
 * validate-config.js — Zero-dependency validator with clear Arabic error messages.
 * Usage: node scripts/validate-config.js [path-to-config.json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ALLOWED_SECTIONS = [
  'hero',
  'trust',
  'featured',
  'menu',
  'offers',
  'story',
  'reviews',
  'delivery',
  'faq',
];

/**
 * Pure validation function returning an array of clear Arabic error messages.
 * @param {any} config
 * @returns {string[]}
 */
export function validateConfig(config) {
  const errors = [];

  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    return ['الملف لازم يكون كائن JSON صحيح (Object).'];
  }

  // Required top-level sections
  for (const key of ['business', 'theme', 'hero', 'menu', 'delivery', 'whatsapp', 'seo', 'ui']) {
    if (!config[key] || typeof config[key] !== 'object') {
      errors.push(`الحقل الرئيسي "${key}" ناقص أو مش بصيغة صحيحة.`);
    }
  }

  // Business checks
  const b = config.business;
  if (b && typeof b === 'object') {
    if (!b.name || typeof b.name !== 'string' || !b.name.trim()) {
      errors.push('business.name: اسم النشاط مطلوب ولازم يكون نص غير فارغ.');
    }
    if (b.mode !== undefined && !['order', 'booking'].includes(b.mode)) {
      errors.push(`business.mode: القيمة "${b.mode}" غير مدعومة. المسموح: "order" أو "booking".`);
    }
    const cleanPhone = String(b.whatsapp || '').replace(/[\s\-+]/g, '');
    if (!cleanPhone) {
      errors.push('business.whatsapp: رقم الواتساب مطلوب.');
    } else if (!/^(?:20|0020|0)?1[0125]\d{8}$/.test(cleanPhone)) {
      errors.push(`business.whatsapp: الرقم "${b.whatsapp}" غير صحيح — اكتب رقم مصري بصيغة 201xxxxxxxxx بدون +.`);
    }
    if (!b.currencyLabel || typeof b.currencyLabel !== 'string') {
      errors.push('business.currencyLabel: رمز العملة (مثلاً "ج") مطلوب.');
    }
    if (Array.isArray(b.workingHours?.schedule)) {
      b.workingHours.schedule.forEach((slot, idx) => {
        if (typeof slot.day !== 'number' || slot.day < 0 || slot.day > 6) {
          errors.push(`business.workingHours.schedule[${idx}].day: لازم يكون رقم من 0 (الأحد) لـ 6 (السبت).`);
        }
        if (!/^[0-2]\d:[0-5]\d$/.test(String(slot.open || ''))) {
          errors.push(`business.workingHours.schedule[${idx}].open: وقت الفتح "${slot.open}" لازم يكون بصيغة HH:MM.`);
        }
        if (!/^[0-2]\d:[0-5]\d$/.test(String(slot.close || ''))) {
          errors.push(`business.workingHours.schedule[${idx}].close: وقت الغلق "${slot.close}" لازم يكون بصيغة HH:MM.`);
        }
      });
    }
  }

  // Sections order check
  if (config.sections !== undefined) {
    if (!Array.isArray(config.sections) || config.sections.length === 0) {
      errors.push('sections: لازم تكون مصفوفة فيها أسماء الأقسام.');
    } else {
      config.sections.forEach((sec, idx) => {
        if (!ALLOWED_SECTIONS.includes(sec)) {
          errors.push(`sections[${idx}]: اسم القسم "${sec}" غير معروف. المتاح: ${ALLOWED_SECTIONS.join('، ')}.`);
        }
      });
    }
  }

  // Theme checks
  const t = config.theme;
  if (t && typeof t === 'object') {
    if (!t.preset || typeof t.preset !== 'string') {
      errors.push('theme.preset: لازم تحدد اسم الثيم الفعّال.');
    } else if (!t.presets || !t.presets[t.preset]) {
      const available = Object.keys(t.presets || {}).join('، ') || 'لا يوجد';
      errors.push(`theme.preset: الثيم "${t.preset}" مش موجود جوه theme.presets. المتاح: ${available}.`);
    }
    Object.entries(t.presets || {}).forEach(([presetKey, preset]) => {
      if (preset.layout && !['editorial', 'street-bold', 'minimal-clean'].includes(preset.layout)) {
        errors.push(`theme.presets.${presetKey}.layout: القيمة "${preset.layout}" غير معروفة.`);
      }
      if (!['dark', 'light'].includes(preset.mode)) {
        errors.push(`theme.presets.${presetKey}.mode: لازم تكون "dark" أو "light".`);
      }
    });
  }

  // Hero checks
  if (config.hero && typeof config.hero === 'object') {
    if (!String(config.hero.headline || '').trim()) {
      errors.push('hero.headline: العنوان الرئيسي في الهيرو مطلوب.');
    }
    if (!String(config.hero.primaryCta || '').trim()) {
      errors.push('hero.primaryCta: نص الزر الرئيسي في الهيرو مطلوب.');
    }
  }

  // Menu checks
  const m = config.menu;
  if (m && typeof m === 'object') {
    if (!Array.isArray(m.categories) || m.categories.length === 0) {
      errors.push('menu.categories: لازم يكون فيه قسم واحد على الأقل.');
    }
    if (!Array.isArray(m.items) || m.items.length === 0) {
      errors.push('menu.items: لازم يكون فيه صنف أو خدمة واحدة على الأقل.');
    }
    const catIds = new Set((m.categories || []).map((c) => c.id));
    (m.items || []).forEach((item, idx) => {
      const label = item?.name ? `"${item.name}"` : `#${idx}`;
      if (!item.id) errors.push(`menu.items[${idx}].id: معرف الصنف ${label} مطلوب.`);
      if (!item.name) errors.push(`menu.items[${idx}].name: اسم الصنف رقم ${idx + 1} مطلوب.`);
      if (!catIds.has(item.categoryId)) {
        errors.push(`menu.items[${idx}].categoryId: الصنف ${label} مربوط بقسم غير موجود ("${item.categoryId}").`);
      }
      if (typeof item.price !== 'number' || Number.isNaN(item.price) || item.price < 0) {
        errors.push(`menu.items[${idx}].price: سعر الصنف ${label} لازم يكون رقم صحيح (مش نص!). القيمة الحالية: ${JSON.stringify(item.price)}`);
      }
      (item.sizes || []).forEach((s, si) => {
        if (typeof s.price !== 'number' || Number.isNaN(s.price) || s.price < 0) {
          errors.push(`menu.items[${idx}].sizes[${si}].price: سعر الحجم "${s.label}" في ${label} لازم يكون رقم (مش نص!).`);
        }
      });
      (item.addons || []).forEach((a, ai) => {
        if (typeof a.price !== 'number' || Number.isNaN(a.price) || a.price < 0) {
          errors.push(`menu.items[${idx}].addons[${ai}].price: سعر الإضافة "${a.label}" في ${label} لازم يكون رقم (مش نص!).`);
        }
      });
    });
  }

  // Offers & Promo codes checks
  if (config.offers && typeof config.offers === 'object') {
    (config.offers.combos || []).forEach((combo, idx) => {
      if (typeof combo.price !== 'number' || Number.isNaN(combo.price) || combo.price < 0) {
        errors.push(`offers.combos[${idx}].price: سعر العرض "${combo.name}" لازم يكون رقم (مش نص!).`);
      }
    });
    (config.offers.promoCodes || []).forEach((p, idx) => {
      if (!p.code) errors.push(`offers.promoCodes[${idx}].code: كود الخصم مطلوب.`);
      if (!['percent', 'fixed'].includes(p.type)) {
        errors.push(`offers.promoCodes[${idx}].type: نوع الخصم لازم يكون "percent" أو "fixed".`);
      }
      if (typeof p.value !== 'number' || Number.isNaN(p.value) || p.value < 0) {
        errors.push(`offers.promoCodes[${idx}].value: قيمة الكود "${p.code}" لازم تكون رقم.`);
      }
    });
  }

  // Delivery checks
  const d = config.delivery;
  if (d && typeof d === 'object') {
    if (typeof d.fee !== 'number' || Number.isNaN(d.fee) || d.fee < 0) {
      errors.push(`delivery.fee: رسوم التوصيل لازم تكون رقم (مش نص!). القيمة الحالية: ${JSON.stringify(d.fee)}`);
    }
    if (typeof d.freeOver !== 'number' || Number.isNaN(d.freeOver) || d.freeOver < 0) {
      errors.push(`delivery.freeOver: حد التوصيل المجاني لازم يكون رقم. القيمة الحالية: ${JSON.stringify(d.freeOver)}`);
    }
    if (typeof d.minOrder !== 'number' || Number.isNaN(d.minOrder) || d.minOrder < 0) {
      errors.push(`delivery.minOrder: أقل قيمة للطلب لازم تكون رقم. القيمة الحالية: ${JSON.stringify(d.minOrder)}`);
    }
    (d.zones || []).forEach((z, idx) => {
      if (!z.name) errors.push(`delivery.zones[${idx}].name: اسم المنطقة مطلوب.`);
      if (typeof z.fee !== 'number' || Number.isNaN(z.fee) || z.fee < 0) {
        errors.push(`delivery.zones[${idx}].fee: رسوم التوصيل لمنطقة "${z.name}" لازم تكون رقم (مش نص!).`);
      }
    });
  }

  // Booking checks (when mode === 'booking')
  if (b?.mode === 'booking') {
    if (!config.booking?.enabled) {
      errors.push('booking.enabled: لازم تكون true لما business.mode يكون "booking".');
    }
    if (!Array.isArray(config.booking?.availableSlots) || config.booking.availableSlots.length === 0) {
      errors.push('booking.availableSlots: ضيف مواعيد متاحة واحدة على الأقل في وضع الحجوزات.');
    }
  }

  // SEO checks
  if (config.seo && typeof config.seo === 'object') {
    if (!String(config.seo.title || '').trim()) {
      errors.push('seo.title: عنوان الصفحة في جوجل (SEO Title) مطلوب.');
    }
    if (!String(config.seo.description || '').trim()) {
      errors.push('seo.description: وصف الصفحة في جوجل (SEO Description) مطلوب.');
    }
  }

  return errors;
}

// CLI execution
const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  const target = process.argv[2] || 'config.json';
  const fullPath = path.resolve(process.cwd(), target);

  if (!fs.existsSync(fullPath)) {
    console.error(`❌ الملف غير موجود: ${target}`);
    process.exit(1);
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    console.error(`❌ خطأ في صياغة JSON داخل ${target}: ${err.message}`);
    process.exit(1);
  }

  const errors = validateConfig(parsed);
  if (errors.length === 0) {
    console.log(`✅ الملف "${target}" سليم وجاهز للتشغيل والنشر!`);
    process.exit(0);
  }

  console.error(`❌ تم العثور على ${errors.length} مشكلة في "${target}":\n`);
  errors.forEach((msg, idx) => {
    console.error(`  ${idx + 1}. ${msg}`);
  });
  process.exit(1);
}
