/* نضارة — نموذج موقع عصائر. JavaScript عادي، من غير أي مكتبات أو بناء. */
(function () {
    'use strict';

    var BRAND = {
        name: 'نضارة',
        promise: 'عصير بيتعصر في اللحظة، وكل مكوّن مكتوب تحت الصنف.',
        hours: 'مفتوح كل يوم من 10 الصبح لحد 12 بالليل',
        branch: '12 شارع سعد زغلول، محطة الرمل، إسكندرية',
        whatsapp: '201000000000',
        deliveryFee: 25,
        freeOver: 250
    };

    var CATEGORIES = [
        { id: 'all', label: 'الكل' },
        { id: 'fresh', label: 'فريش' },
        { id: 'smoothie', label: 'سموذي' },
        { id: 'detox', label: 'ديتوكس' },
        { id: 'shots', label: 'شوتس' }
    ];

    var HERO = 'photos/hero.webp';

    var DRINKS = [
        {
            id: 'green',
            name: 'أخضر وبيعدّي',
            desc: 'خيار وتفاح أخضر ونعناع. أخف حاجة تشربها بعد التمرين.',
            price: 65,
            category: 'detox',
            ingredients: ['خيار', 'تفاح أخضر', 'سبانخ', 'نعناع'],
            photo: 'photos/green.webp',
            badge: 'الأكثر طلبًا'
        },
        {
            id: 'orange',
            name: 'برتقال وجزر',
            desc: 'فيتامين سي من البرتقال وجزر حلو. بيبدأ اليوم صح.',
            price: 45,
            category: 'fresh',
            ingredients: ['برتقال', 'جزر', 'زنجبيل'],
            photo: 'photos/orange.webp'
        },
        {
            id: 'strawberry',
            name: 'فراولة ولبن',
            desc: 'فراولة طازة وزبادي. حلو من غير سكر زيادة.',
            price: 75,
            category: 'smoothie',
            ingredients: ['فراولة', 'زبادي', 'نعناع'],
            photo: 'photos/strawberry.webp'
        },
        {
            id: 'mango',
            name: 'مانجو',
            desc: 'مانجو طبيعي 100% من غير لبن ولا سكر.',
            price: 70,
            category: 'smoothie',
            ingredients: ['مانجو', 'تلج'],
            photo: 'photos/mango.webp',
            soldOut: true
        },
        {
            id: 'lemonmint',
            name: 'ليمون ونعناع',
            desc: 'ليمون ونعناع وتلج مجروش. ساقع وبيظبط المزاج.',
            price: 40,
            category: 'fresh',
            ingredients: ['ليمون', 'نعناع', 'تلج'],
            photo: 'photos/lemonmint.webp'
        },
        {
            id: 'shot',
            name: 'شوت زنجبيل وكركم',
            desc: 'شوت صغير بمفعول كبير. اشربه في نص دقيقة.',
            price: 35,
            category: 'shots',
            ingredients: ['زنجبيل', 'كركم', 'ليمون'],
            photo: 'photos/shot.webp'
        }
    ];

    var state = {
        screen: 'menu',
        cart: {},
        category: 'all',
        toast: null,
        openNote: null,
        mode: 'delivery',
        pay: 'cash',
        form: { name: '', phone: '', address: '', notes: '' },
        errors: {},
        focusSel: null,
        caret: null
    };

    var app = document.getElementById('root');
    var toastTimer = null;

    function money(n) {
        return n + ' ج.م';
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function drinkById(id) {
        for (var i = 0; i < DRINKS.length; i++) {
            if (DRINKS[i].id === id) return DRINKS[i];
        }
        return null;
    }

    function lines() {
        return Object.keys(state.cart)
            .filter(function (id) { return state.cart[id].qty > 0; })
            .map(function (id) { return { drink: drinkById(id), line: state.cart[id] }; });
    }

    function totals() {
        var ls = lines();
        var subtotal = ls.reduce(function (sum, item) {
            return sum + item.drink.price * item.line.qty;
        }, 0);
        var fee = state.mode === 'pickup' || subtotal === 0 || subtotal >= BRAND.freeOver
            ? 0
            : BRAND.deliveryFee;
        return { lines: ls, subtotal: subtotal, fee: fee, total: subtotal + fee };
    }

    function buildMessage() {
        var t = totals();
        var items = t.lines.map(function (item) {
            var base = item.line.qty + ' × ' + item.drink.name + ' = ' + (item.drink.price * item.line.qty) + ' ج.م';
            return item.line.note ? base + '\n   ملاحظة: ' + item.line.note : base;
        }).join('\n');
        var payLabel = state.pay === 'cash' ? 'كاش عند التسليم' : 'إنستاباي / محفظة إلكترونية';
        var body = [
            'طلب جديد - ' + BRAND.name + ' (نموذج تجريبي)',
            '',
            'الاسم: ' + state.form.name,
            'نوع الطلب: ' + (state.mode === 'delivery' ? 'توصيل' : 'استلام من الفرع'),
            'الموبايل: ' + state.form.phone
        ];
        if (state.mode === 'delivery') body.push('العنوان: ' + state.form.address);
        else body.push('الفرع: ' + BRAND.branch);
        body.push('الدفع: ' + payLabel);
        if (state.form.notes) body.push('ملاحظات: ' + state.form.notes);
        body.push('', 'الأصناف:', items, '');
        body.push('المجموع الفرعي: ' + t.subtotal + ' ج.م');
        if (state.mode === 'pickup') body.push('الاستلام: مجاني');
        else body.push(t.fee === 0 ? 'التوصيل: مجاني' : 'التوصيل: ' + t.fee + ' ج.م');
        body.push('الإجمالي: ' + t.total + ' ج.م');
        body.push('', 'الرقم ' + BRAND.whatsapp + ' رقم تجريبي في النموذج.');
        return body.join('\n');
    }

    function chevron() {
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
            '<path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }

    function bagIcon() {
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
            '<path d="M6 8h12l-1 12H7L6 8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
            '<path d="M9 8V6a3 3 0 016 0v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    }

    function whatsappIcon() {
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
            '<path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.94.55 3.75 1.5 5.28L2 22l5-1.64a9.8 9.8 0 005.04 1.38c5.44 0 9.84-4.4 9.84-9.84S17.48 2 12.04 2zm0 17.9c-1.6 0-3.1-.44-4.36-1.2l-.31-.19-3.1 1 1.02-3-.2-.32a7.9 7.9 0 01-1.24-4.35c0-4.4 3.58-7.98 7.99-7.98s7.98 3.58 7.98 7.98-3.58 7.98-7.98 7.98zm4.5-5.9c-.24-.12-1.46-.72-1.68-.8-.23-.09-.4-.13-.56.12-.17.25-.65.8-.8.96-.14.17-.29.19-.53.07-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.35-1.67-.14-.25-.02-.38.1-.5.11-.11.25-.29.37-.44.12-.14.16-.25.24-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43h-.48c-.16 0-.42.06-.64.3-.22.25-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.17 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.19 1.1.16 1.52.1.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28z"/></svg>';
    }

    function cartPill(count, total) {
        return '<button type="button" class="nz-pill' + (count > 0 ? ' is-live' : '') + '" data-act="go" data-to="cart" aria-label="السلة، ' + count + ' صنف">' +
            bagIcon() +
            '<span class="nz-pill-count">' + count + '</span>' +
            (count > 0 ? '<span class="nz-pill-total">' + money(total) + '</span>' : '') +
            '</button>';
    }

    function stepper(qty, name, id, where) {
        var moreAct = where === 'card' ? 'add' : 'inc';
        return '<div class="nz-stepper">' +
            '<button type="button" data-act="' + moreAct + '" data-id="' + id + '" aria-label="أضف واحد ' + esc(name) + '">+</button>' +
            '<span aria-live="polite">' + qty + '</span>' +
            '<button type="button" data-act="dec" data-id="' + id + '" aria-label="شيل واحد ' + esc(name) + '">−</button>' +
            '</div>';
    }

    function card(drink, qty) {
        var html = '<article class="' + (drink.soldOut ? 'nz-card is-out' : 'nz-card') + '">';
        html += '<div class="nz-photo">';
        html += '<img src="' + drink.photo + '" alt="' + esc(drink.name) + '" loading="lazy">';
        if (drink.badge) html += '<span class="nz-badge">' + esc(drink.badge) + '</span>';
        if (drink.soldOut) html += '<span class="nz-out">خلص النهاردة</span>';
        html += '</div>';
        html += '<div class="nz-card-body">';
        html += '<div class="nz-card-top"><h3 class="nz-dish">' + esc(drink.name) + '</h3>' +
            '<span class="nz-price">' + money(drink.price) + '</span></div>';
        html += '<p class="nz-desc">' + esc(drink.desc) + '</p>';
        html += '<ul class="nz-chips">' + drink.ingredients.map(function (item) {
            return '<li>' + esc(item) + '</li>';
        }).join('') + '</ul>';
        if (drink.soldOut) {
            html += '<button type="button" class="nz-add" disabled>خلص النهاردة</button>';
        } else if (qty > 0) {
            html += stepper(qty, drink.name, drink.id, 'card');
        } else {
            html += '<button type="button" class="nz-add" data-act="add" data-id="' + drink.id + '">+ أضف للسلة</button>';
        }
        html += '</div></article>';
        return html;
    }

    function field(key, label, opts) {
        opts = opts || {};
        var err = state.errors[key];
        var html = '<label class="nz-field' + (err ? ' is-bad' : '') + '">';
        html += '<span class="nz-label">' + esc(label) + '</span>';
        if (opts.multiline) {
            html += '<textarea rows="2" id="f-' + key + '" data-input="field" data-key="' + key + '" placeholder="' + esc(opts.placeholder || '') + '">' + esc(state.form[key]) + '</textarea>';
        } else {
            html += '<input type="text" id="f-' + key + '" data-input="field" data-key="' + key + '" inputmode="' + (opts.tel ? 'tel' : 'text') + '" value="' + esc(state.form[key]) + '" placeholder="' + esc(opts.placeholder || '') + '">';
        }
        if (err) html += '<span class="nz-error">' + esc(err) + '</span>';
        html += '</label>';
        return html;
    }

    function render() {
        var t = totals();
        var count = t.lines.reduce(function (n, item) { return n + item.line.qty; }, 0);
        var view = state.screen !== 'menu' && t.lines.length === 0 ? 'cart' : state.screen;
        var stepIndex = view === 'menu' ? 1 : view === 'cart' ? 2 : view === 'details' ? 3 : 4;
        var stepLabel = ['المنيو', 'السلة', 'البيانات', 'المراجعة'][stepIndex - 1];

        var html = '<div class="nz" lang="ar" dir="rtl"><div class="nz-shell">';
        html += '<div class="nz-progress" aria-hidden="true"><span style="width:' + (stepIndex / 4) * 100 + '%"></span></div>';

        html += '<div class="nz-top">';
        if (view === 'menu') {
            html += '<div class="nz-brand"><span class="nz-wordmark">' + esc(BRAND.name) + '</span>' +
                '<span class="nz-sample">نموذج</span></div>';
        } else {
            var backTo = view === 'cart' ? 'menu' : view === 'details' ? 'cart' : 'details';
            html += '<button type="button" class="nz-back" data-act="go" data-to="' + backTo + '">' +
                chevron() + '<span>رجوع</span></button>';
        }
        if (view !== 'menu') html += '<h1 class="nz-title">' + stepLabel + '</h1>';
        html += cartPill(count, t.total);
        html += '</div>';

        if (view === 'menu') {
            var visible = state.category === 'all'
                ? DRINKS
                : DRINKS.filter(function (d) { return d.category === state.category; });
            html += '<p class="nz-promise">' + esc(BRAND.promise) + '</p>';
            html += '<p class="nz-hours"><span class="nz-dot"></span>' + esc(BRAND.hours) + '</p>';
            html += '<img class="nz-hero" src="' + HERO + '" alt="خمس عصائر طازة في كبايات على سطح رخام أبيض">';
            html += '<div class="nz-tabs">' + CATEGORIES.map(function (item) {
                var on = state.category === item.id;
                return '<button type="button" class="nz-tab' + (on ? ' is-on' : '') + '" data-act="cat" data-id="' + item.id + '" aria-pressed="' + on + '">' + esc(item.label) + '</button>';
            }).join('') + '</div>';
            html += '<div class="nz-cards">' + visible.map(function (drink) {
                var line = state.cart[drink.id];
                return card(drink, line ? line.qty : 0);
            }).join('') + '</div>';
            html += '<p class="nz-fine">الصور توضيحية، والأسعار في النموذج مش أسعار حقيقية.</p>';
        }

        if (view === 'cart') {
            if (t.lines.length === 0) {
                html += '<div class="nz-empty">' +
                    '<p class="nz-empty-title">السلة فاضية</p>' +
                    '<p class="nz-empty-text">اختار عصير من المنيو وابدأ.</p>' +
                    '<button type="button" class="nz-primary" data-act="go" data-to="menu">روح للمنيو</button>' +
                    '</div>';
            } else {
                html += '<ul class="nz-lines">' + t.lines.map(function (item) {
                    var drink = item.drink;
                    var line = item.line;
                    var out = '<li class="nz-line">';
                    out += '<img class="nz-thumb" src="' + drink.photo + '" alt="' + esc(drink.name) + '">';
                    out += '<div class="nz-line-main">';
                    out += '<div class="nz-line-top"><span class="nz-line-name">' + esc(drink.name) + '</span>' +
                        '<span class="nz-line-price">' + money(drink.price * line.qty) + '</span></div>';
                    out += '<div class="nz-line-controls">';
                    out += stepper(line.qty, drink.name, drink.id, 'cart');
                    out += '<button type="button" class="nz-note-btn" data-act="note" data-id="' + drink.id + '">' +
                        (line.note ? 'تعديل الملاحظة' : 'أضف ملاحظة') + '</button>';
                    out += '</div>';
                    if (state.openNote === drink.id) {
                        out += '<input class="nz-note-input" id="note-' + drink.id + '" data-input="note" data-id="' + drink.id + '" value="' + esc(line.note) + '" placeholder="مثال: بدون تلج">';
                    } else if (line.note) {
                        out += '<p class="nz-note-read">ملاحظة: ' + esc(line.note) + '</p>';
                    }
                    out += '</div></li>';
                    return out;
                }).join('') + '</ul>';
                html += '<div class="nz-summary">';
                html += '<div class="nz-sum-row"><span>المجموع الفرعي</span><span>' + money(t.subtotal) + '</span></div>';
                html += '<div class="nz-sum-row"><span>التوصيل</span><span>' + (t.fee === 0 ? 'مجاني' : money(t.fee)) + '</span></div>';
                html += '<div class="nz-sum-row is-total"><span>الإجمالي</span><span>' + money(t.total) + '</span></div>';
                html += '<p class="nz-sum-note">' + (t.subtotal >= BRAND.freeOver
                    ? 'التوصيل مجاني فوق ' + BRAND.freeOver + ' ج.م.'
                    : 'فاضل ' + (BRAND.freeOver - t.subtotal) + ' ج.م والتوصيل يبقى مجاني.') +
                    ' الاستلام من الفرع من غير توصيل.</p>';
                html += '</div>';
                html += '<button type="button" class="nz-primary" data-act="go" data-to="details">كمل الطلب</button>';
                html += '<button type="button" class="nz-quiet" data-act="go" data-to="menu">أضف أصناف تانية</button>';
            }
        }

        if (view === 'details') {
            html += '<div class="nz-seg" role="group" aria-label="نوع الطلب">' +
                '<button type="button" class="' + (state.mode === 'delivery' ? 'is-on' : '') + '" data-act="mode" data-id="delivery">توصيل</button>' +
                '<button type="button" class="' + (state.mode === 'pickup' ? 'is-on' : '') + '" data-act="mode" data-id="pickup">استلام من الفرع</button>' +
                '</div>';
            if (state.mode === 'pickup') {
                html += '<div class="nz-branch">' +
                    '<p class="nz-branch-title">' + esc(BRAND.branch) + '</p>' +
                    '<p class="nz-branch-sub">بيبقى جاهز بعد 15 دقيقة من التأكيد.</p>' +
                    '</div>';
            }
            html += field('name', 'الاسم', { placeholder: 'اسمك' });
            html += field('phone', 'رقم الموبايل', { placeholder: '01xxxxxxxxx', tel: true });
            if (state.mode === 'delivery') {
                html += field('address', 'العنوان', { placeholder: 'الشارع، رقم العمارة، الدور' });
            }
            html += field('notes', 'ملاحظات على الطلب (اختياري)', { placeholder: 'أي حاجة تانية', multiline: true });
            html += '<p class="nz-label nz-label-pay">الدفع</p>';
            html += '<div class="nz-pay">' +
                '<button type="button" class="nz-pay-card' + (state.pay === 'cash' ? ' is-on' : '') + '" data-act="pay" data-id="cash">' +
                '<span class="nz-pay-title">كاش عند التسليم</span><span class="nz-pay-sub">تدفع للمندوب</span></button>' +
                '<button type="button" class="nz-pay-card' + (state.pay === 'wallet' ? ' is-on' : '') + '" data-act="pay" data-id="wallet">' +
                '<span class="nz-pay-title">إنستاباي</span><span class="nz-pay-sub">تحويل على رقم المحل</span></button>' +
                '</div>';
            html += '<button type="button" class="nz-primary" data-act="review">راجع الطلب</button>';
        }

        if (view === 'review') {
            var message = buildMessage();
            var waHref = 'https://wa.me/' + BRAND.whatsapp + '?text=' + encodeURIComponent(message);
            html += '<p class="nz-review-lead">دي الرسالة اللي هتتبعت على واتساب، زي ما هي بالظبط.</p>';
            html += '<pre class="nz-msg">' + esc(message) + '</pre>';
            html += '<p class="nz-fine nz-msg-note">الرسالة بتفتح على واتساب عندك قبل ما تتبعت، فتقدر تراجعها أو تعدلها.</p>';
            html += '<a class="nz-wa" href="' + esc(waHref) + '" target="_blank" rel="noreferrer">' +
                whatsappIcon() + '<span>ابعت الطلب على واتساب</span></a>';
            html += '<div class="nz-review-links">' +
                '<button type="button" class="nz-quiet" data-act="go" data-to="cart">تعديل السلة</button>' +
                '<button type="button" class="nz-quiet" data-act="go" data-to="details">تعديل البيانات</button>' +
                '</div>';
        }

        html += '<p class="nz-foot">صفحة نموذج: الأسماء والأسعار والصور توضيحية، ورقم الواتساب تجريبي.</p>';
        html += '</div>';

        if (state.toast) {
            html += '<div class="nz-toast" role="status">' + esc(state.toast) + '</div>';
        }
        html += '</div>';

        app.innerHTML = html;

        if (state.focusSel) {
            var el = app.querySelector(state.focusSel);
            if (el) {
                el.focus();
                if (typeof el.setSelectionRange === 'function' && typeof state.caret === 'number') {
                    try { el.setSelectionRange(state.caret, state.caret); } catch (e) { /* ignore */ }
                }
            }
            state.focusSel = null;
            state.caret = null;
        }
    }

    function add(drink) {
        var line = state.cart[drink.id] || { qty: 0, note: '' };
        state.cart[drink.id] = { qty: line.qty + 1, note: line.note };
        state.toast = 'اتضاف للسلة: ' + drink.name;
        render();
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
            state.toast = null;
            toastTimer = null;
            render();
        }, 2000);
    }

    function setQty(id, qty) {
        if (qty <= 0) {
            delete state.cart[id];
            if (state.openNote === id) state.openNote = null;
        } else {
            state.cart[id] = { qty: qty, note: state.cart[id].note };
        }
        render();
    }

    function checkForm() {
        var next = {};
        if (state.form.name.trim().length < 2) next.name = 'اكتب اسمك عشان نعرف ننده عليك';
        var phone = state.form.phone.replace(/\s/g, '');
        if (!/^01\d{9}$/.test(phone)) next.phone = 'رقم الموبايل لازم 11 رقم ويبدأ بـ 01';
        if (state.mode === 'delivery' && state.form.address.trim().length < 8) {
            next.address = 'اكتب الشارع ورقم العمارة والدور';
        }
        state.errors = next;
        return Object.keys(next).length === 0;
    }

    app.addEventListener('click', function (e) {
        var el = e.target.closest ? e.target.closest('[data-act]') : null;
        if (!el) return;
        var act = el.getAttribute('data-act');
        var id = el.getAttribute('data-id');

        if (act === 'go') {
            state.screen = el.getAttribute('data-to');
            render();
        } else if (act === 'add') {
            add(drinkById(id));
        } else if (act === 'inc') {
            setQty(id, state.cart[id].qty + 1);
        } else if (act === 'dec') {
            setQty(id, state.cart[id].qty - 1);
        } else if (act === 'cat') {
            state.category = id;
            render();
        } else if (act === 'note') {
            state.openNote = state.openNote === id ? null : id;
            if (state.openNote) state.focusSel = '#note-' + id;
            render();
        } else if (act === 'mode') {
            state.mode = id;
            if (id === 'pickup') delete state.errors.address;
            render();
        } else if (act === 'pay') {
            state.pay = id;
            render();
        } else if (act === 'review') {
            if (checkForm()) state.screen = 'review';
            render();
        }
    });

    app.addEventListener('input', function (e) {
        var el = e.target;
        var kind = el.getAttribute && el.getAttribute('data-input');
        if (!kind) return;
        var caret = typeof el.selectionStart === 'number' ? el.selectionStart : null;
        if (kind === 'note') {
            var id = el.getAttribute('data-id');
            if (!state.cart[id]) return;
            state.cart[id].note = el.value;
            state.focusSel = '#note-' + id;
        } else if (kind === 'field') {
            var key = el.getAttribute('data-key');
            state.form[key] = el.value;
            if (state.errors[key]) delete state.errors[key];
            state.focusSel = '#f-' + key;
        }
        state.caret = caret;
        render();
    });

    render();
})();
