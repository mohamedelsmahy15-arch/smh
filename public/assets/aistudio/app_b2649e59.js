/* وقيد — sample charcoal-grill storefront.
   Plain HTML/CSS/JS: no build step, no framework, no network calls.
   Flow: menu -> cart -> details -> review -> wa.me */
(function () {
    'use strict';

    /* ---------- brand + menu data ---------- */

    var BRAND = {
        name: 'وقيد',
        latin: 'WAQID',
        line: 'نار واحدة، من ١٩٦٢.',
        kind: 'مشويات على الفحم',
        city: 'الإسكندرية'
    };

    var CATEGORIES = [
        { id: 'grill', name: 'المشاوي' },
        { id: 'mezze', name: 'المقبلات' },
        { id: 'sides', name: 'العيش والجنب' }
    ];

    var DISHES = [
        { id: 'kofta', name: 'كفتة بلدي', desc: 'لحمة مفرومة بالسكينة، ملح وفلفل وبس', price: 220, cat: 'grill', photo: 'photos/kofta.jpg' },
        { id: 'kebab', name: 'كباب لحم', desc: 'قطعة واحدة، مابتتقطعش', price: 260, cat: 'grill', photo: 'photos/kebab.jpg' },
        { id: 'chops', name: 'ريش ضاني', desc: 'لحد ما الدهن يقرقش', price: 340, cat: 'grill', photo: 'photos/chops.jpg' },
        { id: 'tawook', name: 'شيش طاووق', desc: 'متتبل ليلة كاملة، ليمون وثوم', price: 180, cat: 'grill', photo: 'photos/tawook.jpg', soldOut: true },
        { id: 'mixed', name: 'مشكل وقيد', desc: 'كل حاجة على الفحم، تكفي اتنين', price: 480, cat: 'grill', photo: 'photos/mixed.jpg' },
        { id: 'tahina', name: 'طحينة', desc: 'سمسم بلدي وصنوبر محمص', price: 50, cat: 'mezze' },
        { id: 'baba', name: 'بابا غنوج', desc: 'باذنجان مشوي على الفحم', price: 55, cat: 'mezze' },
        { id: 'salata', name: 'سلطة بلدي', desc: 'طماطم وخيار وبصل، تقطيع كبير', price: 40, cat: 'mezze' },
        { id: 'warak', name: 'ورق عنب', desc: 'بزيت، مش بشوربة', price: 70, cat: 'mezze' },
        { id: 'bread', name: 'عيش بلدي', desc: 'طالع من الفرن قدامك', price: 10, cat: 'sides' },
        { id: 'rice', name: 'أرز بالشعرية', desc: 'بالسمنة البلدية', price: 35, cat: 'sides' },
        { id: 'potato', name: 'بطاطس مشوية', desc: 'على الفحم، بقشرها', price: 45, cat: 'sides' }
    ];

    var HERO_PHOTO = 'photos/hero.jpg';
    var FIRE_PHOTO = 'photos/fire.jpg';
    var MEZZE_PHOTO = 'photos/mezze.jpg';

    var DELIVERY_FEE = 30;
    var FREE_OVER = 600;
    var TEST_PHONE = '201000000000';

    /* ---------- helpers ---------- */

    function egp(n) {
        return n + ' ج.م';
    }

    function esc(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function dishById(id) {
        for (var i = 0; i < DISHES.length; i++) {
            if (DISHES[i].id === id) return DISHES[i];
        }
        return null;
    }

    /* ---------- state ---------- */

    var state = {
        cart: {},
        notes: {},
        stamp: 0,
        cat: 'grill',
        openNote: null,
        errors: {},
        form: { mode: 'delivery', name: '', phone: '', address: '', payment: 'cash', note: '' }
    };

    function lines() {
        var out = [];
        for (var i = 0; i < DISHES.length; i++) {
            var dish = DISHES[i];
            var qty = state.cart[dish.id] || 0;
            if (qty > 0) {
                out.push({
                    id: dish.id,
                    name: dish.name,
                    price: dish.price,
                    photo: dish.photo,
                    qty: qty,
                    note: state.notes[dish.id] || ''
                });
            }
        }
        return out;
    }

    function totals() {
        var ls = lines();
        var count = 0;
        var sub = 0;
        for (var i = 0; i < ls.length; i++) {
            count += ls[i].qty;
            sub += ls[i].qty * ls[i].price;
        }
        var fee = (state.form.mode === 'pickup' || sub >= FREE_OVER || sub === 0) ? 0 : DELIVERY_FEE;
        return { lines: ls, count: count, sub: sub, fee: fee, total: sub + fee };
    }

    function buildMessage(ls, form, sub, fee, total) {
        var out = [];
        out.push(BRAND.name + ' · طلب جديد (نموذج تجريبي)');
        out.push('الاسم: ' + form.name.trim());
        out.push('الموبايل: ' + form.phone.trim());
        out.push('نوع الطلب: ' + (form.mode === 'delivery' ? 'توصيل' : 'استلام من الفرع'));
        if (form.mode === 'delivery') out.push('العنوان: ' + form.address.trim());
        else out.push('الاستلام: وقيد، سموحة — الإسكندرية');
        out.push('الدفع: ' + (form.payment === 'cash' ? 'كاش عند التسليم' : 'انستاباي'));
        out.push('');
        out.push('الأصناف');
        for (var i = 0; i < ls.length; i++) {
            var line = ls[i];
            out.push(line.name + ' × ' + line.qty + ' = ' + (line.price * line.qty) + ' ج.م');
            if (line.note.trim()) out.push('ملاحظة على الصنف: ' + line.note.trim());
        }
        out.push('');
        out.push('المجموع الفرعي: ' + sub + ' ج.م');
        out.push('التوصيل: ' + (fee === 0 ? 'مجاني' : fee + ' ج.م'));
        out.push('الإجمالي: ' + total + ' ج.م');
        if (form.note.trim()) {
            out.push('');
            out.push('ملاحظة على الطلب: ' + form.note.trim());
        }
        return out.join('\n');
    }

    /* ---------- shared pieces ---------- */

    function mini() {
        return '<div class="wq-mini"><span class="wq-mini-ar">' + BRAND.name + '</span>' +
            '<span class="wq-mini-lat">' + BRAND.latin + '</span></div>';
    }

    function steps(at) {
        var html = '<div class="wq-steps" aria-hidden="true">';
        for (var n = 1; n <= 4; n++) {
            html += '<span class="wq-step" data-on="' + (n <= at) + '"></span>';
        }
        return html + '</div>';
    }

    function screenHead(at, title, backTo, backLabel) {
        return '<div class="wq-head">' + mini() + steps(at) +
            '<div class="wq-head-row"><h1 class="wq-h1">' + title + '</h1>' +
            '<a class="wq-quiet-link" href="#' + backTo + '">' + backLabel + '</a></div></div>';
    }

    function footer() {
        return '<footer class="wq-foot">' +
            '<div class="wq-foot-mark">' + BRAND.name + ' <span>' + BRAND.latin + '</span></div>' +
            '<p>نموذج تجريبي: الاسم والبراند متخيّلين، والأسعار والصور توضيحية، ورقم الواتساب ' + TEST_PHONE + ' تجريبي.</p>' +
            '<p>' + BRAND.kind + ' · ' + BRAND.city + ' · يوميًا من 12 الظهر لـ 1 بعد نص الليل</p>' +
            '</footer>';
    }

    function emptyScreen(at, title, backTo, backLabel, title2, text) {
        return '<div class="wq-screen"><div class="wq-body">' +
            screenHead(at, title, backTo, backLabel) +
            '<div class="wq-empty"><p class="wq-empty-title">' + title2 + '</p>' +
            '<p class="wq-empty-text">' + text + '</p>' +
            '<a class="wq-btn" href="#/">المنيو</a></div>' +
            '</div>' + footer() + '</div>';
    }

    /* ---------- screens ---------- */

    function menuScreen() {
        var t = totals();
        var html = '<div class="wq-screen">';

        html += '<header class="wq-hero">' +
            '<img class="wq-hero-img" src="' + HERO_PHOTO + '" alt="أسياخ كفتة على الفحم">' +
            '<div class="wq-hero-veil"></div>' +
            '<div class="wq-hero-body">' +
            '<div class="wq-mark">' + BRAND.name + '</div>' +
            '<div class="wq-mark-lat">' + BRAND.latin + ' · ' + BRAND.kind + '</div>' +
            '<p class="wq-promise">' + BRAND.line + '</p>' +
            '</div></header>';

        html += '<div class="wq-body">';

        if (t.count === 0) {
            html += '<div class="wq-cartline" data-empty="true"><span>السلة فاضية</span>' +
                '<span class="wq-cartline-hint">ابدأ من المشاوي</span></div>';
        } else {
            html += '<a class="wq-cartline" href="#/cart" data-empty="false" data-pulse="' + (state.stamp > 0) + '">' +
                '<span class="wq-cartline-label">السلة</span>' +
                '<span class="wq-cartline-count">' + t.count + ' صنف</span>' +
                '<span class="wq-cartline-total">' + egp(t.sub) + '</span>' +
                '<span class="wq-cartline-go">عرض</span></a>';
        }

        html += '<nav class="wq-tabs" aria-label="أقسام المنيو">';
        for (var c = 0; c < CATEGORIES.length; c++) {
            var cat = CATEGORIES[c];
            html += '<button type="button" class="wq-tab" data-tab="' + cat.id + '" aria-pressed="' +
                (state.cat === cat.id) + '">' + cat.name + '</button>';
        }
        html += '</nav>';

        if (state.cat === 'mezze') {
            html += '<div class="wq-band"><img src="' + MEZZE_PHOTO + '" alt="طحينة وصنوبر في طبق حجري"></div>';
        }

        html += '<ul class="wq-dishes">';
        for (var d = 0; d < DISHES.length; d++) {
            var dish = DISHES[d];
            if (dish.cat !== state.cat) continue;
            var qty = state.cart[dish.id] || 0;
            html += '<li class="wq-dish" data-plain="' + (!dish.photo) + '">';
            if (dish.photo) {
                html += '<img class="wq-dish-img" src="' + dish.photo + '" alt="' + dish.name +
                    '" data-out="' + Boolean(dish.soldOut) + '">';
            }
            html += '<div class="wq-dish-body">' +
                '<div class="wq-dish-line">' +
                '<h2 class="wq-dish-name">' + dish.name + '</h2>' +
                '<span class="wq-leader" aria-hidden="true"></span>' +
                '<span class="wq-dish-price">' + dish.price + '<span> ج.م</span></span>' +
                '</div>' +
                '<p class="wq-dish-desc">' + dish.desc + '</p>';
            if (dish.soldOut) html += '<span class="wq-soldout">خلص النهاردة</span>';
            html += '</div>';

            html += '<div class="wq-dish-act">';
            if (!dish.soldOut) {
                html += '<button type="button" class="wq-add" data-add="' + dish.id + '" aria-label="أضف ' +
                    dish.name + '" data-filled="' + (qty > 0) + '">' +
                    (qty > 0 ? '<span class="wq-add-qty">' + qty + '</span>' : '<span class="wq-add-plus">+</span>') +
                    '</button>';
            }
            html += '</div></li>';
        }
        html += '</ul>';

        html += '<div class="wq-quote"><img src="' + FIRE_PHOTO + '" alt="أسياخ على فحم مشتعل">' +
            '<p>الفحم هو الوصفة.</p></div>';

        html += '<div class="wq-menu-foot"><p>التوصيل ' + egp(DELIVERY_FEE) + ' — مجاني فوق ' +
            FREE_OVER + ' ج.م</p></div>';

        html += '</div>' + footer() + '</div>';
        return html;
    }

    function cartScreen() {
        var t = totals();
        if (t.count === 0) {
            return emptyScreen(2, 'السلة', '/', 'رجوع للمنيو', 'السلة فاضية', 'اختار من المشاوي، والباقي سهل.');
        }

        var html = '<div class="wq-screen"><div class="wq-body">';
        html += screenHead(2, 'السلة', '/', 'رجوع للمنيو');
        html += '<ul class="wq-cart">';

        for (var i = 0; i < t.lines.length; i++) {
            var line = t.lines[i];
            html += '<li class="wq-cart-row">';
            if (line.photo) {
                html += '<img class="wq-cart-img" src="' + line.photo + '" alt="' + line.name + '">';
            }
            html += '<div class="wq-cart-body">' +
                '<div class="wq-dish-top">' +
                '<h2 class="wq-dish-name">' + line.name + '</h2>' +
                '<span class="wq-dish-price">' + egp(line.price * line.qty) + '</span>' +
                '</div>' +
                '<div class="wq-cart-tools">' +
                '<div class="wq-stepper">' +
                '<button type="button" data-bump="' + line.id + '" data-delta="-1" aria-label="قلل ' + line.name + '">−</button>' +
                '<span aria-live="polite">' + line.qty + '</span>' +
                '<button type="button" data-bump="' + line.id + '" data-delta="1" aria-label="زود ' + line.name + '">+</button>' +
                '</div>' +
                '<button type="button" class="wq-quiet-link" data-note="' + line.id + '">' +
                (line.note ? 'تعديل الملاحظة' : 'إضافة ملاحظة') + '</button>' +
                '</div>';
            if (state.openNote === line.id) {
                html += '<input class="wq-input wq-note-input" type="text" value="' + esc(line.note) +
                    '" placeholder="مثال: بدون شطة" aria-label="ملاحظة على ' + line.name +
                    '" data-note-input="' + line.id + '">';
            }
            html += '</div></li>';
        }
        html += '</ul>';

        html += '<div class="wq-totals">' +
            '<div class="wq-total-row"><span>المجموع الفرعي</span><span>' + egp(t.sub) + '</span></div>' +
            '<div class="wq-total-row wq-total-quiet"><span>التوصيل</span><span>' +
            (t.fee === 0 ? 'مجاني' : egp(t.fee)) + '</span></div>' +
            '<div class="wq-total-row wq-total-grand"><span>الإجمالي</span><span>' + egp(t.total) + '</span></div>' +
            '</div>';

        html += '<a class="wq-btn" href="#/details">كمل البيانات</a>';
        html += '<p class="wq-under">التوصيل ' + egp(DELIVERY_FEE) + ' — مجاني فوق ' + FREE_OVER + ' ج.م</p>';
        html += '</div>' + footer() + '</div>';
        return html;
    }

    function detailsScreen() {
        var t = totals();
        if (t.count === 0) {
            return emptyScreen(3, 'بيانات الطلب', '/', 'رجوع للمنيو', 'مفيش أصناف', 'اختار الأول من المنيو.');
        }

        var form = state.form;
        var errors = state.errors;

        var html = '<div class="wq-screen"><div class="wq-body">';
        html += screenHead(3, 'بيانات الطلب', '/cart', 'رجوع للسلة');

        html += '<div class="wq-seg" role="group" aria-label="طريقة الطلب">' +
            '<button type="button" class="wq-seg-btn" data-mode="delivery" aria-pressed="' + (form.mode === 'delivery') + '">' +
            '<span class="wq-seg-title">توصيل</span>' +
            '<span class="wq-seg-sub">' + (t.fee === 0 ? 'التوصيل مجاني' : 'التوصيل ' + egp(DELIVERY_FEE)) + '</span>' +
            '</button>' +
            '<button type="button" class="wq-seg-btn" data-mode="pickup" aria-pressed="' + (form.mode === 'pickup') + '">' +
            '<span class="wq-seg-title">استلام</span>' +
            '<span class="wq-seg-sub">من سموحة</span>' +
            '</button></div>';

        html += '<label class="wq-field"><span class="wq-label">الاسم</span>' +
            '<input class="wq-input" type="text" data-field="name" value="' + esc(form.name) +
            '" placeholder="الاسم اللي هننده بيه" data-bad="' + Boolean(errors.name) + '">' +
            (errors.name ? '<span class="wq-error">' + errors.name + '</span>' : '') +
            '</label>';

        html += '<label class="wq-field"><span class="wq-label">الموبايل</span>' +
            '<input class="wq-input" type="tel" inputmode="tel" dir="ltr" data-field="phone" value="' + esc(form.phone) +
            '" placeholder="01xxxxxxxxx" data-bad="' + Boolean(errors.phone) + '" data-ltr="true">' +
            (errors.phone ? '<span class="wq-error">' + errors.phone + '</span>' : '') +
            '</label>';

        if (form.mode === 'delivery') {
            html += '<label class="wq-field"><span class="wq-label">العنوان</span>' +
                '<input class="wq-input" type="text" data-field="address" value="' + esc(form.address) +
                '" placeholder="الشارع، رقم العمارة، الدور" data-bad="' + Boolean(errors.address) + '">' +
                (errors.address ? '<span class="wq-error">' + errors.address + '</span>' : '') +
                '</label>';
        } else {
            html += '<div class="wq-pickup"><span class="wq-label">الاستلام من</span>' +
                '<p>وقيد، سموحة — الإسكندرية</p>' +
                '<span class="wq-seg-sub">جاهز بعد 25 دقيقة تقريبًا</span></div>';
        }

        html += '<div class="wq-field"><span class="wq-label">الدفع</span>' +
            '<div class="wq-pay">' +
            '<button type="button" class="wq-pay-card" data-pay="cash" aria-pressed="' + (form.payment === 'cash') + '">' +
            '<span class="wq-seg-title">كاش عند التسليم</span><span class="wq-seg-sub">تدفع للسواق</span></button>' +
            '<button type="button" class="wq-pay-card" data-pay="instapay" aria-pressed="' + (form.payment === 'instapay') + '">' +
            '<span class="wq-seg-title">انستاباي</span><span class="wq-seg-sub">تحويل قبل التسليم</span></button>' +
            '</div></div>';

        html += '<label class="wq-field"><span class="wq-label">ملاحظة على الطلب (اختياري)</span>' +
            '<input class="wq-input" type="text" data-field="note" value="' + esc(form.note) +
            '" placeholder="وقت التوصيل أو أي تعليمات"></label>';

        html += '<div class="wq-sum"><span>' + t.count + ' صنف</span><span>' + egp(t.total) + '</span></div>';
        html += '<button type="button" class="wq-btn" data-submit="1">مراجعة الطلب</button>';
        html += '<p class="wq-under">هتشوف نص الرسالة قبل ما تتبعت.</p>';
        html += '</div>' + footer() + '</div>';
        return html;
    }

    function reviewScreen() {
        var t = totals();
        if (t.count === 0) {
            return emptyScreen(4, 'مراجعة الطلب', '/', 'رجوع للمنيو', 'مفيش حاجة تتبعت', 'السلة فاضية.');
        }

        var message = buildMessage(t.lines, state.form, t.sub, t.fee, t.total);
        var href = 'https://wa.me/' + TEST_PHONE + '?text=' + encodeURIComponent(message);

        var html = '<div class="wq-screen"><div class="wq-body">';
        html += screenHead(4, 'مراجعة الطلب', '/details', 'رجوع للبيانات');
        html += '<p class="wq-lead">دي الرسالة اللي هتطلع على واتساب المطعم، زي ما هي.</p>';
        html += '<pre class="wq-msg">' + esc(message) + '</pre>';
        html += '<a class="wq-btn wq-btn-wa" href="' + href + '" target="_blank" rel="noreferrer">ابعت على واتساب</a>';
        html += '<p class="wq-under">الرقم ' + TEST_PHONE + ' تجريبي في النموذج.</p>';
        html += '<div class="wq-review-links">' +
            '<a class="wq-quiet-link" href="#/cart">تعديل السلة</a>' +
            '<a class="wq-quiet-link" href="#/details">تعديل البيانات</a>' +
            '</div>';
        html += '</div>' + footer() + '</div>';
        return html;
    }

    /* ---------- routing + render ---------- */

    var root = document.getElementById('root');

    function currentRoute() {
        var hash = location.hash.replace(/^#/, '');
        if (!hash || hash === '/') return '/';
        return hash;
    }

    function render() {
        var route = currentRoute();
        var html;
        if (route === '/cart') html = cartScreen();
        else if (route === '/details') html = detailsScreen();
        else if (route === '/review') html = reviewScreen();
        else html = menuScreen();
        root.innerHTML = '<div class="wq-app">' + html + '</div>';
    }

    /* ---------- behaviour ---------- */

    function add(id) {
        state.cart[id] = (state.cart[id] || 0) + 1;
        state.stamp += 1;
        render();
    }

    function bump(id, delta) {
        var next = (state.cart[id] || 0) + delta;
        if (next <= 0) delete state.cart[id];
        else state.cart[id] = next;
        if (!state.cart[id]) state.openNote = state.openNote === id ? null : state.openNote;
        render();
    }

    function validate() {
        var form = state.form;
        var next = {};
        if (form.name.trim().length < 2) next.name = 'اكتب الاسم';
        if (!/^(?:\+?20|0)?1[0125]\d{8}$/.test(form.phone.replace(/[\s-]/g, ''))) {
            next.phone = 'رقم موبايل مصري، 11 رقم';
        }
        if (form.mode === 'delivery' && form.address.trim().length < 8) {
            next.address = 'العنوان بالتفصيل، الشارع ورقم العمارة';
        }
        state.errors = next;
        return Object.keys(next).length === 0;
    }

    root.addEventListener('click', function (event) {
        var el = event.target.closest('[data-add],[data-bump],[data-note],[data-tab],[data-mode],[data-pay],[data-submit]');
        if (!el || !root.contains(el)) return;

        if (el.hasAttribute('data-add')) {
            add(el.getAttribute('data-add'));
        } else if (el.hasAttribute('data-bump')) {
            bump(el.getAttribute('data-bump'), Number(el.getAttribute('data-delta')));
        } else if (el.hasAttribute('data-note')) {
            var id = el.getAttribute('data-note');
            state.openNote = state.openNote === id ? null : id;
            render();
        } else if (el.hasAttribute('data-tab')) {
            state.cat = el.getAttribute('data-tab');
            render();
        } else if (el.hasAttribute('data-mode')) {
            state.form.mode = el.getAttribute('data-mode');
            state.errors = {};
            render();
        } else if (el.hasAttribute('data-pay')) {
            state.form.payment = el.getAttribute('data-pay');
            state.errors = {};
            render();
        } else if (el.hasAttribute('data-submit')) {
            if (validate()) {
                location.hash = '#/review';
                window.scrollTo(0, 0);
            } else {
                render();
            }
        }
    });

    root.addEventListener('input', function (event) {
        var input = event.target;
        if (input.hasAttribute('data-field')) {
            state.form[input.getAttribute('data-field')] = input.value;
            clearErrors();
        } else if (input.hasAttribute('data-note-input')) {
            var id = input.getAttribute('data-note-input');
            state.notes[id] = input.value;
            var button = root.querySelector('[data-note="' + id + '"]');
            if (button && input.value.trim()) button.textContent = 'تعديل الملاحظة';
        }
    });

    function clearErrors() {
        state.errors = {};
        var bad = root.querySelectorAll('[data-bad="true"]');
        for (var i = 0; i < bad.length; i++) bad[i].setAttribute('data-bad', 'false');
        var messages = root.querySelectorAll('.wq-error');
        for (var j = 0; j < messages.length; j++) messages[j].remove();
    }

    window.addEventListener('hashchange', function () {
        state.errors = {};
        state.openNote = null;
        render();
        window.scrollTo(0, 0);
    });

    render();
})();
