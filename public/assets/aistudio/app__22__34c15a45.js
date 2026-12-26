const STORAGE_KEY = 'smh_offer_template_config_v2';
let config;
let lang = 'ar';
let activeCategory = 'all';
let search = '';
let service = 'delivery';
let selectedItem = null;
let itemQuantity = 1;
let toastTimer;
const cart = new Map();
const $ = (selector) => document.querySelector(selector);
const isAr = () => lang === 'ar';
const word = (ar, en) => isAr() ? ar : en;
const itemText = (item, key) => isAr() ? (item[`${key}Ar`] ?? item[key]) : (item[`${key}En`] ?? item[key]);
const money = (value) => `${Number(value || 0).toLocaleString(isAr() ? 'ar-EG' : 'en-US')} ${isAr() ? config.brand.currencyAr : config.brand.currencyEn}`;
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);

const ui = {
  ar: {
    demoNotice: 'نموذج عرض تفاعلي من SMH · بيانات المطعم والأسعار تجريبية', back: 'العودة إلى SMH', navMenu: 'المنيو', navAbout: 'عن المطعم',
    stageMode: '01 / طريقة الاستلام', stageMenu: '02 / المنيو', stageCart: '03 / مراجعة الطلب', modeTitle: 'اختار طريقة الاستلام',
    modeHint: 'حدد التوصيل أو الاستلام من الفرع أو تناول الطلب على الطاولة.', menuTitle: 'اختار وجبتك', aboutKicker: 'وقيد · نموذج تجريبي', searchShortcut: 'Ctrl K',
    searchKicker: 'ابحث عن وجبتك', searchHint: 'اكتب اسم الطبق أو اختار قسم المنيو.', searchPlaceholder: 'مثال: كباب، كفتة، سلطة', clearSearch: 'مسح البحث',
    storyKicker: 'رحلة الطلب · 3 خطوات واضحة', storyTitle: 'من اختيار الطبق لمراجعة الطلب.', storyStamp: 'نموذج تمثيلي\nمشروع تجريبي',
    storyOneTag: 'تصفح المنيو', storyOneTitle: 'شوف الطبق<br>وتفاصيله.', sceneCredit: 'مشهد توضيحي · ليس صورة عميل',
    storyTwoTag: 'خصّص وجبتك', storyTwoTitle: 'حدد الحجم والإضافات،<br>وشوف السعر.', storyDishName: 'مشكل وقيد', storyDishDesc: 'اختار الحجم على مزاجك', storySizeSmall: 'صغير', storySizeLarge: 'كبير ✓', storyAdd: '+ سلطة بلدي　 + طحينة',
    storyThreeTag: 'راجع قبل الإرسال', storyThreeTitle: 'تأكد من التفاصيل<br>قبل تجهيز الرسالة.', storyChatName: 'طلب جديد', storyChatSub: 'اختياراتك مرتبة بوضوح', storyChatDish: 'مشكل وقيد · كبير', storyChatExtras: 'سلطة بلدي · طحينة', storyChatTotalLabel: 'الإجمالي', storyChatTotal: '٥٧٠ ج.م', storyChatCta: 'معاينة الرسالة ↗',
    storyFoot: 'الأسعار والأصناف في هذا العرض تجريبية، وإعداد الطلب النهائي حسب كل مطعم.',
    lightPhotoLabel: 'مشويات على الفحم', featureKicker: 'اختيارات وقيد', featureTitle: 'سفرتك تبدأ باللي بتحبه.',
    featureText: 'تصفح الأصناف، اختار الحجم والإضافات المتاحة، وراجع التفاصيل قبل تجهيز رسالة الطلب.', featureCta: 'شوف المنيو',
    designSwitchToLight: 'عرض التصميم الفاتح', designSwitchToDark: 'عرض التصميم الداكن',
    all: 'الكل', add: 'خصص الطبق', plain: 'أضف للسلة', empty: 'السلة لسه فاضية. اختار طبق وابدأ تكوين طلبك.',
    name: 'اسمك', address: 'العنوان بالتفصيل', table: 'رقم الطاولة', pickup: 'الفرع أو وقت الاستلام',
    placeholderAddress: 'الشارع، المنطقة، وأقرب علامة', placeholderTable: 'مثال: طاولة ٨', placeholderPickup: 'مثال: فرع سموحة · الساعة ٨',
    subtotal: 'المجموع', fee: 'رسوم التوصيل', total: 'الإجمالي', review: 'معاينة تفاصيل الطلب', send: 'جهّز رسالة واتساب', missing: 'كمّل بيانات الطلب المطلوبة الأول.',
    orderHead: 'طلب جديد من منيو المطعم', options: 'الاختيارات', required: 'اختيار مطلوب', optional: 'اختياري', choose: 'اختار',
    one: 'اختيار واحد', many: 'ممكن تختار أكتر من واحد', min: (n) => `اختار ${n} على الأقل`, max: (n) => `الحد الأقصى ${n} اختيارات`,
    noResults: 'مفيش أصناف مطابقة. جرّب كلمة تانية أو امسح البحث.', items: (n) => `${n} أصناف في المنيو`, added: 'اتضاف للسلة',
    about: 'هذا نموذج توضيحي. يتم إعداد المنيو والأسعار وطرق الطلب وفق تفاصيل كل مطعم.',
    delivery: 'توصيل للبيت', pickupMode: 'استلام من الفرع', tableMode: 'على الطاولة', deliveryHint: 'أضف عنوان التوصيل', pickupHint: 'حدد الفرع أو وقت الاستلام', tableHint: 'أدخل رقم الطاولة',
    deliveryLabel: 'العنوان', tableLabel: 'رقم الطاولة', pickupLabel: 'تفاصيل الاستلام', customer: 'اسم العميل', note: 'ملاحظة',
    footnote: 'الرسالة المجهزة لا تعني أن المطعم استلم الطلب. رقم واتساب النموذج تجريبي.', feeZero: 'بدون رسوم توصيل',
  },
  en: {
    demoNotice: 'Interactive SMH demo · restaurant details and prices are illustrative', back: 'Back to SMH', navMenu: 'Menu', navAbout: 'About',
    stageMode: '01 / SERVICE METHOD', stageMenu: '02 / MENU', stageCart: '03 / REVIEW ORDER', modeTitle: 'Choose how to receive your order',
    modeHint: 'Select delivery, pickup, or dining at the table.', menuTitle: 'Choose your meal', aboutKicker: 'Waqid · illustrative demo', searchShortcut: 'Ctrl K',
    searchKicker: 'Find your meal', searchHint: 'Search by dish name or browse a menu category.', searchPlaceholder: 'For example: kebab, kofta, salad', clearSearch: 'Clear search',
    storyKicker: 'ORDER JOURNEY · 3 CLEAR STEPS', storyTitle: 'From choosing a dish to reviewing the order.', storyStamp: 'ILLUSTRATIVE\nDEMO SCENE',
    storyOneTag: 'Browse the menu', storyOneTitle: 'See the dish<br>and its details.', sceneCredit: 'Illustrative scene · not a client photo',
    storyTwoTag: 'Customize your meal', storyTwoTitle: 'Choose a size and extras.<br>See the price.', storyDishName: 'Waqid Grill Mix', storyDishDesc: 'Choose the size you want', storySizeSmall: 'Small', storySizeLarge: 'Large ✓', storyAdd: '+ Egyptian salad　 + Tahini',
    storyThreeTag: 'Review before sending', storyThreeTitle: 'Check the details<br>before preparing a message.', storyChatName: 'New order', storyChatSub: 'Your choices, clearly listed', storyChatDish: 'Waqid Grill Mix · Large', storyChatExtras: 'Egyptian salad · Tahini', storyChatTotalLabel: 'Total', storyChatTotal: '570 EGP', storyChatCta: 'Review message ↗',
    storyFoot: 'Menu items and prices in this demo are illustrative; the final order setup depends on each restaurant.',
    lightPhotoLabel: 'Charcoal grilled', featureKicker: 'Waqid favourites', featureTitle: 'Start with what you love.',
    featureText: 'Browse the menu, choose available sizes and extras, then review the details before preparing your order message.', featureCta: 'Browse the menu',
    designSwitchToLight: 'View light design', designSwitchToDark: 'View dark design',
    all: 'All', add: 'Customize', plain: 'Add to cart', empty: 'Your cart is empty. Choose a dish to start your order.',
    name: 'Your name', address: 'Delivery address', table: 'Table number', pickup: 'Branch or pickup time',
    placeholderAddress: 'Street, area, and a nearby landmark', placeholderTable: 'For example: Table 8', placeholderPickup: 'For example: Smouha branch · 8 PM',
    subtotal: 'Subtotal', fee: 'Delivery fee', total: 'Total', review: 'Review order details', send: 'Prepare WhatsApp message', missing: 'Complete the required order details first.',
    orderHead: 'New order from restaurant menu', options: 'Options', required: 'Required choice', optional: 'Optional', choose: 'Choose',
    one: 'Choose one', many: 'Choose any that you like', min: (n) => `Choose at least ${n}`, max: (n) => `Choose up to ${n}`,
    noResults: 'No matching dishes. Try another term or clear the search.', items: (n) => `${n} items on the menu`, added: 'Added to cart',
    about: 'This is an illustrative demo. Menu items, prices, and order methods are configured for each restaurant.',
    delivery: 'Delivery', pickupMode: 'Pickup', tableMode: 'At the table', deliveryHint: 'Add your delivery address', pickupHint: 'Choose a branch or pickup time', tableHint: 'Enter your table number',
    deliveryLabel: 'Address', tableLabel: 'Table number', pickupLabel: 'Pickup details', customer: 'Customer name', note: 'Note',
    footnote: 'Preparing a message does not confirm that the restaurant received the order. This demo uses a test WhatsApp number.', feeZero: 'No delivery fee',
  }
};

function getWord(key) { return ui[lang][key]; }
function getMode(id) { return (config.serviceModes || []).find((mode) => mode.id === id && mode.enabled); }
function getModeName(mode) { return isAr() ? mode.nameAr : mode.nameEn; }
function selectedChoices(item, container = $('#dialogOptions')) {
  const result = {};
  for (const group of (item.options || [])) {
    const checked = [...container.querySelectorAll(`[data-group="${CSS.escape(group.id)}"]:checked`)];
    result[group.id] = checked.map((input) => input.value);
  }
  return result;
}
function choiceFor(item, groupId, choiceId) {
  return item.options?.find((group) => group.id === groupId)?.choices?.find((choice) => choice.id === choiceId);
}
function unitPrice(item, selections) {
  let total = Number(item.price || 0);
  for (const group of (item.options || [])) {
    const choices = (selections[group.id] || []).map((choiceId) => choiceFor(item, group.id, choiceId)).filter(Boolean);
    if (group.priceMode === 'replace' && choices.length) total = Number(choices[0].price || 0);
    else for (const choice of choices) total += Number(choice.price || 0);
  }
  return total;
}
function selectionsSummary(item, selections) {
  const parts = [];
  for (const group of (item.options || [])) {
    const values = (selections[group.id] || []).map((id) => choiceFor(item, group.id, id)).filter(Boolean).map((choice) => itemText(choice, 'name'));
    if (values.length) parts.push(`${itemText(group, 'name')}: ${values.join(word('، ', ', '))}`);
  }
  return parts;
}
function applyTheme() {
  const brand = config.brand;
  const root = document.documentElement;
  if (brand.primaryColor) root.style.setProperty('--brand', brand.primaryColor);
  if (brand.bgColor) root.style.setProperty('--bg', brand.bgColor);
  if (brand.surfaceColor) root.style.setProperty('--surface', brand.surfaceColor);
}
function setupBrand() {
  const b = config.brand;
  document.title = `${isAr() ? b.nameAr : b.nameEn} — ${word('منيو وطلب مباشر', 'Menu & Direct Ordering')}`;
  document.documentElement.lang = lang;
  document.documentElement.dir = isAr() ? 'rtl' : 'ltr';
  $('#brandName').textContent = isAr() ? b.nameAr : b.nameEn;
  $('#brandType').textContent = isAr() ? b.typeAr : b.typeEn;
  $('#brandMark').textContent = (isAr() ? b.nameAr : b.nameEn).trim().slice(0, 1);
  $('#heroImg').src = b.heroImage;
  $('#heroImg').alt = isAr() ? `صورة طعام من ${b.nameAr}` : `Food at ${b.nameEn}`;
  $('#heroEyebrow').textContent = isAr() ? b.heroEyebrowAr : b.heroEyebrowEn;
  $('#heroTitle').innerHTML = escapeHTML(isAr() ? b.nameAr : b.nameEn) + `<br>${escapeHTML(isAr() ? b.heroHeadlineAr : b.heroHeadlineEn)}`;
  $('#heroTagline').textContent = isAr() ? b.taglineAr : b.taglineEn;
  const lightPhotoLabel = document.getElementById('lightPhotoLabel');
  if (lightPhotoLabel) lightPhotoLabel.textContent = getWord('lightPhotoLabel');
  const featureKicker = document.getElementById('featureKicker');
  if (featureKicker) featureKicker.textContent = getWord('featureKicker');
  const featureTitle = document.getElementById('featureTitle');
  if (featureTitle) featureTitle.textContent = getWord('featureTitle');
  const featureText = document.getElementById('featureText');
  if (featureText) featureText.textContent = getWord('featureText');
  const featureCta = document.getElementById('featureCta');
  if (featureCta) featureCta.innerHTML = `${getWord('featureCta')} <span aria-hidden="true">${isAr() ? '←' : '→'}</span>`;
  $('#heroCta').innerHTML = `${word('اكتشف المنيو', 'Explore the menu')} <span aria-hidden="true">${isAr() ? '←' : '→'}</span>`;
  const designSwitch = $('#designSwitch');
  if (designSwitch) designSwitch.textContent = document.documentElement.classList.contains('design-light') ? getWord('designSwitchToDark') : getWord('designSwitchToLight');
  $('#heroNote').textContent = config.demo ? word('نموذج مطعم توضيحي · لا توجد طلبات حقيقية', 'Illustrative restaurant demo · no real orders') : word('اطلب مباشرة من المطعم', 'Order directly from the restaurant');
  $('#demoBanner').hidden = !config.demo;
  if ($('#demoStory')) $('#demoStory').hidden = !config.demo;
  $('#about').hidden = !config.demo && !(isAr() ? b.aboutAr : b.aboutEn);
  $('#aboutText').textContent = config.demo ? getWord('about') : (isAr() ? b.aboutAr : b.aboutEn) || '';
  if ($('#demoStory')) {
    $('#storyKicker').textContent = getWord('storyKicker');
    $('#storyTitle').textContent = getWord('storyTitle');
    $('#storyStamp').innerHTML = escapeHTML(getWord('storyStamp')).replace(/\n/g, '<br>');
    for (const id of ['storyOneTag','sceneCredit','storyTwoTag','storyDishName','storyDishDesc','storySizeSmall','storySizeLarge','storyAdd','storyThreeTag','storyChatName','storyChatSub','storyChatDish','storyChatExtras','storyChatTotalLabel','storyChatTotal','storyChatCta','storyFoot']) document.getElementById(id).textContent = getWord(id);
    $('#storyOneTitle').innerHTML = getWord('storyOneTitle');
    $('#storyTwoTitle').innerHTML = getWord('storyTwoTitle');
    $('#storyThreeTitle').innerHTML = getWord('storyThreeTitle');
    document.querySelector('.story-scene > img').alt = word('مشهد توضيحي لزبونين يتصفّحان منيو على الهاتف داخل مطعم', 'Illustrative scene of two diners browsing a restaurant menu on a phone');
  }
  $('#langBtn').textContent = isAr() ? 'EN' : 'عربي';
  $('#langBtn').setAttribute('aria-label', word('التبديل إلى الإنجليزية', 'Switch to Arabic'));
  $('#demoNotice').textContent = getWord('demoNotice');
  $('#backLink').textContent = getWord('back');
  $('#navMenu').textContent = getWord('navMenu');
  $('#navAbout').textContent = getWord('navAbout');
  $('#mainNav').setAttribute('aria-label', word('التنقل الرئيسي', 'Main navigation'));
  $('#stageMode').textContent = getWord('stageMode');
  $('#stageMenu').textContent = getWord('stageMenu');
  $('#stageCart').textContent = getWord('stageCart');
  $('#modeTitle').textContent = getWord('modeTitle');
  $('#modeHint').textContent = getWord('modeHint');
  $('#menuTitle').textContent = getWord('menuTitle');
  $('#aboutKicker').textContent = config.demo ? getWord('aboutKicker') : (isAr() ? 'عن المطعم' : 'About the restaurant');
  $('#serviceModes').setAttribute('aria-label', word('طريقة الطلب', 'Order method'));
  $('#catRow').setAttribute('aria-label', word('أقسام المنيو', 'Menu categories'));
  $('#searchInput').placeholder = getWord('searchPlaceholder');
  $('#searchInput').setAttribute('aria-label', word('البحث في المنيو', 'Search the menu'));
  if ($('#searchKicker')) $('#searchKicker').textContent = getWord('searchKicker');
  if ($('#searchHint')) $('#searchHint').textContent = getWord('searchHint');
  if ($('#clearSearch')) $('#clearSearch').setAttribute('aria-label', getWord('clearSearch'));
  $('#cartTitle').textContent = word('السلة', 'Your order');
  $('#messageSummary').textContent = getWord('review');
  $('#cartFootnote').textContent = config.demo ? getWord('footnote') : word('رسالة واتساب المجهزة لا تؤكد أن المطعم استلم الطلب.', 'A prepared WhatsApp message does not confirm the restaurant received the order.');
  $('#subtotalLabel').textContent = getWord('subtotal');
  $('#feeLabel').textContent = getWord('fee');
  $('#totalLabel').textContent = getWord('total');
  $('#waBtn').textContent = getWord('send');
  $('.search-field kbd').textContent = getWord('searchShortcut');
  $('#itemNoteLabel').firstChild.textContent = `${word('تعليمات خاصة (اختياري)', 'Special instructions (optional)')} `;
  $('#itemNote').placeholder = word('مثال: من غير بصل', 'For example: no onions');
  $('.dialog-close').setAttribute('aria-label', word('إغلاق', 'Close'));
  $('#quantityControl').setAttribute('aria-label', word('الكمية', 'Quantity'));
  $('#qtyDown').setAttribute('aria-label', word('تقليل الكمية', 'Decrease quantity'));
  $('#qtyUp').setAttribute('aria-label', word('زيادة الكمية', 'Increase quantity'));
  $('#confirmLabel').textContent = word('أضف للسلة', 'Add to cart');
}
function renderModes() {
  const host = $('#serviceModes');
  host.replaceChildren();
  const icon = { delivery: '↗', pickup: '⌂', table: '▤' };
  for (const mode of (config.serviceModes || []).filter((value) => value.enabled)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'service-mode';
    button.setAttribute('aria-pressed', String(service === mode.id));
    const name = getModeName(mode);
    const hint = isAr() ? mode.hintAr : mode.hintEn;
    button.innerHTML = `<span class="mode-icon" aria-hidden="true">${icon[mode.id] || '•'}</span><span><b>${escapeHTML(name)}</b><small>${escapeHTML(hint)}</small></span>`;
    button.addEventListener('click', () => { if (service !== mode.id) $('#custAddr').value = ''; service = mode.id; renderModes(); renderCart(); });
    host.append(button);
  }
}
function renderCategories() {
  const categories = [...new Set(config.offers.map((item) => isAr() ? item.catAr : item.catEn))];
  const host = $('#catRow');
  host.replaceChildren();
  for (const [id, name] of [['all', getWord('all')], ...categories.map((name) => [name, name])]) {
    const button = document.createElement('button');
    const representative = id === 'all' ? config.offers[0] : config.offers.find((item) => (isAr() ? item.catAr : item.catEn) === id);
    button.type = 'button'; button.className = 'category-button';
    if (representative?.image) {
      const image = document.createElement('img'); image.src = representative.image; image.alt = ''; image.setAttribute('aria-hidden', 'true');
      button.append(image);
    }
    const label = document.createElement('span'); label.textContent = name; button.append(label);
    button.setAttribute('aria-pressed', String(activeCategory === id));
    button.addEventListener('click', () => { activeCategory = id; renderCategories(); renderMenu(); });
    host.append(button);
  }
}
function startingPrice(item) {
  let price = Number(item.price || 0);
  const required = (item.options || []).filter((value) => value.required);
  const replaceGroup = required.find((group) => group.priceMode === 'replace');
  if (replaceGroup) price = 0;
  for (const group of required) {
    const choices = [...(group.choices || [])].map((choice) => Number(choice.price || 0)).sort((a, b) => a - b);
    const min = Number(group.min ?? 1);
    if (group.priceMode === 'replace') price += choices[0] || 0;
    else price += choices.slice(0, min).reduce((sum, value) => sum + value, 0);
  }
  return price;
}
function renderMenu() {
  const query = search.trim().toLocaleLowerCase(isAr() ? 'ar-EG' : 'en');
  if ($('#clearSearch')) $('#clearSearch').hidden = !search;
  const filtered = config.offers.filter((item) => {
    const name = itemText(item, 'title').toLocaleLowerCase(isAr() ? 'ar-EG' : 'en');
    const desc = itemText(item, 'desc').toLocaleLowerCase(isAr() ? 'ar-EG' : 'en');
    const category = isAr() ? item.catAr : item.catEn;
    return (activeCategory === 'all' || activeCategory === category) && (!query || `${name} ${desc} ${category}`.toLocaleLowerCase(isAr() ? 'ar-EG' : 'en').includes(query));
  });
  $('#menuCount').textContent = getWord('items')(filtered.length);
  const grid = $('#menuGrid'); grid.replaceChildren();
  if (!filtered.length) { const empty = document.createElement('p'); empty.className = 'empty-state'; empty.textContent = getWord('noResults'); grid.append(empty); return; }
  for (const item of filtered) {
    const card = document.createElement('article'); card.className = 'item-card';
    const image = document.createElement('img'); image.src = item.image; image.alt = itemText(item, 'title'); image.loading = 'lazy';
    const body = document.createElement('div'); body.className = 'item-body';
    const title = document.createElement('h3'); title.textContent = itemText(item, 'title');
    const desc = document.createElement('p'); desc.textContent = itemText(item, 'desc');
    const foot = document.createElement('div'); foot.className = 'item-foot';
    const price = document.createElement('span'); price.className = 'price';
    const low = startingPrice(item);
    price.innerHTML = item.options?.length ? `${escapeHTML(money(low))} <small>${word('يبدأ من', 'from')}</small>` : escapeHTML(money(low));
    const button = document.createElement('button'); button.type = 'button'; button.className = 'item-button'; button.textContent = item.options?.length ? getWord('add') : getWord('plain');
    button.addEventListener('click', () => openItem(item));
    foot.append(price, button); body.append(title, desc, foot); card.append(image, body); grid.append(card);
  }
}
function openItem(item) {
  selectedItem = item; itemQuantity = 1;
  $('#dialogImg').src = item.image; $('#dialogImg').alt = itemText(item, 'title');
  $('#dialogCategory').textContent = isAr() ? item.catAr : item.catEn;
  $('#dialogTitle').textContent = itemText(item, 'title');
  $('#dialogDesc').textContent = itemText(item, 'desc');
  $('#itemQty').textContent = new Intl.NumberFormat(isAr() ? 'ar-EG' : 'en').format(itemQuantity);
  $('#itemNote').value = ''; $('#dialogError').textContent = '';
  const host = $('#dialogOptions'); host.replaceChildren();
  for (const group of (item.options || [])) {
    const section = document.createElement('fieldset'); section.className = 'option-group'; section.style.border = '0'; section.style.padding = '0'; section.style.marginInline = '0';
    const heading = document.createElement('legend'); heading.className = 'option-heading'; heading.style.width = '100%';
    const title = itemText(group, 'name'); const required = group.required ? getWord('required') : getWord('optional');
    heading.innerHTML = `<span>${escapeHTML(title)}</span><small>${escapeHTML(required)} · ${group.type === 'multiple' ? escapeHTML(getWord('many')) : escapeHTML(getWord('one'))}</small>`;
    const list = document.createElement('div'); list.className = 'option-list';
    for (const choice of group.choices || []) {
      const label = document.createElement('label'); label.className = 'option-row';
      const left = document.createElement('span'); left.className = 'option-label';
      const input = document.createElement('input'); input.type = group.type === 'multiple' ? 'checkbox' : 'radio'; input.name = `option-${group.id}`; input.value = choice.id; input.dataset.group = group.id;
      const name = document.createElement('span'); name.textContent = itemText(choice, 'name'); left.append(input, name);
      const price = document.createElement('span'); price.className = 'option-price'; price.textContent = money(choice.price);
      label.append(left, price); list.append(label);
    }
    section.append(heading, list); host.append(section);
  }
  updateDialogPrice();
  $('#itemDialog').showModal();
}
function validateItem(selections) {
  for (const group of (selectedItem.options || [])) {
    const count = (selections[group.id] || []).length;
    const min = Number(group.min ?? (group.required ? 1 : 0));
    const max = Number(group.max ?? Infinity);
    if (count < min) return isAr() ? `${getWord('min')(min)} في «${group.nameAr}».` : `${getWord('min')(min)} for “${group.nameEn}”.`;
    if (count > max) return isAr() ? `${getWord('max')(max)} في «${group.nameAr}».` : `${getWord('max')(max)} for “${group.nameEn}”.`;
  }
  return '';
}
function updateDialogPrice() {
  if (!selectedItem) return;
  const selections = selectedChoices(selectedItem);
  $('#dialogPrice').textContent = money(unitPrice(selectedItem, selections) * itemQuantity);
  $('#itemQty').textContent = new Intl.NumberFormat(isAr() ? 'ar-EG' : 'en').format(itemQuantity);
}
function cartKey(item, selections, note) { return `${item.id}|${JSON.stringify(selections)}|${note.trim()}`; }
function addItem() {
  const selections = selectedChoices(selectedItem); const error = validateItem(selections);
  if (error) { $('#dialogError').textContent = error; return; }
  const note = $('#itemNote').value.trim(); const key = cartKey(selectedItem, selections, note);
  const existing = cart.get(key);
  if (existing) existing.quantity += itemQuantity;
  else cart.set(key, { key, item: selectedItem, selections, note, quantity: itemQuantity, unitPrice: unitPrice(selectedItem, selections) });
  $('#itemDialog').close(); renderCart(); showToast(getWord('added'));
}
function cartTotal() {
  let subtotal = 0; let count = 0;
  for (const line of cart.values()) { subtotal += line.unitPrice * line.quantity; count += line.quantity; }
  const mode = getMode(service); const fee = mode && service === 'delivery' && count ? Number(mode.fee || 0) : 0;
  return { subtotal, fee, total: subtotal + fee, count };
}
function renderCart() {
  const host = $('#cartItems'); host.replaceChildren();
  const totals = cartTotal(); $('#cartBox').classList.toggle('has-items', totals.count > 0);
  if (!cart.size) { const empty = document.createElement('div'); empty.className = 'cart-empty'; empty.textContent = getWord('empty'); host.append(empty); }
  for (const line of cart.values()) {
    const row = document.createElement('div'); row.className = 'cart-row';
    const top = document.createElement('div'); top.className = 'cart-row-top';
    const name = document.createElement('span'); name.textContent = itemText(line.item, 'title');
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'qty-btn'; remove.textContent = '×'; remove.setAttribute('aria-label', word('حذف', 'Remove')); remove.addEventListener('click', () => { cart.delete(line.key); renderCart(); });
    top.append(name, remove);
    const details = document.createElement('div'); details.className = 'cart-row-detail'; details.textContent = [...selectionsSummary(line.item, line.selections), ...(line.note ? [`${getWord('note')}: ${line.note}`] : [])].join(' · ');
    const bottom = document.createElement('div'); bottom.className = 'cart-row-bottom';
    const qty = document.createElement('span'); qty.className = 'qty-grp';
    const down = document.createElement('button'); down.type = 'button'; down.className = 'qty-btn'; down.textContent = '−'; down.setAttribute('aria-label', word('تقليل الكمية', 'Decrease quantity'));
    const count = document.createElement('b'); count.textContent = new Intl.NumberFormat(isAr() ? 'ar-EG' : 'en').format(line.quantity);
    const up = document.createElement('button'); up.type = 'button'; up.className = 'qty-btn'; up.textContent = '+'; up.setAttribute('aria-label', word('زيادة الكمية', 'Increase quantity'));
    down.addEventListener('click', () => { if (line.quantity <= 1) cart.delete(line.key); else line.quantity--; renderCart(); });
    up.addEventListener('click', () => { line.quantity++; renderCart(); });
    qty.append(down, count, up);
    const price = document.createElement('span'); price.className = 'cart-line-total'; price.textContent = money(line.unitPrice * line.quantity);
    bottom.append(qty, price); row.append(top, details, bottom); host.append(row);
  }
  $('#cartCount').textContent = new Intl.NumberFormat(isAr() ? 'ar-EG' : 'en').format(totals.count);
  $('#cartSubtotal').textContent = money(totals.subtotal); $('#cartFee').textContent = totals.fee ? money(totals.fee) : getWord('feeZero'); $('#cartTotal').textContent = money(totals.total);
  const destination = $('#custAddr'); const mode = getMode(service);
  $('#customerLabel').firstChild.textContent = `${getWord('name')} `;
  const fieldText = service === 'delivery' ? getWord('deliveryLabel') : service === 'table' ? getWord('tableLabel') : getWord('pickupLabel');
  const fieldPlaceholder = service === 'delivery' ? getWord('placeholderAddress') : service === 'table' ? getWord('placeholderTable') : getWord('placeholderPickup');
  $('#destinationLabel').firstChild.textContent = `${fieldText} `; destination.placeholder = fieldPlaceholder;
  $('#destinationLabel').hidden = service === 'pickup' && !mode?.requireDetails;
  const name = $('#custName').value.trim(); const details = destination.value.trim();
  const phoneOkay = /^\d{8,16}$/.test(String(config.brand.whatsapp || '').replace(/\D/g, ''));
  const valid = totals.count > 0 && name.length > 1 && (service === 'pickup' || details.length > (service === 'table' ? 0 : 7)) && phoneOkay;
  const message = buildMessage(totals, name, details);
  $('#waPreview').textContent = message;
  const link = $('#waBtn');
  link.href = valid ? `https://wa.me/${String(config.brand.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(message)}` : '#';
  link.setAttribute('aria-disabled', String(!valid));
  link.onclick = (event) => { if (!valid) { event.preventDefault(); showToast(getWord('missing')); } };
}
function buildMessage(totals, name, details) {
  const mode = getMode(service); const lines = [getWord('orderHead'), `${getWord('customer')}: ${name || '—'}`, `${word('طريقة الطلب', 'Service')}: ${mode ? getModeName(mode) : service}`];
  if (details && service !== 'pickup') lines.push(`${service === 'table' ? getWord('tableLabel') : getWord('deliveryLabel')}: ${details}`);
  else if (details) lines.push(`${getWord('pickupLabel')}: ${details}`);
  lines.push('', word('الأصناف:', 'Items:'));
  for (const line of cart.values()) {
    lines.push(`• ${itemText(line.item, 'title')} × ${line.quantity} — ${money(line.unitPrice * line.quantity)}`);
    for (const part of selectionsSummary(line.item, line.selections)) lines.push(`  ${part}`);
    if (line.note) lines.push(`  ${getWord('note')}: ${line.note}`);
  }
  lines.push('', `${getWord('subtotal')}: ${money(totals.subtotal)}`);
  if (service === 'delivery') lines.push(`${getWord('fee')}: ${money(totals.fee)}`);
  lines.push(`${getWord('total')}: ${money(totals.total)}`);
  return lines.join('\n');
}
function showToast(message) {
  const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}
async function loadConfig() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) { try { return JSON.parse(stored); } catch { localStorage.removeItem(STORAGE_KEY); } }
  const response = await fetch('config.json');
  if (!response.ok) throw new Error('Unable to load restaurant template configuration.');
  return response.json();
}
function bindEvents() {
  $('#langBtn').addEventListener('click', () => { lang = isAr() ? 'en' : 'ar'; renderAll(); });
  $('#searchInput').addEventListener('input', (event) => { search = event.target.value; renderMenu(); });
  if ($('#clearSearch')) $('#clearSearch').addEventListener('click', () => { search = ''; $('#searchInput').value = ''; renderMenu(); $('#searchInput').focus(); });
  $('#custName').addEventListener('input', renderCart);
  $('#custAddr').addEventListener('input', renderCart);
  $('#qtyDown').addEventListener('click', () => { itemQuantity = Math.max(1, itemQuantity - 1); updateDialogPrice(); });
  $('#qtyUp').addEventListener('click', () => { itemQuantity = Math.min(99, itemQuantity + 1); updateDialogPrice(); });
  $('#dialogOptions').addEventListener('change', () => { $('#dialogError').textContent = ''; updateDialogPrice(); });
  $('#confirmItem').addEventListener('click', addItem);
  $('#itemDialog').addEventListener('close', () => { selectedItem = null; });
  $('#searchInput').addEventListener('keydown', (event) => { if (event.key === 'Escape') { event.target.value = ''; search = ''; renderMenu(); } });
  document.addEventListener('keydown', (event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); $('#searchInput').focus(); } });
}
function renderAll() { applyTheme(); setupBrand(); renderModes(); renderCategories(); renderMenu(); renderCart(); }

try {
  config = await loadConfig();
  if (!config.brand || !Array.isArray(config.offers) || !Array.isArray(config.serviceModes)) throw new Error('Invalid config shape.');
  if (!getMode(service)) service = config.serviceModes.find((mode) => mode.enabled)?.id || '';
  bindEvents(); renderAll();
} catch (error) {
  console.error(error);
  document.body.innerHTML = '<main style="max-width:700px;margin:12vh auto;padding:24px;font:16px/1.7 system-ui;color:#fff;background:#111"><h1>تعذر تحميل بيانات المعاينة</h1><p>راجع ملف config.json وتأكد من صحة إعدادات المطعم.</p></main>';
}
