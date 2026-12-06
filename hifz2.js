/* حفظ القرآن: الجولات، عجلة النطاق، شاشة الحفظ، شاشة الاختبار */
(function () {
  'use strict';
  var H = window.HZ;
  if (!H) return;
  var QM = window.QMETA || { juz: [], hizb: [], page: [] };
  var ar = H.ar, esc = H.esc;

  function LSG(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function LSS(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function LSJ(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
  function LSJS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ===== فهرس الآيات ===== */
  var IDX = null, CUM = [];
  function idx() {
    if (IDX) return Promise.resolve(IDX);
    return H.getIndex().then(function (x) {
      IDX = x; CUM = [0];
      for (var i = 0; i < x.length; i++) CUM.push(CUM[i] + x[i][3]);
      return x;
    });
  }
  function total() { return CUM[114]; }
  function ord(s, a) { return CUM[s - 1] + (a - 1); }
  function fromOrd(o) {
    o = Math.max(0, Math.min(total() - 1, o));
    var s = 1; while (s < 114 && CUM[s] <= o) s++;
    return [s, o - CUM[s - 1] + 1];
  }
  function unitOf(kind, o) { // رقم الوحدة اللي فيها الآية
    var L = QM[kind] || [], i = 0;
    for (var k = 0; k < L.length; k++) { if (ord(L[k][0], L[k][1]) <= o) i = k; else break; }
    return i;
  }
  function pageOf(o) { return unitOf('page', o) + 1; }
  function sname(s) { return (IDX && IDX[s - 1] ? String(IDX[s - 1][1]).replace('سُورَةُ ', '').replace('سورة ', '') : ('سورة ' + s)); }

  /* ===== النطاقات ===== */
  var RKEY = 'hifz.ranges2';
  function rangesLoad() {
    var r = LSJ(RKEY, null);
    if (!r || !r.length) { r = seed(); LSJS(RKEY, r); }
    return r;
  }
  function seed() {
    return [
      { id: 's_short', name: 'السور القصيرة', kind: 'مقترح', from: [99, 1], to: [114, 6] },
      { id: 's_baqara', name: 'سورة البقرة — أول صفحتين', kind: 'مقترح', from: [2, 1], to: [2, 16] },
      { id: 's_hifz', name: 'حفظك', kind: 'الحفظ', from: [78, 1], to: [114, 6] }
    ];
  }
  function rangesSave(r) { LSJS(RKEY, r); }
  function currentRange() {
    var cur = LSJ('hifz.cur', null);
    if (cur && cur.from && cur.to) return cur;
    var r = rangesLoad();
    return r[2] || r[0];
  }
  function setCurrent(rg) { LSJS('hifz.cur', rg); }
  function rlabel(rg) {
    if (!rg) return '';
    if (rg.name) return rg.name;
    var p1 = pageOf(ord(rg.from[0], rg.from[1])), p2 = pageOf(ord(rg.to[0], rg.to[1]));
    if (p1 !== p2) return 'ص' + ar(p1) + '-' + ar(p2);
    if (rg.from[0] === rg.to[0]) return sname(rg.from[0]) + ' ' + ar(rg.from[1]) + '-' + ar(rg.to[1]);
    return 'ص' + ar(p1);
  }
  function rspan(rg) { // نسبة من القرآن
    var n = ord(rg.to[0], rg.to[1]) - ord(rg.from[0], rg.from[1]) + 1;
    return Math.max(0, Math.round(n * 1000 / total()) / 10);
  }



  /* ===== المصحف: قراءة ===== */
  var RDP = 1;
  function pageRange(p) {
    var f = QM.page[p - 1], t = QM.page[p];
    return { from: f, to: fromOrd(ord(t[0], t[1]) - 1) };
  }
  function jumpHtml() {
    var tabs = [['سورة', 's'], ['جزء', 'j'], ['حزب', 'h'], ['صفحة', 'p']];
    var h = '<div class="jtabs">' + tabs.map(function (t, i) {
      return '<button class="jtab' + (i === 0 ? ' on' : '') + '" data-t="' + t[1] + '">' + t[0] + '</button>';
    }).join('') + '</div><div class="jgrid" id="jgrid"></div>';
    return h;
  }
  function jumpFill(kind, onPick) {
    var g = H.$('jgrid'), h = '';
    if (kind === 's') {
      for (var i = 1; i <= 114; i++) h += '<button class="jcell" data-v="' + i + '"><small>' + ar(i) + '</small>' + esc(sname(i)) + '</button>';
    } else if (kind === 'j') {
      for (var j = 1; j <= 30; j++) h += '<button class="jcell" data-v="' + j + '">' + ar(j) + '</button>';
    } else if (kind === 'h') {
      for (var k = 1; k <= 60; k++) h += '<button class="jcell" data-v="' + k + '">' + ar(k) + '</button>';
    } else {
      for (var m = 1; m <= 604; m++) h += '<button class="jcell" data-v="' + m + '">' + ar(m) + '</button>';
    }
    g.innerHTML = h;
    Array.prototype.forEach.call(g.querySelectorAll('.jcell'), function (b) {
      b.onclick = function () { onPick(+b.getAttribute('data-v')); };
    });
  }
  function viewRead(p0) {
    H.head('المصحف', true);
    document.body.classList.add('readmode');
    var page = p0 ? Math.max(1, Math.min(604, p0)) : (parseInt(LSG('hifz.read.page') || '1', 10) || 1);
    H.app().innerHTML =
      '<div class="rdtop"><button class="rbtn" id="rjump">☰ الانتقال</button><span class="rdmid" id="rdmid">ص ١</span><button class="rbtn" id="rbmk">علامة</button></div>' +
      '<div class="rdcard" id="rdcard"><div class="rdbody" id="rdbody"><p class="note" style="padding:16px">بحمّل…</p></div>' +
        '<div class="pfoot"><div class="pft"><b id="rsur"></b><small id="rpos"></small></div><button class="pico" id="rbm2">' + ic('flag', 18) + '</button></div></div>' +
      '<div class="rdnav"><button class="rbtn wide" id="rprev">السابق</button><button class="rbtn wide" id="rnext">التالي</button></div>' +
      '<div class="drw" id="jsheet" hidden><div class="drwo" id="jclose"></div><div class="jpanel"><b class="jttl">الانتقال إلى</b>' + jumpHtml() + '</div></div>';

    function marks() { return LSJ('hifz.read.bm', []); }
    function draw(p) {
      p = Math.max(1, Math.min(604, p));
      var rg = pageRange(p);
      var sc0 = prefs().script;
      scriptData(sc0).then(function (MAP) {
      loadAyahs(rg).then(function (list) {
        if (!list.length) return;
        var h = '', lastS = 0;
        list.forEach(function (ay) {
          if (ay.s !== lastS) { h += '<div class="sband">سورة ' + esc(sname(ay.s)) + '</div>'; lastS = ay.s; }
          var raw = (MAP && MAP[ay.s] && MAP[ay.s][ay.a - 1]) ? MAP[ay.s][ay.a - 1] : ay.u;
          var w = String(raw).split(/\s+/).filter(Boolean).map(esc).join(' ');
          h += '<span class="rdw">' + w + ' <span class="mark">' + ar(ay.a) + '</span></span> ';
        });
        var rb = H.$('rdbody');
        rb.className = 'rdbody' + (sc0 === 1 ? ' indo' : (sc0 === 2 ? ' trl' : ''));
        rb.innerHTML = h;
        H.$('rdbody').scrollTop = 0;
        page = p; RDP = p;
        H.$('rdmid').textContent = 'ص ' + ar(p);
        H.$('rsur').textContent = sname(list[0].s) + (list[list.length - 1].s !== list[0].s ? ' ← ' + sname(list[list.length - 1].s) : '');
        var o = ord(list[0].s, list[0].a);
        H.$('rpos').textContent = 'الجزء ' + ar(unitOf('juz', o) + 1) + '، الحزب ' + ar(unitOf('hizb', o) + 1);
        LSS('hifz.read.page', String(p));
        var on = marks().indexOf(p) >= 0;
        H.$('rbm2').classList.toggle('on', on);
        H.$('rbmk').textContent = on ? 'علامة ✓' : 'علامة';
      });
      });
    }
    H.$('rprev').onclick = function () { draw(page - 1); };
    H.$('rnext').onclick = function () { draw(page + 1); };
    function toggleMark() {
      var b = marks(), i = b.indexOf(page);
      if (i >= 0) b.splice(i, 1); else b.push(page);
      LSJS('hifz.read.bm', b);
      H.$('rbm2').classList.toggle('on', i < 0);
      H.$('rbmk').textContent = i < 0 ? 'علامة ✓' : 'علامة';
    }
    H.$('rbm2').onclick = toggleMark;
    H.$('rbmk').onclick = toggleMark;
    // التقليب بالسحب
    var x0 = null, y0 = null;
    var card = H.$('rdcard');
    card.addEventListener('touchstart', function (e) { var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; }, { passive: true });
    card.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      x0 = null;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy)) return;
      draw(dx < 0 ? page + 1 : page - 1);
    }, { passive: true });
    // الانتقال
    var kind = 's';
    H.$('rjump').onclick = function () {
      H.$('jsheet').hidden = false;
      jumpFill(kind, pick);
    };
    H.$('jclose').onclick = function () { H.$('jsheet').hidden = true; };
    Array.prototype.forEach.call(H.app().querySelectorAll('.jtab'), function (b) {
      b.onclick = function () {
        kind = b.getAttribute('data-t');
        Array.prototype.forEach.call(H.app().querySelectorAll('.jtab'), function (x) { x.classList.toggle('on', x === b); });
        jumpFill(kind, pick);
      };
    });
    function pick(v) {
      var st;
      if (kind === 's') st = [v, 1];
      else if (kind === 'j') st = QM.juz[v - 1];
      else if (kind === 'h') st = QM.hizb[v - 1];
      else { H.$('jsheet').hidden = true; draw(v); return; }
      H.$('jsheet').hidden = true;
      draw(pageOf(ord(st[0], st[1])));
    }
    draw(page);
  }

  /* ===== إعدادات الخط وشكل الصفحة ===== */
  var FONTS = [
    { n: 'أميري قرآن', f: '"Amiri Quran","Noto Naskh Arabic",serif' },
    { n: 'شهرزاد', f: '"Scheherazade New","Noto Naskh Arabic",serif' },
    { n: 'نسخ (خط الجهاز)', f: '"Noto Naskh Arabic",serif' }
  ];
  function prefs() {
    var f = parseInt(LSG('hifz.font') || '0', 10), st = parseInt(LSG('hifz.style') || '0', 10), lh = parseInt(LSG('hifz.lh') || '1', 10), sc = parseInt(LSG('hifz.script') || '0', 10);
    return { font: (f >= 0 && f < FONTS.length) ? f : 0, style: st === 1 ? 1 : 0, lh: (lh >= 0 && lh <= 2) ? lh : 1, script: (sc === 1 || sc === 2) ? sc : 0 };
  }
  var SCRIPTS = [{ n: 'عثماني', d: 'خط المصحف المدني' }, { n: 'إندوپاك', d: 'الطريقة الهندية' }, { n: 'حروف لاتينية', d: 'نقل صوتي للقراءة' }];
  var SCR = {};
  function scriptData(k) {
    if (!k) return Promise.resolve(null);
    var f = k === 1 ? 'indo.json' : 'trl.json';
    if (SCR[f]) return SCR[f];
    SCR[f] = fetch(f).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { delete SCR[f]; return null; });
    return SCR[f];
  }
  function applyPrefs() {
    var p = prefs(), r = document.documentElement;
    r.style.setProperty('--qfont', FONTS[p.font].f);
    r.style.setProperty('--qlh', String([2.2, 2.6, 3.0][p.lh]));
    r.style.setProperty('--qsize', String([1.35, 1.5, 1.65][p.lh]));
    document.body.classList.toggle('paged', p.style === 0);
  }
  function viewSettings() {
    H.head('الإعدادات', true);
    var p = prefs();
    H.app().innerHTML =
      '<div class="sect"><span>◆</span> خط المصحف</div>' +
      '<div class="optlist" id="fopts">' + FONTS.map(function (f, i) {
        return '<button class="opt' + (i === p.font ? ' on' : '') + '" data-f="' + i + '"><span class="optsample" style="font-family:' + f.f + '">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</span><small>' + esc(f.n) + '</small></button>';
      }).join('') + '</div>' +
      '<div class="sect"><span>◆</span> حجم الخط</div>' +
      '<div class="optrow" id="lopts">' + ['صغير', 'وسط', 'كبير'].map(function (t, i) {
        return '<button class="opt sm' + (i === p.lh ? ' on' : '') + '" data-l="' + i + '">' + t + '</button>';
      }).join('') + '</div>' +
      '<div class="sect"><span>◆</span> شكل الصفحة</div>' +
      '<div class="optrow" id="sopts">' +
        '<button class="opt sm' + (p.style === 0 ? ' on' : '') + '" data-s="0">صفحة مصحف</button>' +
        '<button class="opt sm' + (p.style === 1 ? ' on' : '') + '" data-s="1">سطور عادية</button>' +
      '</div>' +
      '<div class="sect"><span>◆</span> نص المصحف</div>' +
      '<div class="optlist" id="scopts">' + SCRIPTS.map(function (x, i) {
        return '<button class="opt' + (i === p.script ? ' on' : '') + '" data-sc="' + i + '"><span class="optsample" style="font-size:' + (i === 2 ? '1rem' : '1.35rem') + '">' + (i === 0 ? 'بِسْمِ ٱللَّهِ' : (i === 1 ? 'بِسۡمِ اللّٰهِ' : 'Bismillaah')) + '</span><small>' + esc(x.n) + ' — ' + esc(x.d) + '</small></button>';
      }).join('') + '</div>' +
      '<p class="note" style="margin:6px 2px 0">الإندوپاك والحروف اللاتينية بيغيّروا شكل النص في المصحف بس. التسميع والمايك بيفضلوا على النص العثماني.</p>' +
      '<div class="sect"><span>◆</span> الصوت</div>' +
      '<button class="custom" id="snd2"><span class="stx"><b>أصوات اللمس</b><small id="snd2st">' + (Snd.muted() ? 'مقفولة' : 'مفتوحة') + '</small></span><span class="plus" id="snd2b">' + (Snd.muted() ? '✕' : '✓') + '</span></button>' +
      '<p class="note" style="margin-top:14px">الخطوط جوّه التطبيق نفسه، مش من الإنترنت. اختيارك بيتحفظ على الجهاز.</p>';
    H.app().querySelectorAll('[data-f]').forEach(function (b) {
      b.onclick = function () {
        LSS('hifz.font', b.getAttribute('data-f')); applyPrefs();
        H.app().querySelectorAll('[data-f]').forEach(function (x) { x.classList.toggle('on', x === b); });
      };
    });
    H.app().querySelectorAll('[data-l]').forEach(function (b) {
      b.onclick = function () {
        LSS('hifz.lh', b.getAttribute('data-l')); applyPrefs();
        H.app().querySelectorAll('[data-l]').forEach(function (x) { x.classList.toggle('on', x === b); });
      };
    });
    H.app().querySelectorAll('[data-s]').forEach(function (b) {
      b.onclick = function () {
        LSS('hifz.style', b.getAttribute('data-s')); applyPrefs();
        H.app().querySelectorAll('[data-s]').forEach(function (x) { x.classList.toggle('on', x === b); });
      };
    });
    H.app().querySelectorAll('[data-sc]').forEach(function (b) {
      b.onclick = function () {
        LSS('hifz.script', b.getAttribute('data-sc'));
        H.app().querySelectorAll('[data-sc]').forEach(function (x) { x.classList.toggle('on', x === b); });
      };
    });
    H.$('snd2').onclick = function () {
      var m = !Snd.muted(); Snd.set(m);
      H.$('snd2st').textContent = m ? 'مقفولة' : 'مفتوحة';
      H.$('snd2b').textContent = m ? '✕' : '✓';
    };
  }

  /* ===== إعدادات الاختبار ===== */
  function tcfg() { var c = LSJ('hifz.test', null); return c && c.qs ? c : { qs: 2, per: 3 }; }

  /* ===== تحميل آيات النطاق ===== */
  function loadAyahs(rg) {
    var o1 = ord(rg.from[0], rg.from[1]), o2 = ord(rg.to[0], rg.to[1]);
    var ps = [];
    for (var s = rg.from[0]; s <= rg.to[0]; s++) ps.push(s);
    return Promise.all(ps.map(function (s) { return H.getSurah(s).then(function (d) { return [s, d]; }); })).then(function (arr) {
      var out = [];
      arr.forEach(function (x) {
        var s = x[0], d = x[1] || {};
        (d.ayahs || []).forEach(function (a) {
          var o = ord(s, a[0]);
          if (o >= o1 && o <= o2) out.push({ s: s, a: a[0], u: a[1], m: a[2] || a[1], nm: d.name });
        });
      });
      out.sort(function (p, q) { return ord(p.s, p.a) - ord(q.s, q.a); });
      return out;
    });
  }

  function ic(n, s) {
    s = s || 20;
    var p = {
      mic: '<path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4zm6-4a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.9V22h2v-3.1A8 8 0 0 0 20 11z"/>',
      pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>',
      play: '<path d="M8 5l11 7-11 7z"/>',
      check: '<path d="M4 12l5 5L20 6" fill="none" stroke="currentColor" stroke-width="2.6"/>',
      eye: '<path d="M12 5c5 0 9 4.5 9 7s-4 7-9 7-9-4.5-9-7 4-7 9-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>',
      sim: '<g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.4"/><path d="M15.4 15.4L21 21"/></g>',
      note: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="16.5" cy="16" r="2.6"/></g>',
      flag: '<path d="M6 3h12v18l-6-4-6 4z"/>',
      clock: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v6l4 2" fill="none" stroke="currentColor" stroke-width="2"/>',
      list: '<path d="M4 6h16v2H4zM4 11h16v2H4zM4 16h10v2H4z"/>',
      book: '<path d="M12 6.5C10.5 5.4 8.6 5 6.5 5H4v13h2.5c2.1 0 4 .4 5.5 1.5 1.5-1.1 3.4-1.5 5.5-1.5H20V5h-2.5c-2.1 0-4 .4-5.5 1.5z"/>'
    }[n] || '';
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="currentColor" style="vertical-align:middle">' + p + '</svg>';
  }


  /* ===== الرئيسية بشكل ترتيل ===== */
  function art(kind, id) {
    var sky = kind === 'a' ? '#0a2f2a' : '#0b2b33';
    var gnd = kind === 'a' ? '#14614f' : '#12414d';
    var hill = kind === 'a'
      ? '<path d="M0 138 L34 112 L58 132 L86 104 L118 136 L160 118 L160 200 L0 200Z" fill="' + gnd + '" opacity=".95"/>' +
        '<path d="M0 168 L46 148 L84 170 L124 150 L160 166 L160 200 L0 200Z" fill="#082420" opacity=".9"/>' +
        '<circle cx="24" cy="30" r="9" fill="#f3e6c0" opacity=".5"/>'
      : '<path d="M44 200 V112 a36 36 0 0 1 72 0 V200Z" fill="' + gnd + '"/>' +
        '<path d="M58 200 V122 a22 22 0 0 1 44 0 V200Z" fill="#082420" opacity=".85"/>' +
        '<path d="M104 200 V70 a12 12 0 0 1 24 0 V200Z" fill="' + gnd + '" opacity=".7"/>' +
        '<circle cx="24" cy="30" r="9" fill="#f3e6c0" opacity=".55"/>';
    return '<svg class="art" viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="ag' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky + '"/><stop offset="1" stop-color="#0f4a44"/></linearGradient>' +
      '<pattern id="ap' + id + '" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M10 0 L20 10 L10 20 L0 10Z" fill="none" stroke="#ffffff" stroke-width=".4" opacity=".18"/></pattern></defs>' +
      '<rect width="160" height="200" fill="url(#ag' + id + ')"/><rect width="160" height="200" fill="url(#ap' + id + ')"/>' + hill + '</svg>';
  }
  function drawer() {
    var items = [
      ['#/read', 'المصحف — اقرأ'],
      ['#/surahs', 'قائمة السور والتلاوة'],
      ['#/progress', 'تقدمي والهدف'],
      ['#/weak', 'كلماتي الضعيفة'],
      ['#/rank', 'الترتيب العام'],
      ['#/chat', 'الشات'],
      ['#/find', 'دوّر على آية بالصوت'],
      ['#/settings', 'الإعدادات والخط']
    ];
    return '<div class="drw" id="drw" hidden><div class="drwo" id="drwo"></div><div class="drwb">' +
      '<div class="drwh">حفظ القرآن</div>' +
      items.map(function (it) { return '<button class="drwi" data-go="' + it[0] + '">' + esc(it[1]) + '</button>'; }).join('') +
      '<p class="note" style="margin-top:12px">كل حاجة قديمة موجودة هنا. الرئيسية بقت للحفظ والاختبار.</p>' +
      '</div></div>';
  }
  function viewHomeT() {
    H.head('وضع الحفظ', true);
    var cfg = tcfg(), rs = rangesLoad(), cur = currentRange();
    var qsOpt = [2, 5, 10], perOpt = [1, 2, 3, 5];
    function qsLbl(n) { return n === 1 ? 'سؤال واحد' : (n === 2 ? 'سؤالين' : ar(n) + ' أسئلة'); }
    function perLbl(n) { return n === 1 ? 'آية' : (n === 2 ? 'آيتين' : ar(n) + ' آيات'); }
    H.app().innerHTML =
      '<div class="mrows"><button class="mrow" id="mread"><span class="mri">' + ic('book', 18) + '</span><span class="stx"><b>المصحف للقراءة</b><small>٦٠٤ صفحة، تقليب وعلامة ومتابعة من آخر صفحة</small></span></button>' +
        '<button class="mrow" id="mset"><span class="mri">' + ic('clock', 18) + '</span><span class="stx"><b>الإعدادات والخط</b><small>خط المصحف، الحجم، الأصوات</small></span></button></div>' +
      '<div class="mrow2"><button class="mrow sm" id="mmist"><span class="mri">' + ic('sim', 15) + '</span><span class="stx"><b>أخطائي</b></span></button>' +
        '<button class="mrow sm" id="mstats"><span class="mri">' + ic('list', 15) + '</span><span class="stx"><b>تقدمي</b></span></button>' +
        '<button class="mrow sm" id="mmadh"><span class="mri">' + ic('note', 15) + '</span><span class="stx"><b>مدح وذكر</b></span></button></div>' +
      '<div class="setcard">' +
        '<button class="set" id="setq"><span class="sic o">' + ic('clock', 18) + '</span><span class="stx"><b>' + qsLbl(cfg.qs) + '</b><small>مدة الجلسة</small></span></button>' +
        '<button class="set" id="setp"><span class="sic b">' + ic('list', 18) + '</span><span class="stx"><b>' + perLbl(cfg.per) + '</b><small>طول السؤال</small></span></button>' +
      '</div>' +
      '<div class="sect"><span>✦</span> مقترح لك</div>' +
      '<div class="sug">' +
        '<div class="sugcard" data-id="s_short">' + art('a', 'a') + '<div class="sugtx"><b>السور القصيرة</b><small>ابدأ بآخر ١٦ سورة</small><small>الزلزلة - الناس</small></div><button class="gobtn">' + ic('play', 14) + ' ابدأ</button></div>' +
        '<div class="sugcard" data-id="s_baqara">' + art('b', 'b') + '<div class="sugtx"><b>سورة البقرة</b><small>أول صفحتين</small><small>ص ٢ - ٣</small></div><button class="gobtn">' + ic('play', 14) + ' ابدأ</button></div>' +
      '</div>' +
      '<div class="sect"><span>★</span> مختاراتك</div>' +
      '<div class="saved">' + rs.map(function (r) {
        return '<div class="svd" data-id="' + r.id + '"><span class="sic brain">' + ic('book', 16) + '</span><span class="stx"><b>' + esc(r.name || rlabel(r)) + '</b><small>' + esc(r.kind || 'نطاق') + ' • ' + ar(rspan(r)) + '٪ من القرآن</small></span><button class="go" data-go2="' + r.id + '">' + ic('play', 16) + '</button></div>';
      }).join('') + '</div>' +
      '<button class="custom" id="mk"><span class="plus">+</span><span class="stx"><b>إنشاء نطاق مخصص</b><small>اختر الصفحات أو الجزء أو السورة أو المزيد</small></span></button>' +
      '<div style="height:96px"></div>' +
      '<div class="dock"><span class="curchip" id="curchip">' + esc(rlabel(cur)) + '</span><button class="startbig" id="start" aria-label="ابدأ">' + ic('play', 26) + '</button></div>';

    var app2 = H.app();
    app2.querySelectorAll('.sugcard').forEach(function (c) {
      c.onclick = function () { startWith(c.getAttribute('data-id')); };
    });
    app2.querySelectorAll('.svd').forEach(function (d) {
      d.onclick = function () { startWith(d.getAttribute('data-id')); };
    });
    H.$('setq').onclick = function () {
      var i = qsOpt.indexOf(cfg.qs); cfg.qs = qsOpt[(i + 1) % qsOpt.length]; LSJS('hifz.test', cfg);
      H.$('setq').querySelector('b').textContent = qsLbl(cfg.qs);
    };
    H.$('setp').onclick = function () {
      var i = perOpt.indexOf(cfg.per); cfg.per = perOpt[(i + 1) % perOpt.length]; LSJS('hifz.test', cfg);
      H.$('setp').querySelector('b').textContent = perLbl(cfg.per);
    };
    H.$('mk').onclick = function () { location.hash = '#/wheel'; };
    H.$('start').onclick = function () { setCurrent(cur); location.hash = '#/mem'; };
    H.$('curchip').onclick = function () { location.hash = '#/wheel'; };
    H.$('mread').onclick = function () { location.hash = '#/read'; };
    H.$('mset').onclick = function () { location.hash = '#/settings'; };
    H.$('mmist').onclick = function () { location.hash = '#/mistakes'; };
    H.$('mstats').onclick = function () { location.hash = '#/stats'; };
    H.$('mmadh').onclick = function () { location.hash = '#/madh'; };
    function startWith(id) {
      var all = rangesLoad(), r = all.filter(function (x) { return x.id === id; })[0];
      if (!r) return;
      setCurrent(r); location.hash = '#/mem';
    }
  }

  /* ===== شاشة الاختبار ===== */
  function viewTest() {
    H.head('اختبار', true);
    var app = H.app();
    var cfg = tcfg(), rs = rangesLoad(), cur = currentRange();
    var qsOpt = [2, 5, 10], perOpt = [1, 2, 3, 5];
    function qsLbl(n) { return n === 1 ? 'سؤال واحد' : (n === 2 ? 'سؤالين' : ar(n) + ' أسئلة'); }
    function perLbl(n) { return n === 1 ? 'آية' : (n === 2 ? 'آيتين' : ar(n) + ' آيات'); }
    app.innerHTML =
      '<div class="tbar"><button class="icon2" id="tclock" aria-label="الإعدادات">' + ic('clock', 20) + '</button></div>' +
      '<div class="setcard">' +
        '<button class="set" id="setq"><span class="sic o">' + ic('clock', 18) + '</span><span class="stx"><b>' + qsLbl(cfg.qs) + '</b><small>مدة الجلسة</small></span></button>' +
        '<button class="set" id="setp"><span class="sic b">' + ic('list', 18) + '</span><span class="stx"><b>' + perLbl(cfg.per) + '</b><small>طول السؤال</small></span></button>' +
        '<button class="set slim" id="setx" aria-label="الأصوات">···</button>' +
      '</div>' +
      '<div class="sect"><span>✦</span> مقترح لك</div>' +
      '<div class="sug">' +
        sugCard('s_short', 'السور القصيرة', 'ابدأ بآخر ١٦ سورة', 'الزلزلة - الناس') +
        sugCard('s_baqara', 'سورة البقرة', 'جزء أول صفحتين', 'ص ٢ - ٣') +
      '</div>' +
      '<div class="sect"><span>★</span> مختاراتك</div>' +
      '<div class="saved">' + rs.map(function (r) {
        return '<div class="svd" data-id="' + r.id + '"><span class="sic brain">🧠</span><span class="stx"><b>' + esc(r.name || rlabel(r)) + '</b><small>' + esc(r.kind || 'نطاق') + ' • ' + ar(rspan(r)) + '٪ من القرآن</small></span><button class="go" data-go="' + r.id + '">' + ic('play', 16) + '</button></div>';
      }).join('') + '</div>' +
      '<p class="note" id="sndnote" style="text-align:center;margin-top:8px"' + (Snd.muted() ? '' : ' hidden') + '>أصوات اللمس مقفولة. دوس زرار الصوت فوق عشان تفتحها.</p>' +
      '<button class="custom" id="mk"><span class="plus">+</span><span class="stx"><b>إنشاء نطاق مخصص</b><small>اختر الصفحات أو الجزء أو السورة أو المزيد</small></span></button>' +
      '<div class="curbar"><span class="curchip" id="curchip">' + esc(rlabel(cur)) + '</span><button class="startbig" id="start">' + ic('play', 26) + '</button></div>';

    H.app().querySelectorAll('.sugcard').forEach(function (c) {
      c.querySelector('.gobtn').onclick = function (e) { e.stopPropagation(); startWith(c.getAttribute('data-id')); };
      c.onclick = function () { startWith(c.getAttribute('data-id')); };
    });
    H.app().querySelectorAll('[data-go]').forEach(function (b) {
      b.onclick = function (e) { e.stopPropagation(); startWith(b.getAttribute('data-go')); };
    });
    H.app().querySelectorAll('.svd').forEach(function (d) {
      d.onclick = function () { startWith(d.getAttribute('data-id')); };
    });
    H.$('setq').onclick = function () {
      var i = qsOpt.indexOf(cfg.qs); cfg.qs = qsOpt[(i + 1) % qsOpt.length]; LSJS('hifz.test', cfg);
      H.$('setq').querySelector('b').textContent = qsLbl(cfg.qs);
    };
    H.$('setp').onclick = function () {
      var i = perOpt.indexOf(cfg.per); cfg.per = perOpt[(i + 1) % perOpt.length]; LSJS('hifz.test', cfg);
      H.$('setp').querySelector('b').textContent = perLbl(cfg.per);
    };
    H.$('tclock').onclick = function () { location.hash = '#/settings'; };
    H.$('setx').onclick = function () {
      var m = !Snd.muted(); Snd.set(m);
      H.$('setx').textContent = m ? '✕' : '···';
      H.$('setx').setAttribute('aria-label', m ? 'الأصوات مقفولة' : 'الأصوات مفتوحة');
      var n = document.getElementById('sndnote');
      if (n) { n.hidden = !m; }
    };
    if (Snd.muted()) { H.$('setx').textContent = '✕'; }
    H.$('mk').onclick = function () { location.hash = '#/wheel'; };
    H.$('start').onclick = function () { setCurrent(cur); location.hash = '#/mem'; };
    H.$('curchip').onclick = function () { location.hash = '#/wheel'; };
    function startWith(id) {
      var all = rangesLoad(), r = all.filter(function (x) { return x.id === id; })[0];
      if (!r) return;
      setCurrent(r); location.hash = '#/mem';
    }
  }
  function sugCard(id, t, s1, s2) {
    return '<div class="sugcard" data-id="' + id + '"><div class="sugbg"></div><div class="sugtx"><span class="sugic">☰</span><b>' + esc(t) + '</b><small>' + esc(s1) + '</small><small>' + esc(s2) + '</small></div><button class="gobtn">▶ ابدأ الاختبار</button></div>';
  }

  /* ===== عجلة النطاق ===== */
  var WMODE = ['سورة', 'جزء', 'حزب', 'صفحة', 'آية'];
  function viewWheel(mode0) {
    H.head('إضافة نطاق', true);
    var mode = WMODE.indexOf(mode0) >= 0 ? mode0 : (LSG('hifz.wmode') || 'سورة');
    var sel = { a: 0, b: 0 };
    var cx = 160, cy = 160, r1 = 92, r2 = 152;
    var segs = [], N = 0;

    function build() {
      LSS('hifz.wmode', mode);
      if (mode === 'سورة') {
        N = 114;
        segs = IDX.map(function (s) { return { from: [s[0], 1], to: [s[0], s[3]], label: ar(s[0]) + ' - ' + sname(s[0]) }; });
      } else if (mode === 'جزء') {
        N = 30;
        segs = QM.juz.slice(0, 30).map(function (st, i) {
          var en = (i + 1 < 30) ? QM.juz[i + 1] : QM.juz[30];
          return { from: st, to: [en[0], en[1] === 1 ? en[1] : en[1] - 1], label: 'جزء ' + ar(i + 1) };
        });
      } else if (mode === 'حزب') {
        N = 60;
        segs = QM.hizb.slice(0, 60).map(function (st, i) {
          var en = QM.hizb[i + 1];
          return { from: st, to: [en[0], en[1] === 1 ? en[1] : en[1] - 1], label: 'حزب ' + ar(i + 1) };
        });
      } else if (mode === 'صفحة') {
        N = 604;
        segs = QM.page.slice(0, 604).map(function (st, i) {
          var en = QM.page[i + 1];
          return { from: st, to: [en[0], en[1] === 1 ? en[1] : en[1] - 1], label: 'ص ' + ar(i + 1) };
        });
      } else {
        var s0 = sel.surah || 1;
        var n = IDX[s0 - 1][3];
        N = n;
        segs = [];
        for (var a = 1; a <= n; a++) segs.push({ from: [s0, a], to: [s0, a], label: ar(a) });
      }
      if (sel.a >= N) sel.a = N - 1;
      if (sel.b >= N) sel.b = N - 1;
      draw();
    }

    function pt(r, ang) { return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)]; }
    function pathFor(i, step) {
      var a1 = -Math.PI / 2 - (i + 1) * step, a2 = -Math.PI / 2 - i * step;
      var p1 = pt(r2, a1), p2 = pt(r2, a2), p3 = pt(r1, a2), p4 = pt(r1, a1);
      var large = (a2 - a1) > Math.PI ? 1 : 0;
      return 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + 'A' + r2 + ' ' + r2 + ' 0 ' + large + ' 0 ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1) +
        'L' + p3[0].toFixed(1) + ' ' + p3[1].toFixed(1) + 'A' + r1 + ' ' + r1 + ' 0 ' + large + ' 1 ' + p4[0].toFixed(1) + ' ' + p4[1].toFixed(1) + 'Z';
    }
    function span() { var a = Math.min(sel.a, sel.b), b = Math.max(sel.a, sel.b); return { a: a, b: b }; }
    function pct() {
      var sp = span(), n = 0;
      for (var i = sp.a; i <= sp.b; i++) n += ord(segs[i].to[0], segs[i].to[1]) - ord(segs[i].from[0], segs[i].from[1]) + 1;
      return Math.round(n * 1000 / total()) / 10;
    }
    function rangeFromSel() {
      var sp = span();
      return { from: segs[sp.a].from, to: segs[sp.b].to, kind: mode, name: '' };
    }
    function draw() {
      var step = 2 * Math.PI / N, sp = span();
      var h = '<svg id="whl" viewBox="0 0 320 320" width="320" height="320">';
      for (var i = 0; i < N; i++) {
        var on = i >= sp.a && i <= sp.b;
        h += '<path d="' + pathFor(i, step) + '" fill="' + (on ? '#bfe3d6' : '#ffffff') + '" stroke="#e3e8f2" stroke-width="' + (N > 200 ? 0.3 : 0.8) + '" data-i="' + i + '"/>';
      }
      // تسميات
      var lab = [];
      if (N <= 40) { for (var j = 0; j < N; j++) lab.push(j); }
      else { for (var k = 0; k < N; k += Math.ceil(N / 24)) lab.push(k); lab.push(sp.a, sp.b); }
      lab = lab.filter(function (v, ix, arr) { return arr.indexOf(v) === ix; });
      lab.forEach(function (i) {
        var mid = -Math.PI / 2 - (i + 0.5) * step, p = pt((r1 + r2) / 2, mid), deg = mid * 180 / Math.PI + 90;
        var on = i >= sp.a && i <= sp.b;
        var txt = (N <= 40) ? segs[i].label : (mode === 'صفحة' ? ar(i + 1) : (segs[i].label || '').replace(/^[^ ]+ /, ''));
        if (txt.length > 14) txt = txt.slice(0, 14);
        h += '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" font-size="' + (N <= 40 ? 8 : 6.5) + '" fill="' + (on ? '#0f5c4d' : '#7b8794') + '" text-anchor="middle" transform="rotate(' + deg.toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')" style="pointer-events:none">' + esc(txt) + '</text>';
      });
      h += '</svg>';
      H.$('whlwrap').innerHTML = h;
      var svg = H.$('whl');
      bindWheel(svg);
      var rg = rangeFromSel();
      H.$('wpct').textContent = ar(pct()) + '٪';
      H.$('waya').textContent = sname(rg.from[0]) + ' ' + ar(rg.from[1]) + (span().a !== span().b ? ' ← ' + sname(rg.to[0]) + ' ' + ar(rg.to[1]) : '');
      H.$('wsel').textContent = (N <= 604) ? (segs[sp.a].label + (sp.b !== sp.a ? ' ← ' + segs[sp.b].label : '')) : '';
      H.$('wsave').disabled = false;
      var first = rg.from;
      H.$('wfirst').textContent = 'الآية: ' + sname(first[0]) + ' ' + ar(first[1]);
    }
    function bindWheel(svg) {
      var down = false, drag = false, tmr = null;
      function at(ev) {
        var b = svg.getBoundingClientRect();
        var x = (ev.clientX - b.left) * 320 / b.width, y = (ev.clientY - b.top) * 320 / b.height;
        var dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
        if (r < r1 || r > r2 + 4) return -1;
        var ang = Math.atan2(dy, dx), step = 2 * Math.PI / N;
        var t = (-Math.PI / 2 - ang) / step;
        var i = Math.round(t - 0.5);
        i = ((i % N) + N) % N;
        return i;
      }
      svg.addEventListener('pointerdown', function (ev) {
        var i = at(ev); if (i < 0) return;
        down = true; drag = false; sel.a = i; sel.b = i;
        tmr = setTimeout(function () { drag = true; }, 260);
        try { svg.setPointerCapture(ev.pointerId); } catch (e) {}
        draw();
      });
      svg.addEventListener('pointermove', function (ev) {
        if (!down || !drag) return;
        var i = at(ev); if (i < 0) return;
        if (i !== sel.b) { sel.b = i; draw(); }
      });
      svg.addEventListener('pointerup', function () { down = false; clearTimeout(tmr); });
      svg.addEventListener('pointercancel', function () { down = false; clearTimeout(tmr); });
    }

    H.app().innerHTML =
      '<div class="wtabs">' + WMODE.map(function (m) { return '<button class="wtab' + (m === mode ? ' on' : '') + '" data-m="' + m + '">' + m + '</button>'; }).join('') + '</div>' +
      '<div class="whead"><div class="waya" id="waya"></div><div class="wfirst" id="wfirst"></div></div>' +
      '<div class="whlwrap" id="whlwrap"></div>' +
      '<div class="wmid"><div class="wpct" id="wpct">٠٪</div><div class="wsel" id="wsel"></div></div>' +
      '<p class="whint">اضغط لاختيار مقطع. اضغط مطولًا واسحب لتحديد نطاقات.</p>' +
      '<div class="wsave"><input id="wnm" placeholder="الاسم…" autocomplete="off"><button class="b pri" id="wsave">حفظ</button></div>' +
      '<p class="note" style="text-align:center">اختر رمزًا تعبيريًا واسمًا لهذا النطاق لحفظه</p>';

    H.app().querySelectorAll('.wtab').forEach(function (b) {
      b.onclick = function () {
        mode = b.getAttribute('data-m'); sel = { a: 0, b: 0, surah: sel.surah || 1 };
        H.app().querySelectorAll('.wtab').forEach(function (x) { x.classList.toggle('on', x === b); });
        build();
      };
    });
    H.$('wsave').onclick = function () {
      var rg = rangeFromSel(), nm = (H.$('wnm').value || '').trim();
      rg.name = nm || (segs[span().a].label + (span().b !== span().a ? ' - ' + segs[span().b].label : ''));
      rg.id = 'r' + Date.now();
      var all = rangesLoad(); all.push(rg); rangesSave(all); setCurrent(rg);
      location.hash = '#/test';
    };
    idx().then(build);
  }

  /* ===== شاشة الحفظ ===== */
  var memTimer = null, memLis = null;
  function stopMem() {
    if (memTimer) { clearInterval(memTimer); memTimer = null; }
    if (memLis) { try { memLis.abort(); } catch (e) {} memLis = null; }
  }
  window.addEventListener('hashchange', function () {
    if (location.hash.indexOf('#/mem') !== 0) { stopMem(); document.body.classList.remove('memmode'); }
  });

  function viewMem(rid) {
    stopMem();
    document.body.classList.add('memmode');
    H.head('حفظ', true);
    var rg = currentRange();
    var cfg = tcfg();
    var per = cfg.per || 3;
    var app = H.app();
    app.innerHTML = '<p class="status info">بحمّل الآيات…</p>';
    loadAyahs(rg).then(function (list) {
      if (!list.length) { app.innerHTML = '<p class="status bad">النطاق فاضي. ارجع واختار نطاق تاني.</p>'; return; }
      var rounds = [], cur = [], curPage = null;
      list.forEach(function (ay) {
        var pg2 = pageOf(ord(ay.s, ay.a));
        if (curPage === null) curPage = pg2;
        if (pg2 !== curPage) { rounds.push(cur); cur = []; curPage = pg2; }
        cur.push(ay);
      });
      if (cur.length) rounds.push(cur);
      if (rounds.length > 8) {
        var k2 = Math.ceil(rounds.length / 8), g2 = [];
        for (var i2 = 0; i2 < rounds.length; i2 += k2) g2.push([].concat.apply([], rounds.slice(i2, i2 + k2)));
        rounds = g2;
      }
      var R = { ri: 0, wi: 0, spoken: 0, missed: {}, extra: 0, flat: [], hinted: {}, revealed: false, rec: false, t0: Date.now(), paused: false, secs: 0, allMissed: [], extraAll: 0, wordsAll: 0 };

      app.innerHTML =
        '<div class="memtop"><span id="mround">الجولة: ١ من ١</span><span id="mpage">ص ٠</span></div>' +
        '<div class="rbbars" id="mbars"></div>' +
        '<div class="stack"><div class="sh1"></div><div class="sh2"></div><div class="page" id="pg"><div class="ayat" id="ayat"></div>' +
          '<div class="pfoot"><div class="pft"><b id="pnm"></b><small id="pan"></small></div>' +
          '<button class="pico" id="bmk" aria-label="علامة">' + ic('flag', 18) + '</button><button class="pico" id="eye" aria-label="إظهار">' + ic('eye', 18) + '</button></div></div></div>' +
        '<div class="chips"><span class="chip" id="cbm">علامات ٠</span><span class="chip" id="cpct">٪٠</span><span class="chip" id="cstr">سلسلة ٠</span><span class="chip" id="ctim">٠:٠٠</span></div>' +
        '<div class="ctrls"><button class="cbtn" id="rew" aria-label="من الأول">«</button><button class="cbtn" id="eye2" aria-label="إخفاء">' + ic('eye', 18) + '</button><button class="cbtn" id="prev" aria-label="السابق">›</button><button class="cbtn" id="next" aria-label="التالي">‹</button>' +
          '<button class="micbig" id="rec" aria-label="ابدأ"><span id="reic">' + ic('mic', 30) + '</span></button></div>' +
        '<div class="hintbar" id="hintbar">علق؟ اضغط مرتين للحصول على تلميح!</div>';

      var ayatEl = H.$('ayat'), pg = H.$('pg');

      function flatOf(round) {
        var f = [];
        round.forEach(function (ay) {
          var u = String(ay.u).split(/\s+/).filter(Boolean), m = String(ay.m).split(/\s+/).filter(Boolean);
          var useM = u.length === m.length;
          u.forEach(function (w, i) { f.push({ t: w, k: H.Match.normalize(useM ? m[i] : w), s: ay.s, a: ay.a }); });
        });
        return f;
      }
      function render() {
        var round = rounds[R.ri];
        R.flat = flatOf(round);
        var wi = 0, h = '';
        round.forEach(function (ay) {
          var u = String(ay.u).split(/\s+/).filter(Boolean);
          h += '<span class="ay">';
          u.forEach(function (w) {
            var ww = R.flat[wi] ? R.flat[wi].t : w;
            h += '<span class="w" data-w="' + wi + '" style="--wch:' + Math.max(2, ww.length * 0.62).toFixed(1) + 'em">' + esc(ww) + '</span> ';
            wi++;
          });
          h += '<span class="mark">' + ar(ay.a) + '</span> </span>';
        });
        ayatEl.innerHTML = h;
        H.$('pnm').textContent = sname(round[0].s);
        H.$('pan').textContent = round.length > 1 ? ('الآية ' + ar(round[0].a) + ' - ' + ar(round[round.length - 1].a)) : ('الآية ' + ar(round[0].a));
        H.$('mpage').textContent = 'ص ' + ar(pageOf(ord(round[0].s, round[0].a)));
        H.$('mround').textContent = 'الجولة: ' + ar(R.ri + 1) + ' من ' + ar(rounds.length);
        bars();
        paint();
      }
      function bars() {
        var h = '';
        for (var i = 0; i < rounds.length; i++) {
          var p = 0;
          if (i < R.ri) p = 100;
          else if (i === R.ri) p = R.flat.length ? Math.round(R.wi * 100 / R.flat.length) : 0;
          h += '<div class="rbseg"><i style="width:' + p + '%"></i></div>';
        }
        H.$('mbars').innerHTML = h;
      }
      function paint() {
        var ws = ayatEl.querySelectorAll('.w');
        for (var i = 0; i < ws.length; i++) {
          var e = ws[i], cls = 'w';
          if (R.revealed || i < R.wi) cls += ' ok';
          else if (R.missed[i]) cls += ' miss';
          else if (i === R.wi) cls += R.revealed ? ' ok' : ' cur';
          ws[i].className = cls;
        }
        var p = R.flat.length ? Math.round(R.wi * 100 / R.flat.length) : 0;
        H.$('cpct').textContent = '٪' + ar(p);
        H.$('cstr').textContent = 'سلسلة ' + ar(H.streakN());
        var bm = LSJ('hifz.bm', []);
        H.$('cbm').textContent = 'علامات ' + ar(bm.length);
        bars();
      }
      function tick() {
        if (R.paused) return;
        R.secs++;
        var m = Math.floor(R.secs / 60), s = R.secs % 60;
        H.$('ctim').textContent = ar(m) + ':' + ('0' + s).slice(-2).replace(/\d/g, function (d) { return ar(d); });
      }
      memTimer = setInterval(tick, 1000);

      function wok(sp, k) {
        if (!k) return false;
        if (sp === k) return true;
        var L = Math.max(sp.length, k.length);
        if (L < 3) return false;
        return H.Match.lev(sp, k) <= (L <= 5 ? 1 : 2);
      }
      function onText(full) {
        var w = H.Match.normalize(full).split(' ').filter(Boolean);
        if (w.length < R.spoken) R.spoken = w.length;
        while (R.spoken < w.length) {
          var sp = w[R.spoken]; R.spoken++;
          if (R.wi >= R.flat.length) break;
          var found = -1;
          for (var j = 0; j < 3 && R.wi + j < R.flat.length; j++) { if (wok(sp, R.flat[R.wi + j].k)) { found = j; break; } }
          if (found === 0) { R.wi++; }
          else if (found > 0) { for (var z = 0; z < found; z++) R.missed[R.wi + z] = 1; R.wi += found + 1; Snd.bad(); }
          else { R.extra++; }
          paint();
        }
        if (R.wi >= R.flat.length && R.flat.length) roundDone();
      }
      function roundDone() {
        if (R.done) return;
        R.done = true;
        if (memLis) { try { memLis.stop('done'); } catch (e) {} memLis = null; }
        H.bump(1);
        var round = rounds[R.ri];
        R.flat.forEach(function (w, i) { if (R.missed[i]) R.allMissed.push({ t: w.t, k: w.k, s: w.s, a: w.a, wi: i }); });
        R.extraAll += R.extra; R.wordsAll += R.flat.length;
        H.logAdd(round[0].s, round[0].a, Object.keys(R.missed).length);
        window.__hifzRec = false;
        Snd.round();
        H.$('reic').innerHTML = ic('check', 30);
        H.$('rec').classList.add('done');
        var hb = H.$('hintbar');
        if (hb) hb.textContent = 'أحسنت! خلصت الجولة ' + ar(R.ri + 1) + '.';
        if (R.ri + 1 < rounds.length) setTimeout(function () { R.ri++; turn(); }, 1100);
        else setTimeout(function () {
          var hb2 = H.$('hintbar'); if (hb2) hb2.textContent = 'خلصت النطاق كله. بارك الله فيك.';
          if (window.HZ3) setTimeout(function () {
            window.HZ3.finish({ words: R.wordsAll, missed: R.allMissed, extra: R.extraAll, secs: R.secs, range: rlabel(rg), rounds: rounds.length });
          }, 900);
        }, 600);
      }
      function turn() {
        pg.classList.add('flip');
        setTimeout(function () {
          R.wi = 0; R.spoken = 0; R.missed = {}; R.extra = 0; R.done = false; R.revealed = false;
          render();
          pg.classList.remove('flip');
          H.$('reic').innerHTML = ic('mic', 30); H.$('rec').classList.remove('done');
          var hb = H.$('hintbar'); if (hb) hb.textContent = 'علق؟ اضغط مرتين للحصول على تلميح!';
        }, 260);
      }
      function go(d) {
        var n = R.ri + d;
        if (n < 0 || n >= rounds.length) return;
        R.ri = n; R.wi = 0; R.spoken = 0; R.missed = {}; R.extra = 0; R.done = false;
        pg.classList.add('flip');
        setTimeout(function () { render(); pg.classList.remove('flip'); }, 220);
      }
      function toggleRec() {
        if (R.rec) {
          R.rec = false; R.paused = true; window.__hifzRec = false;
          if (memLis) { try { memLis.stop('user'); } catch (e) {} memLis = null; }
          H.$('reic').innerHTML = ic('play', 28); H.$('rec').classList.remove('on');
          var hb = H.$('hintbar'); if (hb) hb.textContent = 'وقفت. دوس ▶ تاني لما تكون جاهز.';
          return;
        }
        if (!H.SR) { var h2 = H.$('hintbar'); if (h2) h2.textContent = 'المتصفح ده مش بيدعم المايك. افتح من Chrome أو من التطبيق.'; return; }
        R.rec = true; R.paused = false; R.done = false;
        H.$('reic').innerHTML = ic('pause', 28); H.$('rec').classList.add('on');
        var hb2 = H.$('hintbar'); if (hb2) hb2.textContent = 'بسمعك… اقرأ الجولة. لو علقت دوس مرتين على الصفحة.';
        memLis = new H.Listener({
          onText: onText,
          onDone: function () { if (R.rec) { R.rec = false; H.$('reic').innerHTML = ic('play', 28); H.$('rec').classList.remove('on'); } },
          onFatal: function (code, full, raw) {
            R.rec = false; if (H.$('reic')) H.$('reic').innerHTML = ic('play', 28);
            var h3 = H.$('hintbar'); if (h3) h3.textContent = H.micMsg(code, raw);
          }
        });
        memLis.start();
      }
      H.$('rec').onclick = toggleRec;
      H.$('rew').onclick = function () { R.wi = 0; R.spoken = 0; R.missed = {}; R.done = false; paint(); };
      H.$('next').onclick = function () { go(1); };
      H.$('prev').onclick = function () { go(-1); };
      H.$('eye').onclick = H.$('eye2').onclick = function () {
        R.revealed = !R.revealed; paint();
        var hb = H.$('hintbar'); if (hb) hb.textContent = R.revealed ? 'الآيات ظاهرة. دوس العين تاني عشان تخفيها.' : 'علق؟ اضغط مرتين للحصول على تلميح!';
      };
      H.$('bmk').onclick = function () {
        var round = rounds[R.ri], key = round[0].s + ':' + round[0].a;
        var bm = LSJ('hifz.bm', []);
        var i = bm.indexOf(key);
        if (i >= 0) bm.splice(i, 1); else bm.unshift(key);
        LSJS('hifz.bm', bm); paint();
        H.$('bmk').classList.toggle('on', i < 0);
      };
      // تلميح: ضغطتين
      var lastTap = 0;
      pg.addEventListener('click', function (e) {
        var now = Date.now();
        if (now - lastTap < 400) {
          lastTap = 0;
          // اكشف الكلمة الجاية
          var ws = ayatEl.querySelectorAll('.w');
          if (ws[R.wi]) { R.hinted[R.wi] = 1; ws[R.wi].classList.add('hint'); ws[R.wi].textContent = ws[R.wi].textContent; }
          var hb = H.$('hintbar');
          if (hb) hb.textContent = 'تلميح: الكلمة الجاية ظاهرة بالأصفر.';
        } else lastTap = now;
      });
      render();
    });
  }

  /* ===== أصوات قصيرة (مولّدة، بدون أي ملف صوتي) ===== */
  var Snd = (function () {
    var ctx = null, muted = LSG('hifz.snd') === '0';
    function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } } return ctx; }
    function tone(f, dur, type, vol) {
      if (muted || window.__hifzRec) return;
      var c = ac(); if (!c) return;
      if (c.state === 'suspended') { try { c.resume(); } catch (e) {} }
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.value = f;
      o.connect(g); g.connect(c.destination);
      var t = c.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol || 0.04, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.03);
    }
    return {
      muted: function () { return muted; },
      set: function (m) { muted = m; LSS('hifz.snd', m ? '1' : '0'); },
      tap: function () { tone(680, 0.055, 'triangle', 0.03); },
      nav: function () { tone(440, 0.07, 'sine', 0.025); setTimeout(function () { tone(620, 0.06, 'sine', 0.02); }, 55); },
      ok: function () { tone(880, 0.08, 'sine', 0.03); },
      bad: function () { tone(196, 0.15, 'triangle', 0.025); },
      round: function () { tone(523, 0.1, 'sine', 0.035); setTimeout(function () { tone(659, 0.1, 'sine', 0.035); }, 110); setTimeout(function () { tone(784, 0.16, 'sine', 0.035); }, 220); }
    };
  })();
  window.HZSND = Snd;
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('button, .row, .svd, .sugcard, .wtab, .set') : null;
    if (t) Snd.tap();
  }, true);
  window.addEventListener('hashchange', function () { Snd.nav(); });

  applyPrefs();
  setTimeout(function () {
    var ev = document.createEvent('Event'); ev.initEvent('hashchange', true, true); window.dispatchEvent(ev);
  }, 0);

  window.HZPAGE = pageOf; window.HZORD = ord; window.HZIC = ic;
  var _idx = idx; idx = function () { return _idx().then(function (v) { window.__HIDX = v; return v; }); };

  window.HZVIEW = function (h) {
    var ok = ['test', 'wheel', 'mem', 'settings', 'read', 'report', 'mistakes', 'sim', 'stats', 'madh'];
    if (ok.indexOf(h[0]) < 0) return false;
    if (h[0] === 'madh') {
      idx().then(function () {
        if (!window.HZ4) { H.app().innerHTML = '<p class="status bad">الملف hifz4.js مش محمّل.</p>'; return; }
        if (h[1] === undefined || h[1] === '') window.HZ4.list(); else window.HZ4.one(h[1]);
      });
      return true;
    }
    if (h[0] === 'report' || h[0] === 'mistakes' || h[0] === 'sim' || h[0] === 'stats') {
      idx().then(function () {
        if (!window.HZ3) { H.app().innerHTML = '<p class="status bad">الملف hifz3.js مش محمّل.</p>'; return; }
        if (h[0] === 'report') window.HZ3.report();
        else if (h[0] === 'mistakes') window.HZ3.mistakes();
        else if (h[0] === 'sim') window.HZ3.sim(h[1]);
        else window.HZ3.stats();
      });
      return true;
    }
    idx().then(function () {
      if (h[0] === 'read') viewRead(+h[1] || 0);
      else if (h[0] === 'settings') viewSettings();
      else if (h[0] === 'test') viewHomeT();
      else if (h[0] === 'wheel') viewWheel(h[1]);
      else viewMem(h[1]);
    });
    return true;
  };
})();
