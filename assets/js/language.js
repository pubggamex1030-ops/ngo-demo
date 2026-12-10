/* Language dropdown for Sarw Swaraj.
   The site text is written in Hindi (BASE). Visitors see ENGLISH by default.
   Our own translator (no Google widget): text nodes are sent in batches to Google's public
   translate endpoint and replaced in place; results are cached in localStorage per language.
   Choice is kept in cookie sw_lang; ?lang=xx in the URL also sets it; ?langdebug=1 shows a status bar. */
(function () {
    var select = document.getElementById('languageSelect');
    if (!select) return;
    var BASE = 'hi', DEFAULT = 'en';
    var DEBUG = /[?&]langdebug=1/.test(location.search);

    function getCookie(name) {
        var m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
        return m ? decodeURIComponent(m[1]) : '';
    }
    function hasOption(code) {
        return Array.prototype.some.call(select.options, function (o) { return o.value === code; });
    }
    function dbg(msg) {
        if (!DEBUG) return;
        var box = document.getElementById('swLangDbg');
        if (!box) {
            box = document.createElement('div');
            box.id = 'swLangDbg';
            box.setAttribute('translate', 'no');
            box.style.cssText = 'position:fixed;left:0;bottom:0;z-index:99999;background:#000;color:#0f0;font:13px monospace;padding:6px;max-width:100%';
            document.body.appendChild(box);
        }
        box.textContent += ' | ' + msg;
    }
    // old Google-widget cookie is no longer used
    ['', '; domain=' + location.hostname, '; domain=.' + location.hostname].forEach(function (d) {
        document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
    });

    var fromUrl = new URLSearchParams(location.search).get('lang');
    var language = (fromUrl && hasOption(fromUrl)) ? fromUrl : getCookie('sw_lang');
    if (!language || !hasOption(language)) language = DEFAULT;
    document.cookie = 'sw_lang=' + language + '; path=/; max-age=31536000; SameSite=Lax';
    select.value = language;
    select.addEventListener('change', function () {
        document.cookie = 'sw_lang=' + select.value + '; path=/; max-age=31536000; SameSite=Lax';
        if (fromUrl) { // drop ?lang= so the new choice wins
            var u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.toString();
        } else {
            location.reload();
        }
    });
    dbg('lang=' + language);
    if (language === BASE) return;

    document.documentElement.setAttribute('lang', language);

    /* ---------- cache ---------- */
    var CACHE_KEY = 'sw_tr3_' + language;
    var cache = {};
    try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') || {}; } catch (e) { cache = {}; }
    function saveCache() {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch (e) { /* full or blocked */ }
    }

    /* ---------- collect text ---------- */
    var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, SVG: 1, OPTION: 1, SELECT: 1 };
    var HAS_LETTER = /[A-Za-zऀ-ॿ]/;
    function skipped(el) {
        for (; el && el !== document.body; el = el.parentElement) {
            if (SKIP[el.tagName] || el.getAttribute('translate') === 'no' ||
                (el.classList && el.classList.contains('notranslate'))) return true;
        }
        return false;
    }
    var items = []; // {apply(text), src}
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    for (var n = walker.nextNode(); n; n = walker.nextNode()) {
        var raw = n.nodeValue, text = raw.trim();
        if (!text || !HAS_LETTER.test(text) || skipped(n.parentElement)) continue;
        // pure English bits stay as they are when target is English
        if (language === 'en' && !/[ऀ-ॿ]/.test(text)) continue;
        (function (node, lead, trail) {
            var prev = node.previousSibling;
            while (prev && prev.nodeType === 3 && !prev.nodeValue.trim()) prev = prev.previousSibling;
            if (!prev && node.parentElement) { // first text inside an inline tag: look before that tag
                prev = node.parentElement.previousSibling;
                while (prev && prev.nodeType === 3 && !prev.nodeValue.trim()) prev = prev.previousSibling;
            }
            var afterBreak = !!(prev && prev.nodeName === 'BR');
            items.push({ src: text, cap: !afterBreak, apply: function (t) { node.nodeValue = lead + t + trail; } });
        })(n, raw.match(/^\s*/)[0], raw.match(/\s*$/)[0]);
    }
    document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(function (el) {
        var p = el.getAttribute('placeholder');
        if (p && HAS_LETTER.test(p) && !skipped(el) && !(language === 'en' && !/[ऀ-ॿ]/.test(p))) {
            items.push({ src: p.trim(), apply: function (t) { el.setAttribute('placeholder', t); } });
        }
    });
    if (/[ऀ-ॿ]/.test(document.title) || language !== 'en') {
        items.push({ src: document.title, apply: function (t) { document.title = t; } });
    }

    /* fixed English wording for menu, buttons and slogans (machine translation gets these wrong) */
    var EN = {
        'होम': 'Home', 'हमारे बारे में': 'About Us', 'प्रोजेक्ट्स': 'Projects', 'न्यूज़': 'News',
        'सदस्यता': 'Membership', 'संपर्क': 'Contact', 'संपर्क करें': 'Contact Us', 'लॉगिन': 'Login',
        'दान करें': 'Donate', 'अभी सदस्य बनें': 'Become a Member', 'सदस्य बनें': 'Become a Member',
        'सर्व स्वराज फाउंडेशन': 'Sarw Swaraj Foundation',
        'जय जवान जय किसान जय मजदूर': 'Jai Jawan · Jai Kisan · Jai Mazdoor',
        'न्याय अधिकार कर्तव्य सेवा सम्मान समानता': 'Justice · Rights · Duty · Service · Respect · Equality',
        'जीओ और जीने दो': 'Live and Let Live',
        'त्याग तपस्या बलिदान परंपरा संस्कृति राष्ट्रनिर्माण': 'Sacrifice · Devotion · Tradition · Culture · Nation Building',
        'वसुधैव कुटुंबकम': 'Vasudhaiva Kutumbakam – the world is one family',
        'देश सेवा · मानव सेवा · जीव सेवा · प्रकृति सेवा': 'Service to Nation · Humanity · All Beings · Nature',
        'सर्वजन हिताय : सर्वजन सुखाय :': 'For the welfare and happiness of all',
        'सेवा के कार्यक्षेत्र': 'Areas of Service', 'दादा जी': 'Grandfather',
        'स्वतंत्रता सेनानी': 'Freedom Fighter', 'महिला': 'Women', 'सशक्तिकरण': 'Empowerment'
    };
    var FIXED = language === 'en' ? EN : {};
    function polish(t) {
        t = String(t).trim();
        return language === 'en' ? t.replace(/Sarva Swaraj/g, 'Sarw Swaraj').replace(/Sarv Swaraj/g, 'Sarw Swaraj') : t;
    }
    function show(it, t) {
        if (language === 'en' && t) {
            if (it.cap) t = t.charAt(0).toUpperCase() + t.slice(1);
            else if (/^(And|Or|Of|For|The|In|To|With|At|On)\b/.test(t)) t = t.charAt(0).toLowerCase() + t.slice(1);
        }
        it.apply(t);
    }

    /* apply fixed + cached ones right away */
    var todo = [];
    items.forEach(function (it) {
        if (FIXED[it.src] !== undefined) it.apply(FIXED[it.src]);
        else if (cache[it.src] !== undefined) show(it, cache[it.src]);
        else todo.push(it);
    });
    dbg(items.length + ' texts, ' + todo.length + ' to fetch');
    if (!todo.length) return;
    document.documentElement.classList.add('sw-translating');

    /* ---------- translate in batches ---------- */
    var unique = [];
    var seen = {};
    todo.forEach(function (it) { if (!seen[it.src]) { seen[it.src] = 1; unique.push(it.src); } });

    var SEP = '\n';
    var batches = [], cur = [], len = 0;
    unique.forEach(function (s) {
        var clean = s.replace(/\s*\n\s*/g, ' ');
        if (len + clean.length > 1500 && cur.length) { batches.push(cur); cur = []; len = 0; }
        cur.push({ src: s, q: clean }); len += clean.length + 1;
    });
    if (cur.length) batches.push(cur);

    function request(text) {
        var url = 'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=auto&tl=' +
            encodeURIComponent(language) + '&q=' + encodeURIComponent(text);
        return fetch(url).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        }).then(function (data) {
            return (data[0] || []).map(function (seg) { return seg[0] || ''; }).join('');
        });
    }
    function finish(batch, outs) {
        batch.forEach(function (b, i) { if (outs[i] !== undefined && outs[i].trim() !== '') cache[b.src] = polish(outs[i]); });
    }
    function runBatch(batch) {
        return request(batch.map(function (b) { return b.q; }).join(SEP)).then(function (out) {
            var parts = out.split(/\n/);
            if (parts.length === batch.length) { finish(batch, parts); return; }
            // line count changed: translate one by one
            return Promise.all(batch.map(function (b) {
                return request(b.q).then(function (t) { cache[b.src] = polish(t); }, function () {});
            }));
        });
    }

    var done = 0, failed = 0, idx = 0;
    function applyAll() {
        todo.forEach(function (it) { if (cache[it.src] !== undefined) show(it, cache[it.src]); });
    }
    function worker() {
        if (idx >= batches.length) return Promise.resolve();
        var b = batches[idx++];
        return runBatch(b).then(function () { done++; applyAll(); }, function (e) { failed++; dbg('fail ' + e.message); })
            .then(worker);
    }
    Promise.all([worker(), worker(), worker()]).then(function () {
        saveCache();
        document.documentElement.classList.remove('sw-translating');
        dbg('done ' + done + '/' + batches.length + (failed ? ' failed ' + failed : ''));
    });
})();
