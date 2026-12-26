/* نص الليل — demo crepe menu. Vanilla JS, no build step, no dependencies.
   Flow: menu -> cart -> details -> review -> WhatsApp message. */

const DISHES = [
    { id: 'chicken', name: 'كريب فراخ بانيه', desc: 'فراخ مقرمشة وجبنة سايحة وصوص توم', price: 95, cat: 'savory', photo: 'images/chicken.jpg', badge: 'الأكثر طلبًا' },
    { id: 'sausage', name: 'كريب سجق وبطاطس', desc: 'سجق بلدي محمر وبطاطس وصوص حار', price: 85, cat: 'savory', photo: 'images/sausage.jpg' },
    { id: 'beef', name: 'كريب بيف شيدر', desc: 'لحمة مفرومة وصوص شيدر وسماق', price: 120, cat: 'savory', photo: 'images/beef.jpg' },
    { id: 'romy', name: 'كريب رومي بسطرمة', desc: 'رومي قديم وبسطرمة وشوية فلفل', price: 110, cat: 'savory', photo: 'images/romy.jpg', soldOut: true },
    { id: 'nutella', name: 'كريب نوتيلا', desc: 'نوتيلا سخنة وبندق مفروم', price: 90, cat: 'sweet', photo: 'images/nutella.jpg' },
    { id: 'lotus', name: 'كريب لوتس', desc: 'صوص لوتس وبيسكوف مكسر', price: 95, cat: 'sweet', photo: 'images/lotus.jpg', badge: 'جديد' },
    { id: 'strawberry', name: 'كريب فراولة وقشطة', desc: 'قشطة بلدي وفراولة طازة', price: 85, cat: 'sweet', photo: 'images/strawberry.jpg' },
    { id: 'banana', name: 'كريب موز وشوكولاتة', desc: 'موز وشوكولاتة سايحة', price: 80, cat: 'sweet', photo: 'images/banana.jpg' },
    { id: 'fries', name: 'بطاطس بالجبنة', desc: 'بطاطس مقرمشة وصوص شيدر', price: 55, cat: 'extras', photo: 'images/fries.jpg' },
    { id: 'shake', name: 'ميلك شيك أوريو', desc: 'ميلك شيك تقيل بالأوريو', price: 65, cat: 'extras', photo: 'images/shake.jpg' }
];

const TABS = [
    { id: 'all', label: 'الكل' },
    { id: 'savory', label: 'حادق' },
    { id: 'sweet', label: 'حلو' },
    { id: 'extras', label: 'معاه' }
];

const DELIVERY_FEE = 25;
const FREE_DELIVERY_FROM = 350;
const TEST_NUMBER = '201000000000'; // demo number, not a real restaurant

const state = {
    screen: 'menu',
    cat: 'all',
    lines: [], // { dishId, qty, note, noteOpen }
    mode: 'delivery', // or 'pickup'
    payment: 'cash', // or 'instapay'
    name: '',
    address: '',
    table: new URLSearchParams(location.search).get('table') || '',
    note: '',
    errors: {}
};

const app = document.getElementById('app');
const dishById = (id) => DISHES.find((d) => d.id === id);
const money = (n) => `${n} ج.م`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- derived values ---------- */
const count = () => state.lines.reduce((n, l) => n + l.qty, 0);
const subtotal = () => state.lines.reduce((n, l) => n + l.qty * dishById(l.dishId).price, 0);
const delivery = () => (state.mode === 'delivery' && subtotal() > 0 && subtotal() < FREE_DELIVERY_FROM ? DELIVERY_FEE : 0);
const total = () => subtotal() + delivery();

function isOpenNow() {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour').value);
    const m = Number(parts.find((p) => p.type === 'minute').value);
    const t = h + m / 60;
    return t >= 16 || t < 3; // 4pm to 3am
}

function orderMessage() {
    const rows = state.lines.map((l) => {
        const d = dishById(l.dishId);
        const head = `${l.qty} × ${d.name} = ${money(l.qty * d.price)}`;
        return l.note.trim() ? `${head}\n   ملاحظة: ${l.note.trim()}` : head;
    });
    const out = ['طلب جديد - نص الليل (نموذج تجريبي)', ''];
    out.push(`الاسم: ${state.name.trim() || '-'}`);
    out.push(`نوع الطلب: ${state.mode === 'delivery' ? 'توصيل' : 'استلام من الفرع'}`);
    if (state.mode === 'delivery') out.push(`العنوان: ${state.address.trim() || '-'}`);
    if (state.mode === 'pickup' && state.table.trim()) out.push(`رقم الترابيزة: ${state.table.trim()}`);
    out.push(`الدفع: ${state.payment === 'cash' ? 'كاش عند التسليم' : 'إنستاباي'}`);
    if (state.note.trim()) out.push(`ملاحظة على الطلب: ${state.note.trim()}`);
    out.push('', 'الأصناف:', ...rows, '');
    out.push(`المجموع الفرعي: ${money(subtotal())}`);
    if (state.mode === 'delivery') out.push(`التوصيل: ${delivery() === 0 ? 'مجانًا' : money(delivery())}`);
    out.push(`الإجمالي: ${money(total())}`);
    out.push('', `الرقم ${TEST_NUMBER} رقم تجريبي للنموذج`);
    return out.join('\n');
}

/* ---------- pieces ---------- */
function cartChip() {
    if (!count()) return '';
    return `<button type="button" class="nl-chip" data-action="go-cart">
        <span class="nl-chip-count">${count()}</span>
        <span class="nl-chip-text">السلة</span>
        <span class="nl-chip-total">${money(subtotal())}</span>
    </button>`;
}

function header() {
    return `<header class="nl-top">
        <div class="nl-brand">
            <h1 class="nl-wordmark">نص الليل</h1>
            <span class="nl-latin">NOS EL LEIL</span>
        </div>
        ${cartChip()}
    </header>`;
}

function stepper(line, size) {
    const d = dishById(line.dishId);
    return `<div class="nl-qty nl-qty--${size}">
        <button type="button" class="nl-qty-btn" data-action="plus" data-dish="${d.id}" aria-label="زود ${esc(d.name)}">+</button>
        <span class="nl-qty-n">${line.qty}</span>
        <button type="button" class="nl-qty-btn" data-action="minus" data-dish="${d.id}" aria-label="قلل ${esc(d.name)}">−</button>
    </div>`;
}

function dishCard(dish) {
    const line = state.lines.find((l) => l.dishId === dish.id);
    const badge = dish.badge && !dish.soldOut ? `<span class="nl-badge ${dish.badge === 'جديد' ? 'is-new' : ''}">${dish.badge}</span>` : '';
    const out = dish.soldOut ? '<span class="nl-out">خلص النهارده</span>' : '';
    const foot = dish.soldOut
        ? `<span class="nl-out-note">نرجّعه بكرة</span>`
        : line
        ? stepper(line, 'sm')
        : `<button type="button" class="nl-add" data-action="add" data-dish="${dish.id}" aria-label="ضيف ${esc(dish.name)} للسلة">+</button>`;
    return `<article class="nl-dish ${dish.soldOut ? 'is-out' : ''}" data-dish="${dish.id}">
        <div class="nl-shot">
            <img src="${dish.photo}" alt="${esc(dish.name)}" loading="lazy">
            ${badge}${out}
        </div>
        <h2 class="nl-dish-name">${dish.name}</h2>
        <p class="nl-dish-desc">${dish.desc}</p>
        <div class="nl-dish-foot">
            <span class="nl-price">${money(dish.price)}</span>
            ${foot}
        </div>
    </article>`;
}

/* ---------- screens ---------- */
function menuScreen() {
    const open = isOpenNow();
    const shown = state.cat === 'all' ? DISHES : DISHES.filter((d) => d.cat === state.cat);
    return `${header()}
        <p class="nl-promise">كريبات سخنة وجبنة سايحة، لحد ٣ الفجر.</p>
        <div class="nl-status-row">
            <span class="nl-status ${open ? 'is-open' : 'is-closed'}"><i></i>${open ? 'مفتوح دلوقتي · لحد ٣ الفجر' : 'مقفول دلوقتي · نفتح ٤ العصر'}</span>
            <span class="nl-status-note">توصيل في حدود ٧ كيلو</span>
        </div>
        <div class="nl-hero">
            <img src="images/hero.jpg" alt="كريب ساخن في الشارع بالليل">
            <span class="nl-hero-sticker">من ٤ العصر لحد ٣ الفجر</span>
        </div>
        <div class="nl-tabs" role="tablist" aria-label="أقسام المنيو">
            ${TABS.map((t) => `<button type="button" role="tab" aria-selected="${state.cat === t.id}" class="nl-tab ${state.cat === t.id ? 'is-on' : ''}" data-action="tab" data-cat="${t.id}">${t.label}</button>`).join('')}
        </div>
        <div class="nl-grid">${shown.map(dishCard).join('')}</div>
        ${count()
            ? `<button type="button" class="nl-bar" data-action="go-cart">
                   <span>شوف السلة · ${count()} ${count() === 1 ? 'صنف' : 'أصناف'}</span>
                   <span class="nl-bar-total">${money(subtotal())}</span>
               </button>`
            : `<p class="nl-hint">دوس على + جنب أي صنف وهو نازل في السلة.</p>`}`;
}

function cartScreen() {
    if (!count()) {
        return `${header()}
            <button type="button" class="nl-back" data-action="go-menu">رجوع للمنيو</button>
            <h2 class="nl-title">السلة</h2>
            <div class="nl-empty">
                <p>السلة فاضية لسه.</p>
                <button type="button" class="nl-primary" data-action="go-menu">اختار من المنيو</button>
            </div>`;
    }
    const rows = state.lines.map((l) => {
        const d = dishById(l.dishId);
        return `<div class="nl-line">
            <img class="nl-line-img" src="${d.photo}" alt="">
            <div class="nl-line-body">
                <div class="nl-line-top">
                    <h3>${d.name}</h3>
                    <span class="nl-line-price">${money(l.qty * d.price)}</span>
                </div>
                <div class="nl-line-actions">
                    ${stepper(l, 'lg')}
                    <button type="button" class="nl-note-btn" data-action="note-toggle" data-dish="${d.id}">${l.note.trim() ? 'تعديل الملاحظة' : 'ضيف ملاحظة'}</button>
                </div>
                ${l.noteOpen
                    ? `<input class="nl-note-input" data-field="line-note" data-dish="${d.id}" value="${esc(l.note)}" placeholder="مثال: بدون شطة، جبنة زيادة" aria-label="ملاحظة على ${esc(d.name)}">`
                    : l.note.trim()
                    ? `<p class="nl-note-read">${esc(l.note.trim())}</p>`
                    : ''}
            </div>
        </div>`;
    }).join('');
    return `${header()}
        <button type="button" class="nl-back" data-action="go-menu">رجوع للمنيو</button>
        <h2 class="nl-title">السلة</h2>
        <div class="nl-receipt">
            ${rows}
            <div class="nl-dash"></div>
            <div class="nl-fee"><span>المجموع الفرعي</span><span>${money(subtotal())}</span></div>
            <p class="nl-fee-note">${subtotal() >= FREE_DELIVERY_FROM ? 'التوصيل مجاني على الطلب ده' : `التوصيل ${money(DELIVERY_FEE)} · مجانًا فوق ${FREE_DELIVERY_FROM} ج.م`}</p>
            <div class="nl-total"><span>الإجمالي</span><strong>${money(total())}</strong></div>
        </div>
        <button type="button" class="nl-primary" data-action="go-details">كمل البيانات</button>`;
}

function detailsScreen() {
    const e = state.errors;
    return `${header()}
        <button type="button" class="nl-back" data-action="go-cart">رجوع للسلة</button>
        <h2 class="nl-title">بيانات الطلب</h2>
        <div class="nl-seg" role="group" aria-label="نوع الطلب">
            <button type="button" class="nl-seg-btn ${state.mode === 'delivery' ? 'is-on' : ''}" aria-pressed="${state.mode === 'delivery'}" data-action="mode" data-mode="delivery">توصيل</button>
            <button type="button" class="nl-seg-btn ${state.mode === 'pickup' ? 'is-on' : ''}" aria-pressed="${state.mode === 'pickup'}" data-action="mode" data-mode="pickup">استلام</button>
        </div>
        <label class="nl-field">
            <span class="nl-label">الاسم</span>
            <input class="nl-input ${e.name ? 'is-error' : ''}" data-field="name" value="${esc(state.name)}" placeholder="اسمك إيه؟">
            ${e.name ? `<span class="nl-err">${e.name}</span>` : ''}
        </label>
        ${state.mode === 'delivery'
            ? `<label class="nl-field">
                   <span class="nl-label">العنوان</span>
                   <input class="nl-input ${e.address ? 'is-error' : ''}" data-field="address" value="${esc(state.address)}" placeholder="شارع، رقم العمارة، الدور، علامة مميزة">
                   ${e.address ? `<span class="nl-err">${e.address}</span>` : ''}
               </label>`
            : `<label class="nl-field">
                   <span class="nl-label">رقم الترابيزة <em>(لو قاعد عندنا)</em></span>
                   <input class="nl-input" data-field="table" value="${esc(state.table)}" placeholder="مثال: ٧" inputmode="numeric">
               </label>`}
        <div class="nl-pay">
            <span class="nl-label">الدفع</span>
            <div class="nl-pay-grid">
                <button type="button" class="nl-pay-card ${state.payment === 'cash' ? 'is-on' : ''}" aria-pressed="${state.payment === 'cash'}" data-action="payment" data-payment="cash">
                    <span class="nl-pay-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2.5"></rect><circle cx="12" cy="12" r="2.6"></circle></svg></span>
                    <span class="nl-pay-name">كاش</span>
                    <span class="nl-pay-note">عند التسليم</span>
                </button>
                <button type="button" class="nl-pay-card ${state.payment === 'instapay' ? 'is-on' : ''}" aria-pressed="${state.payment === 'instapay'}" data-action="payment" data-payment="instapay">
                    <span class="nl-pay-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h13M13 7l5 5-5 5"></path></svg></span>
                    <span class="nl-pay-name">إنستاباي</span>
                    <span class="nl-pay-note">تحويل قبل التسليم</span>
                </button>
            </div>
        </div>
        <label class="nl-field">
            <span class="nl-label">ملاحظة على الطلب <em>(اختياري)</em></span>
            <input class="nl-input" data-field="note" value="${esc(state.note)}" placeholder="أي حاجة تحب نقولها للمطبخ">
        </label>
        <button type="button" class="nl-primary" data-action="go-review">راجع الطلب</button>`;
}

function reviewScreen() {
    const msg = orderMessage();
    const href = `https://wa.me/${TEST_NUMBER}?text=${encodeURIComponent(msg)}`;
    return `${header()}
        <button type="button" class="nl-back" data-action="go-details">رجوع للبيانات</button>
        <h2 class="nl-title">الطلب زي ما هيتبعت</h2>
        <p class="nl-lead">دي الرسالة اللي هتطلع على واتساب المطعم، بالنص بالظبط.</p>
        <div class="nl-bubble" dir="rtl">${esc(msg)}</div>
        <a class="nl-primary nl-send" href="${href}" target="_blank" rel="noreferrer noopener">
            <svg viewBox="0 0 24 24" aria-hidden="true" class="nl-send-icon"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z"></path><path d="M8.8 8.4c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.7 1.6c.1.2 0 .4-.1.6l-.4.5c-.1.2-.2.3 0 .6.4.6 1.2 1.4 2.1 1.8.3.1.5.1.6-.1l.4-.5c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.2.3.4 0 .5-.2 1.2-.6 1.5-.4.3-1 .5-1.6.4-1-.1-2.5-.7-3.8-2-1.3-1.3-1.9-2.6-2-3.5-.1-.7.1-1.3.4-1.7z"></path></svg>
            ابعت على واتساب
        </a>
        <button type="button" class="nl-quiet" data-action="go-cart">تعديل الأصناف</button>`;
}

/* ---------- render ---------- */
function render() {
    const screen = state.screen === 'cart' ? cartScreen()
        : state.screen === 'details' ? detailsScreen()
        : state.screen === 'review' ? reviewScreen()
        : menuScreen();
    app.innerHTML = `${screen}
        <p class="nl-closing">نموذج تجريبي: الأسماء والأسعار والصور توضيحية، ورقم الواتساب ${TEST_NUMBER} تجريبي.</p>`;
    if (state.flash) {
        const card = app.querySelector(`.nl-dish[data-dish="${state.flash}"]`);
        if (card) card.classList.add('is-flash');
        state.flash = '';
        setTimeout(() => card && card.classList.remove('is-flash'), 500);
    }
    window.scrollTo(0, 0);
}

/* ---------- actions ---------- */
function add(dishId) {
    const line = state.lines.find((l) => l.dishId === dishId);
    if (line) line.qty += 1;
    else state.lines.push({ dishId, qty: 1, note: '', noteOpen: false });
    state.flash = dishId;
    render();
}

function step(dishId, delta) {
    const line = state.lines.find((l) => l.dishId === dishId);
    if (!line) return;
    line.qty += delta;
    if (line.qty <= 0) state.lines = state.lines.filter((l) => l.dishId !== dishId);
    render();
}

function goReview() {
    state.errors = {};
    if (!state.name.trim()) state.errors.name = 'اكتب اسمك عشان نعرف الطلب لمين';
    if (state.mode === 'delivery' && !state.address.trim()) state.errors.address = 'محتاجين العنوان بالتفصيل';
    if (Object.keys(state.errors).length) return render();
    state.screen = 'review';
    render();
}

app.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'tab') { state.cat = el.dataset.cat; render(); }
    else if (action === 'add') add(el.dataset.dish);
    else if (action === 'plus') step(el.dataset.dish, 1);
    else if (action === 'minus') step(el.dataset.dish, -1);
    else if (action === 'note-toggle') {
        const line = state.lines.find((l) => l.dishId === el.dataset.dish);
        line.noteOpen = !line.noteOpen;
        render();
    }
    else if (action === 'go-menu') { state.screen = 'menu'; render(); }
    else if (action === 'go-cart') { state.screen = 'cart'; render(); }
    else if (action === 'go-details') { state.screen = 'details'; state.errors = {}; render(); }
    else if (action === 'go-review') goReview();
    else if (action === 'mode') { state.mode = el.dataset.mode; render(); }
    else if (action === 'payment') { state.payment = el.dataset.payment; render(); }
});

/* typing updates state without re-rendering, so the cursor never jumps */
app.addEventListener('input', (event) => {
    const el = event.target.closest('[data-field]');
    if (!el) return;
    const field = el.dataset.field;
    if (field === 'line-note') {
        const line = state.lines.find((l) => l.dishId === el.dataset.dish);
        line.note = el.value;
    } else {
        state[field] = el.value;
        if (field === 'name' && state.errors.name) { delete state.errors.name; el.classList.remove('is-error'); }
        if (field === 'address' && state.errors.address) { delete state.errors.address; el.classList.remove('is-error'); }
    }
});

render();
