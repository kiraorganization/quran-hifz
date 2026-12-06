(function () {
  'use strict';
  var app = document.getElementById('app'), titleEl = document.getElementById('title'), backBtn = document.getElementById('back');
  var KEY = 'hifz.v1';
  var state = load();
  function load() { try { return Object.assign({ mem: {}, passed: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { mem: {}, passed: {} }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }
  function cnt(map, n, total) { var c = 0; for (var i = 1; i <= total; i++) if (map[n + ':' + i]) c++; return c; }
  function pad3(x) { return ('00' + x).slice(-3); }
  function mb(bytes) { if (bytes < 1048576) return ar(Math.max(1, Math.round(bytes / 1024))) + ' كيلوبايت'; var m = bytes / 1048576; return ar(m < 10 ? m.toFixed(1) : Math.round(m)) + ' ميجا'; }
  var $ = function (id) { return document.getElementById(id); };

  var IDX = [[1,"سُورَةُ ٱلْفَاتِحَةِ","Al-Faatiha",7,"Meccan"],[2,"سُورَةُ البَقَرَةِ","Al-Baqara",286,"Medinan"],[3,"سُورَةُ آلِ عِمۡرَانَ","Aal-i-Imraan",200,"Medinan"],[4,"سُورَةُ النِّسَاءِ","An-Nisaa",176,"Medinan"],[5,"سُورَةُ المَائـِدَةِ","Al-Maaida",120,"Medinan"],[6,"سُورَةُ الأَنۡعَامِ","Al-An'aam",165,"Meccan"],[7,"سُورَةُ الأَعۡرَافِ","Al-A'raaf",206,"Meccan"],[8,"سُورَةُ الأَنفَالِ","Al-Anfaal",75,"Medinan"],[9,"سُورَةُ التَّوۡبَةِ","At-Tawba",129,"Medinan"],[10,"سُورَةُ يُونُسَ","Yunus",109,"Meccan"],[11,"سُورَةُ هُودٍ","Hud",123,"Meccan"],[12,"سُورَةُ يُوسُفَ","Yusuf",111,"Meccan"],[13,"سُورَةُ الرَّعۡدِ","Ar-Ra'd",43,"Medinan"],[14,"سُورَةُ إِبۡرَاهِيمَ","Ibrahim",52,"Meccan"],[15,"سُورَةُ الحِجۡرِ","Al-Hijr",99,"Meccan"],[16,"سُورَةُ النَّحۡلِ","An-Nahl",128,"Meccan"],[17,"سُورَةُ الإِسۡرَاءِ","Al-Israa",111,"Meccan"],[18,"سُورَةُ الكَهۡفِ","Al-Kahf",110,"Meccan"],[19,"سُورَةُ مَرۡيَمَ","Maryam",98,"Meccan"],[20,"سُورَةُ طه","Taa-Haa",135,"Meccan"],[21,"سُورَةُ الأَنبِيَاءِ","Al-Anbiyaa",112,"Meccan"],[22,"سُورَةُ الحَجِّ","Al-Hajj",78,"Medinan"],[23,"سُورَةُ المُؤۡمِنُونَ","Al-Muminoon",118,"Meccan"],[24,"سُورَةُ النُّورِ","An-Noor",64,"Medinan"],[25,"سُورَةُ الفُرۡقَانِ","Al-Furqaan",77,"Meccan"],[26,"سُورَةُ الشُّعَرَاءِ","Ash-Shu'araa",227,"Meccan"],[27,"سُورَةُ النَّمۡلِ","An-Naml",93,"Meccan"],[28,"سُورَةُ القَصَصِ","Al-Qasas",88,"Meccan"],[29,"سُورَةُ العَنكَبُوتِ","Al-Ankaboot",69,"Meccan"],[30,"سُورَةُ الرُّومِ","Ar-Room",60,"Meccan"],[31,"سُورَةُ لُقۡمَانَ","Luqman",34,"Meccan"],[32,"سُورَةُ السَّجۡدَةِ","As-Sajda",30,"Meccan"],[33,"سُورَةُ الأَحۡزَابِ","Al-Ahzaab",73,"Medinan"],[34,"سُورَةُ سَبَإٍ","Saba",54,"Meccan"],[35,"سُورَةُ فَاطِرٍ","Faatir",45,"Meccan"],[36,"سُورَةُ يسٓ","Yaseen",83,"Meccan"],[37,"سُورَةُ الصَّافَّاتِ","As-Saaffaat",182,"Meccan"],[38,"سُورَةُ صٓ","Saad",88,"Meccan"],[39,"سُورَةُ الزُّمَرِ","Az-Zumar",75,"Meccan"],[40,"سُورَةُ غَافِرٍ","Ghafir",85,"Meccan"],[41,"سُورَةُ فُصِّلَتۡ","Fussilat",54,"Meccan"],[42,"سُورَةُ الشُّورَىٰ","Ash-Shura",53,"Meccan"],[43,"سُورَةُ الزُّخۡرُفِ","Az-Zukhruf",89,"Meccan"],[44,"سُورَةُ الدُّخَانِ","Ad-Dukhaan",59,"Meccan"],[45,"سُورَةُ الجَاثِيَةِ","Al-Jaathiya",37,"Meccan"],[46,"سُورَةُ الأَحۡقَافِ","Al-Ahqaf",35,"Meccan"],[47,"سُورَةُ مُحَمَّدٍ","Muhammad",38,"Medinan"],[48,"سُورَةُ الفَتۡحِ","Al-Fath",29,"Medinan"],[49,"سُورَةُ الحُجُرَاتِ","Al-Hujuraat",18,"Medinan"],[50,"سُورَةُ قٓ","Qaaf",45,"Meccan"],[51,"سُورَةُ الذَّارِيَاتِ","Adh-Dhaariyat",60,"Meccan"],[52,"سُورَةُ الطُّورِ","At-Tur",49,"Meccan"],[53,"سُورَةُ النَّجۡمِ","An-Najm",62,"Meccan"],[54,"سُورَةُ القَمَرِ","Al-Qamar",55,"Meccan"],[55,"سُورَةُ الرَّحۡمَٰن","Ar-Rahmaan",78,"Medinan"],[56,"سُورَةُ الوَاقِعَةِ","Al-Waaqia",96,"Meccan"],[57,"سُورَةُ الحَدِيدِ","Al-Hadid",29,"Medinan"],[58,"سُورَةُ المُجَادلَةِ","Al-Mujaadila",22,"Medinan"],[59,"سُورَةُ الحَشۡرِ","Al-Hashr",24,"Medinan"],[60,"سُورَةُ المُمۡتَحنَةِ","Al-Mumtahana",13,"Medinan"],[61,"سُورَةُ الصَّفِّ","As-Saff",14,"Medinan"],[62,"سُورَةُ الجُمُعَةِ","Al-Jumu'a",11,"Medinan"],[63,"سُورَةُ المُنَافِقُونَ","Al-Munaafiqoon",11,"Medinan"],[64,"سُورَةُ التَّغَابُنِ","At-Taghaabun",18,"Medinan"],[65,"سُورَةُ الطَّلَاقِ","At-Talaaq",12,"Medinan"],[66,"سُورَةُ التَّحۡرِيمِ","At-Tahrim",12,"Medinan"],[67,"سُورَةُ المُلۡكِ","Al-Mulk",30,"Meccan"],[68,"سُورَةُ القَلَمِ","Al-Qalam",52,"Meccan"],[69,"سُورَةُ الحَاقَّةِ","Al-Haaqqa",52,"Meccan"],[70,"سُورَةُ المَعَارِجِ","Al-Ma'aarij",44,"Meccan"],[71,"سُورَةُ نُوحٍ","Nooh",28,"Meccan"],[72,"سُورَةُ الجِنِّ","Al-Jinn",28,"Meccan"],[73,"سُورَةُ المُزَّمِّلِ","Al-Muzzammil",20,"Meccan"],[74,"سُورَةُ المُدَّثِّرِ","Al-Muddaththir",56,"Meccan"],[75,"سُورَةُ القِيَامَةِ","Al-Qiyaama",40,"Meccan"],[76,"سُورَةُ الإِنسَانِ","Al-Insaan",31,"Medinan"],[77,"سُورَةُ المُرۡسَلَاتِ","Al-Mursalaat",50,"Meccan"],[78,"سُورَةُ النَّبَإِ","An-Naba",40,"Meccan"],[79,"سُورَةُ النَّازِعَاتِ","An-Naazi'aat",46,"Meccan"],[80,"سُورَةُ عَبَسَ","Abasa",42,"Meccan"],[81,"سُورَةُ التَّكۡوِيرِ","At-Takwir",29,"Meccan"],[82,"سُورَةُ الانفِطَارِ","Al-Infitaar",19,"Meccan"],[83,"سُورَةُ المُطَفِّفِينَ","Al-Mutaffifin",36,"Meccan"],[84,"سُورَةُ الانشِقَاقِ","Al-Inshiqaaq",25,"Meccan"],[85,"سُورَةُ البُرُوجِ","Al-Burooj",22,"Meccan"],[86,"سُورَةُ الطَّارِقِ","At-Taariq",17,"Meccan"],[87,"سُورَةُ الأَعۡلَىٰ","Al-A'laa",19,"Meccan"],[88,"سُورَةُ الغَاشِيَةِ","Al-Ghaashiya",26,"Meccan"],[89,"سُورَةُ الفَجۡرِ","Al-Fajr",30,"Meccan"],[90,"سُورَةُ البَلَدِ","Al-Balad",20,"Meccan"],[91,"سُورَةُ الشَّمۡسِ","Ash-Shams",15,"Meccan"],[92,"سُورَةُ اللَّيۡلِ","Al-Lail",21,"Meccan"],[93,"سُورَةُ الضُّحَىٰ","Ad-Dhuhaa",11,"Meccan"],[94,"سُورَةُ الشَّرۡحِ","Ash-Sharh",8,"Meccan"],[95,"سُورَةُ التِّينِ","At-Tin",8,"Meccan"],[96,"سُورَةُ العَلَقِ","Al-Alaq",19,"Meccan"],[97,"سُورَةُ القَدۡرِ","Al-Qadr",5,"Meccan"],[98,"سُورَةُ البَيِّنَةِ","Al-Bayyina",8,"Medinan"],[99,"سُورَةُ الزَّلۡزَلَةِ","Az-Zalzala",8,"Medinan"],[100,"سُورَةُ العَادِيَاتِ","Al-Aadiyaat",11,"Meccan"],[101,"سُورَةُ القَارِعَةِ","Al-Qaari'a",11,"Meccan"],[102,"سُورَةُ التَّكَاثُرِ","At-Takaathur",8,"Meccan"],[103,"سُورَةُ العَصۡرِ","Al-Asr",3,"Meccan"],[104,"سُورَةُ الهُمَزَةِ","Al-Humaza",9,"Meccan"],[105,"سُورَةُ الفِيلِ","Al-Fil",5,"Meccan"],[106,"سُورَةُ قُرَيۡشٍ","Quraish",4,"Meccan"],[107,"سُورَةُ المَاعُونِ","Al-Maa'un",7,"Meccan"],[108,"سُورَةُ الكَوۡثَرِ","Al-Kawthar",3,"Meccan"],[109,"سُورَةُ الكَافِرُونَ","Al-Kaafiroon",6,"Meccan"],[110,"سُورَةُ النَّصۡرِ","An-Nasr",3,"Medinan"],[111,"سُورَةُ المَسَدِ","Al-Masad",5,"Meccan"],[112,"سُورَةُ الإِخۡلَاصِ","Al-Ikhlaas",4,"Meccan"],[113,"سُورَةُ الفَلَقِ","Al-Falaq",5,"Meccan"],[114,"سُورَةُ النَّاسِ","An-Naas",6,"Meccan"]];
  var WHERE = [0, 1, 2, 3, 4, 5, 6, 6, 7, 7, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10, 11, 11, 11, 11, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 14, 14, 14, 14, 14, 15, 15, 15, 15, 15, 15, 15, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 17, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18];

  var SZ = [198763, 31527103, 17650648, 18636614, 13716435, 14795122, 16178524, 5834543, 12173601, 8238210, 8671184, 8188675, 4125249, 4083245, 3198731, 8716907, 8020871, 8343892, 5142891, 6913777, 6125686, 6618998, 5657593, 6577254, 4111832, 6173026, 5688129, 6327567, 4430612, 3747401, 2402365, 1712452, 6038695, 3996249, 3511860, 3411704, 4610964, 3723676, 5618178, 5511990, 3900622, 4080275, 4067252, 1897888, 2306410, 2922143, 2663896, 2723854, 1673322, 1791047, 1817047, 1586557, 1666373, 1777428, 2084869, 2142371, 2678267, 1243140, 2189065, 1745185, 1076675, 797572, 909008, 1205212, 1380300, 1242759, 1558865, 1572094, 1509189, 1294640, 1248334, 1425920, 1139456, 1503154, 961732, 1501911, 1186853, 1075909, 1165407, 924772, 367093, 506968, 1056138, 350538, 646927, 427513, 479516, 585373, 847185, 508107, 404904, 523941, 289785, 196222, 225705, 472629, 175247, 522696, 253925, 271158, 263134, 223615, 115937, 247173, 166743, 143316, 194918, 276474, 168649, 138510, 137088, 95238, 136033, 177220];
  var SZ_ALL = SZ.reduce(function (a, b) { return a + b; }, 0);
  var chunks = {};
  function getIndex() { return Promise.resolve(IDX); }
  function getSurah(n) {
    var k = WHERE[n - 1];
    var p = chunks[k] || (chunks[k] = fetch('c' + k + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { delete chunks[k]; throw e; }));
    return p.then(function (c) { return c[n]; });
  }

  /* ===== التعرف على الصوت: الأندرويد عن طريق الجسر، والويب عن طريق webkitSpeechRecognition ===== */
  var NATIVE = !!window.AndroidSpeech;
  function mkRes(t, fin) { var r = [{ transcript: t }]; r.isFinal = fin; return r; }
  function NativeSR() { this.lang = 'ar-SA'; }
  NativeSR.prototype.start = function () { window.__nsr = this; this._f = []; this._p = ''; window.AndroidSpeech.start(this.lang); };
  NativeSR.prototype.stop = function () { window.AndroidSpeech.stop(); };
  NativeSR.prototype.abort = function () { if (window.__nsr === this) window.__nsr = null; try { window.AndroidSpeech.cancel(); } catch (e) {} };
  function nsrEmit(s) { if (!s || !s.onresult) return; var res = s._f.slice(); if (s._p) res.push(mkRes(s._p, false)); s.onresult({ results: res }); }
  var offlineInfo = null, offlineCb = null;
  window.__nativeSR = {
    partial: function (t) { var s = window.__nsr; if (!s) return; s._p = t; nsrEmit(s); },
    result: function (alts) { var s = window.__nsr; if (!s) return; s._p = ''; s._f.push(mkRes(alts[0], true)); nsrEmit(s); },
    error: function (code, raw) { var s = window.__nsr; if (!s) return; if (s.onerror) s.onerror({ error: code, raw: raw }); },
    mode: function (m) { var s = window.__nsr; if (s) s.intentMode = (m === 'intent'); micLog('الوضع: ' + (m === 'intent' ? 'إدخال النظام الصوتي (جملة واحدة)' : m)); },
    diag: function (t) { micLog(t); },
    end: function () { var s = window.__nsr; if (!s) return; if (s.onend) s.onend(); },
    offline: function (info) { offlineInfo = info; if (offlineCb) offlineCb(info); }
  };
  var SR = NATIVE ? NativeSR : (window.SpeechRecognition || window.webkitSpeechRecognition);

  var micLogLines = [];
  function micLog(t) { micLogLines.push(t); if (micLogLines.length > 6) micLogLines.shift(); var e = document.getElementById('micstat'); if (e) e.textContent = micLogLines.join(' › '); }
  var examBlur = true; // يفضل طول الجلسة
  var examOverride = null;
  function weakLoad() { try { return JSON.parse(localStorage.getItem('hifz.weak') || '{}') || {}; } catch (e) { return {}; } }
  function weakSave(w) { try { localStorage.setItem('hifz.weak', JSON.stringify(w)); } catch (e) {} }
  function wlist(a) {
    var u = a[1].split(' '), sm = a[2].split(' '), src = u.length === sm.length ? u : sm, k = 0;
    return src.map(function (w) { var nz = Match.normalize(w).length > 0; return { t: w, k: nz ? k++ : -1 }; });
  }
  function movedFlags(g) { var o = [], m = false; for (var i = g.length - 1; i >= 0; i--) { o[i] = m; if (g[i].status === 'ok' || g[i].status === 'wrong') m = true; } return o; }

  /* ===== أهداف وسلسلة أيام ===== */
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function daysLoad() { try { return JSON.parse(localStorage.getItem('hifz.days') || '{}') || {}; } catch (e) { return {}; } }
  function bump(k) { var d = daysLoad(), key = dayKey(); d[key] = (d[key] || 0) + (k || 1); try { localStorage.setItem('hifz.days', JSON.stringify(d)); } catch (e) {} }
  function goalN() { var v = parseInt(LSG('hifz.goal') || '5', 10); return v > 0 ? v : 5; }
  function streakN() {
    var d = daysLoad(), t = new Date(), s2 = 0;
    if (!(d[dayKey(t)] > 0)) t.setDate(t.getDate() - 1);
    for (var i = 0; i < 400; i++) { if (d[dayKey(t)] > 0) { s2++; t.setDate(t.getDate() - 1); } else break; }
    return s2;
  }
  function whenT(t) {
    var d = new Date(t), n = new Date(), a = dayKey(d), b = dayKey(n), y = new Date(n.getTime() - 864e5);
    var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    if (a === b) return 'اليوم ' + ar(hm);
    if (a === dayKey(y)) return 'أمس ' + ar(hm);
    return ar(d.getDate()) + '/' + ar(d.getMonth() + 1);
  }
  function logLoad() { try { return JSON.parse(localStorage.getItem('hifz.log') || '[]') || []; } catch (e) { return []; } }
  function logAdd(n, a, w) { var L = logLoad(); L.unshift({ t: Date.now(), n: n, a: a, w: w }); if (L.length > 200) L.length = 200; try { localStorage.setItem('hifz.log', JSON.stringify(L)); } catch (e) {} }

  /* ===== بحث بالصوت: اقرأ أي جزء من آية والموقع يلاقيها ===== */
  var ALLAY = null;
  function allAyahs() {
    if (ALLAY) return Promise.resolve(ALLAY);
    var ps = []; for (var k = 0; k <= 18; k++) ps.push(fetch('c' + k + '.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }));
    return Promise.all(ps).then(function (cs) {
      var out = [];
      cs.forEach(function (c) { Object.keys(c).forEach(function (key) { var s2 = c[key]; (s2.ayahs || []).forEach(function (a) { out.push([+key, a[0], a[2] || a[1], s2.name || ('سورة ' + key)]); }); }); });
      ALLAY = out; return out;
    });
  }
  function wordMatch(a, b) { if (a === b) return true; var L = Math.max(a.length, b.length); if (L < 4) return false; return Match.lev(a, b) <= (L <= 6 ? 1 : 2); }
  function findAyahs(q) {
    var qw = Match.normalize(q).split(' ').filter(Boolean);
    if (!qw.length) return Promise.resolve([]);
    return allAyahs().then(function (all) {
      var res = [];
      all.forEach(function (a) {
        var aw = Match.normalize(a[2]).split(' ').filter(Boolean), used = [], hit = 0;
        for (var i = 0; i < qw.length; i++) for (var j = 0; j < aw.length; j++) { if (!used[j] && wordMatch(qw[i], aw[j])) { used[j] = 1; hit++; break; } }
        if (hit) res.push({ n: a[0], a: a[1], t: a[2], nm: a[3], hit: hit, sc: hit / qw.length + 0.25 * hit / Math.max(1, aw.length) });
      });
      res.sort(function (x, y) { return y.sc - x.sc || x.n - y.n; });
      return res.slice(0, 12);
    });
  }
  function viewFind() {
    head('دوّر على آية', true);
    app.innerHTML = '<div class="card"><p class="note">اقرأ أي حتة من آية والموقع هيعرف هي فين. أو اكتبها.</p>' +
      '<textarea id="fq" rows="2" placeholder="مثال: إنا أعطيناك الكوثر" autocomplete="off"></textarea>' +
      '<div class="btns"><button class="b" id="fmic">🎤 اقرأ بالمايك</button><button class="b pri" id="fgo">دوّر</button></div><p class="status info" id="fst"></p></div><div id="fres"></div>';
    var q = $('fq'), st = $('fst'), fres = $('fres'), lis = null;
    function run() {
      var t = q.value.trim();
      if (!t) { st.className = 'status bad'; st.textContent = 'اكتب حاجة أو اقرأ بالمايك الأول.'; return; }
      st.className = 'status info'; st.textContent = 'بدوّر…';
      findAyahs(t).then(function (r) {
        if (!r.length) { st.className = 'status bad'; st.textContent = 'مفيش آية قريبة من الكلام ده. جرّب تقرا أوضح أو اكتب جزء تاني.'; fres.innerHTML = ''; return; }
        st.className = 'status ok'; st.textContent = 'لقيت ' + ar(r.length) + ' آية، أقربها:';
        fres.innerHTML = r.map(function (x) {
          return '<button class="row" data-n="' + x.n + '"><span class="num">' + ar(x.n) + ':' + ar(x.a) + '</span><span class="nm">' + esc(String(x.nm).replace('سُورَةُ ', '')) + '<div class="ayah sm">' + esc(x.t) + '</div></span></button>';
        }).join('');
        Array.prototype.forEach.call(fres.querySelectorAll('.row'), function (b) { b.onclick = function () { location.hash = '#/surah/' + b.getAttribute('data-n'); }; });
      });
    }
    $('fgo').onclick = run;
    q.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); run(); } };
    $('fmic').onclick = function () {
      if (lis) { lis.stop('user'); return; }
      if (!SR) { st.className = 'status bad'; st.textContent = 'المتصفح ده مش بيدعم المايك. اكتب الآية بدل ما تقراها.'; return; }
      st.className = 'status info'; st.textContent = 'بسمعك… اقرأ أي جزء من الآية، وبطّل لما تخلص.';
      $('fmic').textContent = '⏹ وقّف';
      lis = new Listener({
        onText: function (full) { q.value = full; },
        onDone: function (full) { lis = null; var b = $('fmic'); if (b) b.textContent = '🎤 اقرأ بالمايك'; q.value = full; run(); },
        onFatal: function (code, full, raw) { lis = null; var b = $('fmic'); if (b) b.textContent = '🎤 اقرأ بالمايك'; st.className = 'status bad'; st.textContent = micMsg(code, raw); }
      });
      lis.start();
    };
  }
  var micBusy = false;      // المايك شغال
  var audioBusy = false;    // تلاوة شغالة

  function Listener(o) {
    var base = '', sess = '', active = false, cur = null, last = '', lastChange = 0, started = 0, tmr = null, quick = 0, doneCb = null, doneT = null, finished = false;
    function full() { return (base + ' ' + sess).trim(); }
    function emit() { var f = full(); if (f !== last) { last = f; lastChange = Date.now(); quick = 0; } o.onText(f); }
    function session() {
      if (!active) return;
      var r = new SR(), t0 = Date.now(); cur = r; sess = '';
      r.lang = 'ar-SA'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
      r.onresult = function (e) { var t = ''; for (var k = 0; k < e.results.length; k++) t += ' ' + e.results[k][0].transcript; sess = t.trim(); emit(); };
      r.onerror = function (e) {
        var c = e.error; micLog('خطأ: ' + c + (e.raw ? ' (' + e.raw + ')' : ''));
        if (c === 'aborted' || c === 'no-speech') return;
        if (c === 'busy') { quick++; return; }
        fatal(c, e.raw);
      };
      r.onend = function () {
        if (cur !== r) return;
        base = full(); sess = ''; cur = null;
        if (r.intentMode) { active = false; clearInterval(tmr); doneCb = function (t) { o.onDone(t, 'intent'); }; settle(); return; }
        if (Date.now() - t0 < 700) quick++;
        if (active) { if (quick > 10) { fatal('busy'); return; } setTimeout(session, 250); }
        else settle();
      };
      try { r.start(); } catch (e) { fatal('start'); }
    }
    function settle() { if (finished) return; finished = true; clearTimeout(doneT); clearInterval(tmr); if (doneCb) doneCb(full()); }
    function fatal(code, raw) { if (!active && finished) return; active = false; var c = cur; cur = null; try { c && c.abort(); } catch (e) {} clearInterval(tmr); finished = true; clearTimeout(doneT); o.onFatal(code, full(), raw); }
    this.start = function () {
      active = true; finished = false; base = ''; sess = ''; last = ''; quick = 0; started = lastChange = Date.now();
      session();
      var self = this;
      tmr = setInterval(function () {
        if (!active) return; var now = Date.now();
        if (last && now - lastChange > 10000) self.stop('silence');
        else if (!last && now - started > 25000) self.stop('nospeech');
      }, 1000);
    };
    this.stop = function (why) {
      if (!active) return; active = false; clearInterval(tmr); doneCb = function (t) { o.onDone(t, why || 'user'); };
      if (cur) { try { cur.stop(); } catch (e) {} doneT = setTimeout(function () { if (cur) { base = full(); sess = ''; try { cur.abort(); } catch (e) {} cur = null; } settle(); }, 2500); }
      else settle();
    };
    this.abort = function () { active = false; finished = true; clearInterval(tmr); clearTimeout(doneT); if (cur) { var c = cur; cur = null; try { c.abort(); } catch (e) {} } };
  }

  /* ===== التلاوة: الشيخ محمود علي البنا (everyayah.com) ===== */
  var AUDIO_BASE = 'https://everyayah.com/data/mahmoud_ali_al_banna_32kbps/';
  var NAUDIO = !!window.AndroidAudio;
  var dlCancel = false, dlRunning = false;
  var WEBC = 'hifz-audio-v1';
  function aid(n, a) { return pad3(n) + pad3(a); }
  var AU = {
    count: function (n, total) {
      if (NAUDIO) return Promise.resolve(window.AndroidAudio.count(n));
      if (!window.caches) return Promise.resolve(0);
      return caches.open(WEBC).then(function (c) {
        var ps = []; for (var a = 1; a <= total; a++) ps.push(c.match(AUDIO_BASE + aid(n, a) + '.mp3').then(function (r) { return r ? 1 : 0; }));
        return Promise.all(ps).then(function (x) { return x.reduce(function (s, v) { return s + v; }, 0); });
      }).catch(function () { return 0; });
    },
    url: function (n, a) {
      if (NAUDIO) return Promise.resolve(window.AndroidAudio.has(n, a) ? '/audio/' + aid(n, a) + '.mp3' : AUDIO_BASE + aid(n, a) + '.mp3');
      var u = AUDIO_BASE + aid(n, a) + '.mp3';
      if (!window.caches) return Promise.resolve(u);
      return caches.open(WEBC).then(function (c) { return c.match(u); }).then(function (r) { return r ? r.blob().then(function (b) { return URL.createObjectURL(b); }) : u; }).catch(function () { return u; });
    },
    // تنزيل سورة. cb(done,total) للتقدم. بترجع وعد بـ {done,total,failed}
    download: function (n, total, cb) {
      if (NAUDIO) return new Promise(function (res) {
        window.__nativeAudio.wait = { n: n, cb: cb, res: res }; window.AndroidAudio.download(n);
      });
      if (!window.caches) return Promise.reject(new Error('nocache'));
      return caches.open(WEBC).then(function (c) {
        var a = 0, done = 0, failed = 0;
        function worker() {
          if (dlCancel) return Promise.resolve();
          var i = ++a; if (i > total) return Promise.resolve();
          var u = AUDIO_BASE + aid(n, i) + '.mp3';
          return c.match(u).then(function (hit) {
            if (hit) return;
            return fetch(u).then(function (r) { if (!r.ok) throw 0; return c.put(u, r); });
          }).then(function () { done++; }, function () { failed++; }).then(function () { cb && cb(done + failed, total); return worker(); });
        }
        return Promise.all([worker(), worker(), worker()]).then(function () { return { done: done, total: total, failed: failed }; });
      });
    },
    remove: function (n, total) {
      if (NAUDIO) { window.AndroidAudio.remove(n); return Promise.resolve(); }
      return caches.open(WEBC).then(function (c) { var ps = []; for (var a = 1; a <= total; a++) ps.push(c.delete(AUDIO_BASE + aid(n, a) + '.mp3')); return Promise.all(ps); });
    },
    cancel: function () { dlCancel = true; if (NAUDIO) window.AndroidAudio.cancel(); }
  };
  window.__nativeAudio = {
    progress: function (n, done, total) { var w = this.wait; if (w && w.n === n && w.cb) w.cb(done, total); },
    finished: function (n, done, total, failed) { var w = this.wait; if (w && w.n === n) { this.wait = null; w.res({ done: done, total: total, failed: failed, cancelled: dlCancel }); } }
  };

  var player = new Audio(); player.preload = 'auto';
  var plist = null, pidx = 0, pcb = null;
  function stopAudio(reason) {
    var cb = pcb; plist = null; pcb = null; audioBusy = false;
    try { player.pause(); } catch (e) {} player.removeAttribute('src');
    if (cb && cb.end) cb.end(reason || 'stop');
  }
  function playItems(items, cb) {
    if (micBusy) { cb.end && cb.end('mic'); return false; }
    stopAudio('replace');
    plist = items; pidx = 0; pcb = cb; audioBusy = true; playAt(0); return true;
  }
  function playAt(i) {
    if (!plist) return;
    if (i >= plist.length) { stopAudio('done'); return; }
    pidx = i; var it = plist[i], cb = pcb;
    cb.start && cb.start(i, it);
    AU.url(it[0], it[1]).then(function (u) {
      if (!plist || pidx !== i) return;
      player.onended = function () { playAt(i + 1); };
      player.onerror = function () { var c = pcb; plist = null; pcb = null; audioBusy = false; c && c.end && c.end(navigator.onLine === false ? 'offline' : 'error'); };
      player.src = u; var pr = player.play(); if (pr && pr.catch) pr.catch(function () { player.onerror(); });
    });
  }


  /* ===== الترتيب والشات (خادم مجاني) ===== */
  var API = 'https://hifz-api.smartalarm-kira.workers.dev';
  var LSG = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSS = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  function myUid() { var u = LSG('hifz.uid'); if (!u || !/^[a-f0-9]{24,64}$/.test(u)) { var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a); u = Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); LSS('hifz.uid', u); } return u; }
  function myNick() { return LSG('hifz.nick') || ''; }
  function api(path, opt) {
    opt = opt || {}; var ctl = window.AbortController ? new AbortController() : null; var to = setTimeout(function () { ctl && ctl.abort(); }, 9000);
    var h = { 'content-type': 'application/json' }; if (opt.admin) h['x-admin-key'] = opt.admin;
    return fetch(API + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, signal: ctl ? ctl.signal : undefined }).then(function (r) { clearTimeout(to); return r.json().then(function (j) { j.__s = r.status; return j; }); }, function (e) { clearTimeout(to); return { error: 'net', __s: 0 }; });
  }
  var NERR = { net: 'مفيش اتصال بالخادم دلوقتي. باقي التطبيق شغال عادي.', slow_down: 'براحة شوية، استنى ثواني.', nick_taken: 'الاسم ده واخده حد. اختار اسم تاني.', bad_nick: 'الاسم لازم يكون من ٢ لـ ٢٠ حرف (عربي أو إنجليزي أو أرقام).', not_registered: 'سجّل اسمك الأول.', empty: 'اكتب رسالة.', server: 'الخادم مشغول، جرّب كمان شوية.' };
  function nerr(j) { return NERR[j && j.error] || 'حصل خطأ، جرّب تاني.'; }
  function register(nick) { return api('/register', { method: 'POST', body: { uid: myUid(), nick: nick } }).then(function (j) { if (j.ok) LSS('hifz.nick', j.nick); return j; }); }
  function nickForm(onOk) {
    var d = el('<div class="card"><b>اختار اسم للترتيب والشات</b><p class="note">من غير تليفون ولا إيميل. الاسم بس.</p><input id="nk" maxlength="20" placeholder="الاسم (٢ لـ ٢٠ حرف)" autocomplete="off"><div class="btns"><button class="b pri" id="nkb">تسجيل</button></div><p class="status info" id="nks"></p></div>');
    app.appendChild(d);
    d.querySelector('#nkb').onclick = function () { var v = d.querySelector('#nk').value.trim(), m = d.querySelector('#nks'); m.className = 'status info'; m.textContent = 'ثانية…'; register(v).then(function (j) { if (j.ok) { d.remove(); onOk(); } else { m.className = 'status bad'; m.textContent = nerr(j); } }); };
  }
  function submitScore(n, nums, cb) {
    if (!myNick() || !nums.length) return cb && cb(null);
    api('/score', { method: 'POST', body: { uid: myUid(), surah: n, ayahs: nums } }).then(function (j) { cb && cb(j); });
  }
  function viewRank() {
    head('الترتيب العام', true);
    app.innerHTML = '<p class="status info" id="rk">بحمّل الترتيب…</p><div id="rkb"></div>';
    function draw() {
      api('/top?uid=' + myUid()).then(function (j) {
        var m = $('rk'); if (!m) return;
        if (!j.top) { m.className = 'status bad'; m.textContent = nerr(j); return; }
        m.className = 'note'; m.textContent = 'النقاط = عدد الآيات المختلفة اللي عدّت الامتحان. أعلى ١٠٠.';
        var me = j.me, h = '';
        if (me) h += '<div class="card score"><div>ترتيبك</div><div class="big">' + (me.rank ? ar(me.rank) : '—') + '</div><div>' + esc(me.nick) + ' • ' + ar(me.points) + ' نقطة</div></div>';
        h += '<div class="list">' + j.top.map(function (r) { return '<div class="row' + (me && r.nick === me.nick ? ' mine' : '') + '"><span class="num">' + ar(r.rank) + '</span><span class="nm">' + esc(r.nick) + '<small>' + ar(r.exams) + ' امتحان</small></span><b>' + ar(r.points) + '</b></div>'; }).join('') + '</div>';
        if (!j.top.length) h += '<p class="note">لسه مفيش حد. اعدّي امتحان وكون أول واحد.</p>';
        $('rkb').innerHTML = h;
        if (!myNick() || !me) { nickForm(draw); }
      });
    }
    draw();
  }
  var chatTimer = null;
  function stopChat() { if (chatTimer) { clearInterval(chatTimer); chatTimer = null; } }
  function viewChat() {
    head('الشات العام', true);
    var admin = LSG('hifz.admin') || '', last = 0, taps = 0, tt = 0;
    app.innerHTML = '<p class="status info" id="cs">بحمّل الرسائل…</p><div class="chat" id="cl"></div><div id="cf"></div>';
    titleEl.onclick = function () { var t = Date.now(); taps = t - tt < 800 ? taps + 1 : 1; tt = t; if (taps >= 5) { taps = 0; var k = prompt('مفتاح الأدمن'); if (k) api('/admin/check', { admin: k }).then(function (j) { if (j.admin) { admin = k; LSS('hifz.admin', k); $('cs').className = 'status ok'; $('cs').textContent = 'وضع الأدمن شغّال: تقدر تمسح أي رسالة.'; $('cl').innerHTML = ''; last = 0; pull(); } else alert('المفتاح غلط'); }); } };
    function line(m) { return '<div class="msg" data-id="' + m.id + '"><b>' + esc(m.nick) + '</b> <small>' + new Date(m.ts).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + '</small>' + (admin ? ' <button class="del" data-del="' + m.id + '">مسح</button>' : '') + '<div>' + esc(m.body) + '</div></div>'; }
    function pull() {
      api('/chat?after=' + last).then(function (j) {
        var cs = $('cs'); if (!cs) return;
        if (!j.messages) { cs.className = 'status bad'; cs.textContent = nerr(j); return; }
        if (cs.className.indexOf('bad') >= 0 || cs.textContent.indexOf('بحمّل') >= 0) { cs.className = 'note'; cs.textContent = 'غرفة واحدة للكل. اتأدب والرسالة لحد ٢٠٠ حرف.'; }
        var cl = $('cl'), near = cl.scrollHeight - cl.scrollTop - cl.clientHeight < 80;
        j.messages.forEach(function (m) { if (m.id > last) { last = m.id; cl.insertAdjacentHTML('beforeend', line(m)); } });
        if (near || j.messages.length) cl.scrollTop = cl.scrollHeight;
      });
    }
    $('cl').onclick = function (e) { var b = e.target.closest && e.target.closest('[data-del]'); if (!b) return; api('/chat/' + b.getAttribute('data-del'), { method: 'DELETE', admin: admin }).then(function (j) { if (j.ok) { var m = b.closest('.msg'); m && m.remove(); } else { $('cs').className = 'status bad'; $('cs').textContent = 'مقدرتش أمسح.'; } }); };
    function form() {
      var cf = $('cf'); if (!cf) return;
      if (!myNick()) { cf.innerHTML = ''; nickForm(function () { form(); }); return; }
      cf.innerHTML = '<div class="chatf"><input id="cm" maxlength="200" placeholder="اكتب رسالة باسم ' + esc(myNick()) + '" autocomplete="off"><button class="b pri" id="cb">إرسال</button></div>';
      function send() { var v = $('cm').value.trim(); if (!v) return; $('cb').disabled = true; api('/chat', { method: 'POST', body: { uid: myUid(), body: v } }).then(function (j) { var b = $('cb'); if (!b) return; b.disabled = false; if (j.ok) { $('cm').value = ''; pull(); } else { $('cs').className = 'status bad'; $('cs').textContent = nerr(j); } }); }
      $('cb').onclick = send; $('cm').onkeydown = function (e) { if (e.key === 'Enter') send(); };
    }
    form(); pull(); stopChat(); chatTimer = setInterval(function () { if (document.hidden) return; pull(); }, 8000);
  }

  /* ===== التنقل ===== */
  function route() {
    examOverride = null; stopChat(); titleEl.onclick = null; stopAudio('nav'); if (curListener) { curListener.abort(); curListener = null; } micBusy = false; if (window.AndroidSpeech && window.AndroidSpeech.muteBeep) { try { window.AndroidSpeech.muteBeep(false); } catch (e) {} }
    var h = location.hash.replace(/^#\/?/, '').split('/');
    if (window.HZVIEW && window.HZVIEW(h)) return;
    if (h[0] === 'surah') return viewSurah(+h[1]);
    if (h[0] === 'learn') return viewLearn(+h[1], +h[2], +h[3]);
    if (h[0] === 'exam') return viewExam(+h[1], +h[2], +h[3]);
    if (h[0] === 'progress') return viewProgress();
    if (h[0] === 'rank') return viewRank();
    if (h[0] === 'weak') return viewWeak();
    if (h[0] === 'weakexam') return viewExam(+h[1], 0, 0, true);
    if (h[0] === 'chat') return viewChat();
    if (h[0] === 'find') return viewFind();
    return viewHome();
  }
  var curListener = null;
  window.addEventListener('hashchange', route);
  backBtn.onclick = function () { history.length > 1 ? history.back() : (location.hash = ''); };
  $('progBtn').onclick = function () { location.hash = '#/progress'; };
  function head(t, back) { titleEl.textContent = t; backBtn.hidden = !back; window.scrollTo(0, 0); }

  /* ===== الرئيسية ===== */
  function viewHome() {
    head('حفظ القرآن', false);
    var I = function (d) { return '<svg class="bic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
    var I_BOOK = I('<path d="M12 6.5C10.4 5 8.4 4.5 6 4.5H4v13h2c2.4 0 4.4.5 6 2 1.6-1.5 3.6-2 6-2h2v-13h-2c-2.4 0-4.4.5-6 2z"/><path d="M12 6.5v13"/>');
    var I_MIC = I('<rect x="9.4" y="2.8" width="5.2" height="9.4" rx="2.6"/><path d="M6 11.5a6 6 0 0 0 12 0"/><path d="M12 17.5V21"/><path d="M9 21h6"/>');
    var I_CUP = I('<path d="M7 4h10v4.5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4.5v1.8A2.7 2.7 0 0 0 7.2 10"/><path d="M17 5.5h2.5v1.8A2.7 2.7 0 0 1 16.8 10"/><path d="M12 13.5V17"/><path d="M8.5 20h7"/><path d="M10 17h4l.8 3H9.2z"/>');
    var I_CHAT = I('<path d="M20 14.5a2.5 2.5 0 0 1-2.5 2.5H9l-5 3.5V6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5z"/>');
    var I_CARDS = I('<rect x="3.5" y="3.5" width="9" height="12" rx="2"/><rect x="11.5" y="8.5" width="9" height="12" rx="2"/>');
    app.innerHTML = '<div class="btns"><button class="b pri" id="htest" style="font-size:1.05rem">' + I_BOOK + ' وضع الحفظ (الجولات والمصحف)</button><button class="b" id="hfind">' + I_MIC + ' دوّر على آية (بالصوت)</button><button class="b" id="hrank">' + I_CUP + ' الترتيب العام</button><button class="b" id="hchat">' + I_CHAT + ' الشات</button><button class="b" id="hweak">' + I_CARDS + ' كلماتي الضعيفة</button></div><div class="card dlall" id="dlall"></div><input type="search" id="q" placeholder="ابحث عن سورة (اسم أو رقم)" autocomplete="off" style="margin-top:12px"><div class="list" id="ls"></div>';
    renderDlAll(); $('htest').onclick = function () { location.hash = '#/test'; }; $('hfind').onclick = function () { location.hash = '#/find'; }; $('hrank').onclick = function () { location.hash = '#/rank'; }; $('hchat').onclick = function () { location.hash = '#/chat'; }; $('hweak').onclick = function () { location.hash = '#/weak'; };
    getIndex().then(function (idx) {
      var ls = $('ls'), q = $('q');
      function draw() {
        var t = Match.normalize(q.value), raw = q.value.trim();
        ls.innerHTML = '';
        idx.forEach(function (s) {
          var nm = s[1].replace('سُورَةُ ', '').replace('سورة ', '');
          if (t && Match.normalize(nm).indexOf(t) < 0 && String(s[0]) !== raw && s[2].toLowerCase().indexOf(raw.toLowerCase()) < 0) return;
          var p = cnt(state.passed, s[0], s[3]);
          var b = el('<button class="row"><span class="num">' + ar(s[0]) + '</span><span class="nm">' + esc(nm) + '<br><small>' + ar(s[3]) + ' آية</small></span>' +
            (p ? '<span class="badge' + (p === s[3] ? ' ok' : '') + '">' + ar(p) + '/' + ar(s[3]) + ' ✓</span>' : '') + '</button>');
          b.onclick = function () { location.hash = '#/surah/' + s[0]; };
          ls.appendChild(b);
        });
        if (!ls.children.length) ls.innerHTML = '<p class="note">مفيش سورة بالاسم ده.</p>';
      }
      q.oninput = draw; draw();
    });
  }

  function renderDlAll() {
    var box = $('dlall'); if (!box) return;
    box.innerHTML = '<b>التلاوة بدون إنترنت</b><p class="note" style="margin:4px 0">تلاوة الشيخ محمود علي البنا. نزّل السورة من صفحتها، أو القرآن كله (حوالي ' + mb(SZ_ALL) + ') وبعدها تسمع من غير إنترنت.</p><div id="dlallst" class="note"></div><div class="btns"><button class="b" id="dlallbtn">نزّل القرآن كله (' + mb(SZ_ALL) + ')</button></div>';
    var btn = $('dlallbtn'), st = $('dlallst');
    btn.onclick = function () {
      if (dlRunning) { AU.cancel(); st.textContent = 'بوقّف التنزيل…'; return; }
      if (!confirm('هيتنزل القرآن كله بالتلاوة: حوالي ' + mb(SZ_ALL) + '. يفضّل تكون على واي فاي. تكمّل؟')) return;
      dlRunning = true; dlCancel = false; btn.textContent = 'إيقاف التنزيل';
      var failedTotal = 0, i = 1;
      (function next() {
        if (dlCancel || i > 114) { fin(); return; }
        var s = IDX[i - 1];
        st.textContent = 'بنزّل سورة ' + s[1].replace('سُورَةُ ', '') + ' (' + ar(i) + ' من ٢١٤'.replace('٢١٤', '١١٤') + ')…';
        AU.download(i, s[3], function (d, t) { st.textContent = 'سورة ' + s[1].replace('سُورَةُ ', '') + ': ' + ar(d) + ' من ' + ar(t) + ' آية • السور المكتملة: ' + ar(i - 1) + ' من ١١٤'; })
          .then(function (r) { if (r && r.failed) failedTotal += r.failed; i++; next(); }, function () { failedTotal++; fin(true); });
      })();
      function fin(err) {
        dlRunning = false; btn.textContent = 'نزّل القرآن كله (' + mb(SZ_ALL) + ')';
        if (!$('dlallst')) return;
        st.textContent = err ? 'التنزيل وقف. تأكد من الاتصال وجرّب تاني، اللي اتنزل فعلًا فاضل محفوظ.' : dlCancel ? 'اتوقف. اللي اتنزل فعلًا فاضل محفوظ وتقدر تكمّل بعدين.' : failedTotal ? 'خلص، بس ' + ar(failedTotal) + ' آية ما اتنزلتش (الاتصال). دوس نزّل تاني عشان تكمّل.' : 'خلص ✓ القرآن كله متاح للاستماع بدون إنترنت.';
      }
    };
    if (dlRunning) { btn.textContent = 'إيقاف التنزيل'; }
  }

  /* ===== اختيار الآيات ===== */
  function viewSurah(n) {
    if (!(n >= 1 && n <= 114)) return viewHome();
    head('اختيار الآيات', true);
    getSurah(n).then(function (s) {
      var total = s.ayahs.length, def = Math.min(total, 5);
      app.innerHTML = '<div class="card"><h2 style="margin:0 0 6px">' + esc(s.name) + '</h2><span class="note">' + ar(total) + ' آية</span>' +
        '<div class="rng" style="margin-top:12px"><label>من آية<input type="number" id="f" min="1" max="' + total + '" value="1" inputmode="numeric"></label>' +
        '<label>إلى آية<input type="number" id="t" min="1" max="' + total + '" value="' + def + '" inputmode="numeric"></label></div>' +
        '<p class="note" id="msg"></p>' +
        '<div class="btns"><button class="b" id="learn">قراءة وسماع</button><button class="b pri" id="exam">تسميع بالمايك</button></div>' +
        '<p class="note">التسميع: الآيات متغطية، دوس على المايك مرة واحدة واقرأ، وكل آية بتتكشف لما تقراها صح. التصحيح الكامل في الآخر.</p></div>' +
        '<div class="card" id="aucard"></div>';
      function rng() {
        var f = Math.floor(+$('f').value), t = Math.floor(+$('t').value), m = $('msg');
        if (!(f >= 1 && t >= f && t <= total)) { m.textContent = 'اكتب مدى صحيح (من ١ إلى ' + ar(total) + ').'; m.style.color = 'var(--bad)'; return null; }
        m.textContent = ''; return [f, t];
      }
      $('learn').onclick = function () { var r = rng(); if (r) location.hash = '#/learn/' + n + '/' + r[0] + '/' + r[1]; };
      $('exam').onclick = function () { var r = rng(); if (r) location.hash = '#/exam/' + n + '/' + r[0] + '/' + r[1]; };
      renderAudioCard(n, total, $('aucard'));
    }).catch(function () { app.innerHTML = '<p class="status bad">مقدرتش أحمّل السورة. حدّث الصفحة.</p>'; });
  }

  function renderAudioCard(n, total, box) {
    box.innerHTML = '<b>التلاوة (الشيخ محمود علي البنا)</b><p class="note" id="aust" style="margin:4px 0">…</p><div class="progbar" id="aupb" hidden><i></i></div><div class="btns"><button class="b" id="aubtn" disabled>…</button><button class="b" id="audel" hidden>احذف التلاوة المنزّلة</button></div>';
    var size = SZ[n - 1], st = $('aust'), btn = $('aubtn'), del = $('audel'), pb = $('aupb');
    function refresh() {
      AU.count(n, total).then(function (have) {
        if (!$('aust')) return;
        btn.disabled = false;
        if (have >= total) { st.textContent = 'منزّلة ✓ (' + mb(size) + ') وبتشتغل بدون إنترنت.'; btn.textContent = 'منزّلة'; btn.disabled = true; del.hidden = false; }
        else {
          st.textContent = have ? 'تنزيل ناقص: ' + ar(have) + ' من ' + ar(total) + ' آية. الحجم الكلي ' + mb(size) + '. دوس كمّل التنزيل.' : 'مش منزّلة. الحجم ' + mb(size) + '. من غير تنزيل بتشتغل بس لو فيه إنترنت.';
          btn.textContent = have ? 'كمّل التنزيل' : 'نزّل تلاوة السورة (' + mb(size) + ')'; del.hidden = !have;
        }
      });
    }
    btn.onclick = function () {
      if (dlRunning) { AU.cancel(); st.textContent = 'بوقّف…'; return; }
      if (size > 5 * 1048576 && !confirm('حجم التنزيل ' + mb(size) + '. يفضّل واي فاي. تكمّل؟')) return;
      dlRunning = true; dlCancel = false; btn.textContent = 'إيقاف'; pb.hidden = false; del.hidden = true;
      AU.download(n, total, function (d, t) { if (!$('aust')) return; st.textContent = 'بنزّل… ' + ar(d) + ' من ' + ar(t) + ' آية'; pb.firstChild.style.width = (d / t * 100) + '%'; })
        .then(function (r) {
          dlRunning = false; if (!$('aust')) return; pb.hidden = true; refresh();
          if (r && r.failed) setTimeout(function () { if ($('aust')) st.textContent = 'التنزيل ما كملش (' + ar(r.failed) + ' آية فشلت، غالبًا الاتصال). دوس كمّل التنزيل.'; }, 300);
        }, function () { dlRunning = false; if (!$('aust')) return; pb.hidden = true; refresh(); st.textContent = 'التنزيل فشل. تأكد من الاتصال وجرّب تاني.'; });
    };
    del.onclick = function () { if (confirm('تحذف تلاوة السورة المنزّلة؟')) AU.remove(n, total).then(refresh); };
    refresh();
  }

  function bismillah(n, f) { return (f === 1 && n !== 1 && n !== 9) ? '<div class="ayah" style="padding-bottom:0">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>' : ''; }

  function tabsHtml(active, n, f, t) {
    return '<div class="tabs"><button class="' + (active === 'learn' ? 'on' : '') + '" data-go="#/learn/' + n + '/' + f + '/' + t + '">قراءة وسماع</button><button class="' + (active === 'exam' ? 'on' : '') + '" data-go="#/exam/' + n + '/' + f + '/' + t + '">تسميع بالمايك</button></div>';
  }
  function bindTabs() { Array.prototype.forEach.call(app.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { if (!b.classList.contains('on')) location.hash = b.getAttribute('data-go'); }; }); }


  function repN() { var v = parseInt(LSG('hifz.rep'), 10); return v >= 1 && v <= 20 ? v : 3; }
  function parsePlan(txt, f, t) {
    var D = '٠١٢٣٤٥٦٧٨٩', t2 = String(txt || '').replace(/[٠-٩]/g, function (d) { return D.indexOf(d); }), out = [];
    t2.split(/[،,\n;؛]+/).forEach(function (p) { var m = p.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?\s*[x×*]\s*(\d+)$/i); if (!m) return; var a = +m[1], b = m[2] ? +m[2] : a, r = +m[3]; if (a > b) { var x = a; a = b; b = x; } a = Math.max(a, f); b = Math.min(b, t); if (a <= b && r >= 1 && r <= 20) out.push({ a: a, b: b, r: r }); });
    return out;
  }
  /* ===== وضع القراءة والاستماع ===== */
  function viewLearn(n, f, t) {
    head('قراءة وسماع', true);
    getSurah(n).then(function (s) {
      var list = s.ayahs.filter(function (a) { return a[0] >= f && a[0] <= t; });
      if (!list.length) return viewSurah(n);
      var hide = false;
      app.innerHTML = tabsHtml('learn', n, f, t) + '<div class="card"><b>' + esc(s.name) + '</b> <span class="note">الآيات ' + ar(f) + '–' + ar(t) + '</span>' +
        '<div class="btns"><button class="b" id="hide">غطّي الآيات (اختبر حفظك)</button><button class="b" id="playall">▶ استمع ' + ar(repN()) + ' مرات ثم سمّع</button></div>' +
        '<div class="btns" id="pctl" hidden><button class="b" id="ppause">⏸ إيقاف مؤقت</button><button class="b" id="pnext">⏭ المدى اللي بعده</button><button class="b" id="pstop">■ إنهاء</button></div>' +
        '<details class="plan"><summary>خطة التكرار (اختياري)</summary><label>عدد مرات التكرار <input type="number" id="rep" min="1" max="20" value="' + repN() + '" style="width:70px"></label><label>خطة بمدى مختلف لكل جزء، مثال: <code>١-٢×٣، ٤-٥×٢</code><input id="plan" value="' + esc(LSG('hifz.plan.' + n + '.' + f + '.' + t) || '') + '" placeholder="سيبها فاضية للتكرار التلقائي"></label></details></div>' +
        '<div class="card"><div class="mush" id="txt"></div></div><p class="status info" id="st">دوس على أي آية عشان تسمعها بصوت الشيخ البنا.</p>' +
        '<div class="btns"><button class="b" id="done">سجّلتها محفوظة</button><button class="b pri" id="go">سمّع بالمايك</button></div>';
      bindTabs();
      var txt = $('txt'), st = $('st'), pa = $('playall');
      txt.innerHTML = bismillah(n, f) + list.map(function (a, i) {
        return '<span class="v" data-i="' + i + '">' + esc(a[1]) + ' <span class="end">' + ar(a[0]) + '</span></span> ';
      }).join('');
      function clearPlaying() { Array.prototype.forEach.call(txt.querySelectorAll('.playing'), function (v) { v.classList.remove('playing'); }); }
      function cb() {
        return {
          start: function (i) { clearPlaying(); var v = txt.querySelector('[data-i="' + i + '"]'); if (!v) return; v.classList.add('playing'); v.classList.remove('hidden-ayah'); if (v.scrollIntoView) v.scrollIntoView({ block: 'center', behavior: 'smooth' }); pa.textContent = '■ إيقاف'; },
          end: function (why) {
            clearPlaying(); pa.textContent = '▶ استمع ' + ar(repN()) + ' مرات ثم سمّع';
            if (why === 'offline') { st.className = 'status bad'; st.textContent = 'مفيش اتصال والتلاوة دي مش منزّلة. نزّل السورة وانت على إنترنت من صفحة اختيار الآيات.'; }
            else if (why === 'error') { st.className = 'status bad'; st.textContent = 'مقدرتش أشغّل التلاوة. تأكد من الاتصال أو نزّل السورة.'; }
            else if (why === 'mic') { st.className = 'status bad'; st.textContent = 'المايك شغال، وقّفه الأول.'; }
            else if (why === 'done') { st.className = 'status ok'; st.textContent = 'خلص المدى.'; }
          }
        };
      }
      txt.onclick = function (e) {
        var v = e.target.closest && e.target.closest('.v'); if (!v) return;
        if (hide && v.classList.contains('hidden-ayah')) { v.classList.remove('hidden-ayah'); return; }
        var i = +v.getAttribute('data-i'); st.className = 'status info'; st.textContent = 'بشغّل الآية ' + ar(list[i][0]) + '…';
        playItems([[n, list[i][0]]], (function (c) { var o = cb(); return { start: function () { o.start(i); }, end: o.end }; })());
      };
      var planUrl = null;
      pa.onclick = function () {
        if (audioBusy) { stopAudio('stop'); return; }
        var rep = Math.max(1, Math.min(20, parseInt($('rep').value, 10) || 3)); LSS('hifz.rep', String(rep));
        var ptxt = $('plan').value.trim(); LSS('hifz.plan.' + n + '.' + f + '.' + t, ptxt);
        var segs = ptxt ? parsePlan(ptxt, f, t) : []; if (!segs.length) segs = [{ a: f, b: t, r: rep }];
        var items = [], segStart = [];
        segs.forEach(function (sg, si) { segStart.push(items.length); for (var k = 0; k < sg.r; k++) for (var q = sg.a; q <= sg.b; q++) items.push([n, q, si, k]); });
        var pctl = $('pctl'), pp = $('ppause'), paused = false;
        st.className = 'status info'; st.textContent = 'بشغّل التكرار…';
        var okp = playItems(items, {
          start: function (i, it) {
            clearPlaying(); var v = txt.querySelector('[data-i="' + (it[1] - f) + '"]'); if (v) { v.classList.add('playing'); v.classList.remove('hidden-ayah'); if (v.scrollIntoView) v.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
            pa.hidden = true; pctl.hidden = false; st.className = 'status info'; st.textContent = 'الجزء ' + ar(it[2] + 1) + ' من ' + ar(segs.length) + ' • المرة ' + ar(it[3] + 1) + ' من ' + ar(segs[it[2]].r) + ' • آية ' + ar(it[1]);
          },
          end: function (why) {
            clearPlaying(); pa.hidden = false; pctl.hidden = true; paused = false; pp.textContent = '⏸ إيقاف مؤقت';
            if (why === 'done') { st.className = 'status ok'; st.textContent = 'خلص التكرار. بفتحلك التسميع…'; setTimeout(function () { if (location.hash.indexOf('#/learn/') === 0) location.hash = '#/exam/' + n + '/' + f + '/' + t; }, 900); }
            else if (why === 'offline') { st.className = 'status bad'; st.textContent = 'مفيش اتصال والتلاوة دي مش منزّلة. نزّل السورة وانت على إنترنت من صفحة اختيار الآيات.'; }
            else if (why === 'error') { st.className = 'status bad'; st.textContent = 'مقدرتش أشغّل التلاوة. تأكد من الاتصال أو نزّل السورة.'; }
            else if (why === 'mic') { st.className = 'status bad'; st.textContent = 'المايك شغال، وقّفه الأول.'; }
          }
        });
        pp.onclick = function () { if (!audioBusy) return; paused = !paused; if (paused) { player.pause(); pp.textContent = '▶ كمّل'; } else { var r = player.play(); if (r && r.catch) r.catch(function () {}); pp.textContent = '⏸ إيقاف مؤقت'; } };
        $('pnext').onclick = function () { if (!audioBusy) return; var cur = items[pidx], nx = cur ? cur[2] + 1 : 0; paused = false; pp.textContent = '⏸ إيقاف مؤقت'; if (nx >= segs.length) { stopAudio('done'); } else playAt(segStart[nx]); };
        $('pstop').onclick = function () { stopAudio('stop'); st.className = 'status info'; st.textContent = 'وقفت التكرار.'; };
      };
      $('hide').onclick = function () {
        hide = !hide; this.textContent = hide ? 'اكشف الآيات' : 'غطّي الآيات (اختبر حفظك)';
        Array.prototype.forEach.call(txt.querySelectorAll('.v'), function (v) { v.classList.toggle('hidden-ayah', hide); });
        st.className = 'status info'; st.textContent = hide ? 'دوس على أي آية متغطية عشان تكشفها، ودوس عليها تاني عشان تسمعها.' : 'دوس على أي آية عشان تسمعها بصوت الشيخ البنا.';
      };
      $('done').onclick = function () {
        var nw = 0; list.forEach(function (a) { if (!state.mem[n + ':' + a[0]]) nw++; state.mem[n + ':' + a[0]] = Date.now(); }); save(); if (nw) bump(nw);
        st.className = 'status ok'; st.textContent = 'اتسجلت ✓ دلوقتي جرّب الامتحان.';
      };
      $('go').onclick = function () { location.hash = '#/exam/' + n + '/' + f + '/' + t; };
    });
  }

  /* ===== الامتحان المتواصل ===== */
  var OFFLINE_HELP = 'للتعرف بدون إنترنت: نزّل حزمة العربي من إعدادات Google ← الصوت ← التعرف على الكلام دون اتصال ← العربية (المسار بيختلف حسب الموبايل).';
  function micMsg(code, raw) {
    var r = raw ? ' [' + raw + ']' : '';
    return {
      'not-allowed': 'المايك مقفول. اسمح للتطبيق باستخدام المايك من إعدادات الموبايل وجرّب تاني.' + r,
      'service-not-allowed': 'مفيش خدمة تعرف على الصوت شغالة على الموبايل ده. اكتب التلاوة في الخانة اللي تحت.' + r,
      'audio-capture': 'مش لاقي مايك شغال.' + r,
      'network': 'مفيش إنترنت ومفيش تعرف على الجهاز. اكتب التلاوة في الخانة. ' + OFFLINE_HELP + r,
      'language-not-supported': 'مفيش إنترنت وحزمة العربي للتعرف بدون اتصال مش منزّلة. اكتب التلاوة في الخانة. ' + OFFLINE_HELP + r,
      'busy': 'خدمة الصوت مشغولة. اقفل أي تطبيق بيستخدم المايك وجرّب تاني.' + r
    }[code] || ('حصلت مشكلة في المايك (' + code + ').' + r + ' تقدر تكتب التلاوة في الخانة.');
  }

  function wordsHtml(a, mask) {
    var u = a[1].split(' '), sm = a[2].split(' ');
    if (u.length !== sm.length) return esc(a[1]);
    var k = 0;
    return u.map(function (w, i) {
      var nz = Match.normalize(sm[i]).length > 0, ok = true;
      if (nz) { ok = mask[k]; k++; }
      return ok ? esc(w) : '<span class="miss">' + esc(w) + '</span>';
    }).join(' ');
  }

  function viewExam(n, f, t, weak) {
    head(weak ? 'اختبار كلماتي الضعيفة' : 'تسميع بالمايك', true);
    getSurah(n).then(function (s) {
      var wk = weak ? weakLoad() : null, full;
      if (weak) {
        var sc = {}; Object.keys(wk).forEach(function (k) { var p = k.split(':'); if (+p[0] === n && wk[k].c > 0) sc[p[1]] = (sc[p[1]] || 0) + wk[k].c; });
        full = s.ayahs.filter(function (a) { return sc[a[0]]; }).sort(function (a, b) { return sc[b[0]] - sc[a[0]]; }).slice(0, 12).sort(function (a, b) { return a[0] - b[0]; });
      } else full = s.ayahs.filter(function (a) { return a[0] >= f && a[0] <= t; });
      if (!full.length) { if (weak) { location.hash = '#/weak'; return; } return viewSurah(n); }
      var rand = !weak && LSG('hifz.rand') === '1' && full.length > 1, rkey = n + ':' + f + ':' + t, startI = 0;
      if (rand) { if (!examOverride || examOverride.key !== rkey) examOverride = { key: rkey, i: Math.floor(Math.random() * full.length) }; startI = examOverride.i; }
      var list = full.slice(startI);
      var shown = -1, pk = {}, pkAll = {};
      app.innerHTML = (weak ? '' : tabsHtml('exam', n, f, t)) + '<div class="card"><b>' + esc(s.name) + '</b> <span class="note">' + (weak ? 'آيات فيها كلماتك الضعيفة (' + ar(list.length) + ')' : 'الآيات ' + ar(f) + '–' + ar(t) + ' (' + ar(list.length) + ' آية)') + '</span><div class="prog"><i id="pb" style="width:0"></i></div>' +
        (weak ? '' : '<label class="rnd"><input type="checkbox" id="rnd"' + (LSG('hifz.rand') === '1' ? ' checked' : '') + '> ابدأ من آية عشوائية (يختبر الوصلات)</label>') +
        (rand ? '<p class="note">هتبدأ من آية ' + ar(list[0][0]) + ' وتكمّل لآخر المدى. <button class="b" id="reroll" style="padding:4px 10px">🎲 غيّرها</button></p>' : '') +
        '<div class="btns"><button class="b" id="blurbtn"></button></div><div id="shown"></div><div class="ph" id="ph">﴿ ؟؟؟ ﴾</div><div id="blurbox" hidden></div></div>' +
        '<p class="status info" id="st"></p><div class="heard" id="heard"></div>' +
        (SR ? '<button class="mic" id="mic" aria-label="ابدأ التسجيل"><svg width="44" height="44" viewBox="0 0 24 24" fill="#fff"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4zm6-4a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.9V22h2v-3.1A8 8 0 0 0 20 11z"/></svg></button><button class="b pri" id="stop" hidden style="display:none;margin:0 auto;min-width:200px">إنهاء وعرض النتيجة</button><p class="note" id="micstat" style="text-align:center;font-size:.8rem;word-break:break-word">جاهز</p><p class="note" id="hint" style="text-align:center">دوس على المايك مرة واحدة واقرأ كل اللي حافظه بالترتيب. مش هيوقفك لو غلطت. الآيات بتظهر وانت بتقرأ، والتصحيح في الآخر.</p>'
            : '<p class="status bad">المتصفح ده مش بيدعم التعرف على الصوت. افتح الموقع من Chrome على الأندرويد أو الكمبيوتر، أو استخدم التطبيق، أو اكتب التلاوة بالأسفل.</p>') +
        '<div class="card"><label class="note">أو اكتب (أو الصق) التلاوة كلها بدل ما تقرأها</label><textarea id="tx" rows="3" placeholder="اكتب الآيات اللي حافظها بالترتيب" autocomplete="off"></textarea><div class="btns"><button class="b" id="chk">صحّح</button></div></div>';
      bindTabs();
      if ($('rnd')) $('rnd').onchange = function () { LSS('hifz.rand', this.checked ? '1' : '0'); examOverride = null; viewExam(n, f, t, weak); };
      if ($('reroll')) $('reroll').onclick = function () { var i2 = Math.floor(Math.random() * full.length); if (full.length > 1) while (i2 === startI) i2 = Math.floor(Math.random() * full.length); examOverride = { key: rkey, i: i2 }; viewExam(n, f, t, weak); };
      var st = $('st'), heard = $('heard'), mic = $('mic'), stopB = $('stop');
      function setSt(c, m) { st.className = 'status ' + c; st.textContent = m; }
      var lastOk = [], lastG = null;
      function renderExam() {
        var ok = lastOk, bb = $('blurbox'), bt = $('blurbtn');
        bt.textContent = examBlur ? 'اكشف المدى (شيل التغطية)' : 'غطّي المدى كله (بلور)';
        $('pb').style.width = (ok.filter(Boolean).length / list.length * 100) + '%';
        if (!examBlur) {
          bb.hidden = true; bb.innerHTML = '';
          var idx = []; ok.forEach(function (v, i) { if (v) idx.push(i); });
          $('shown').innerHTML = idx.map(function (i) { return '<div class="ayah revealed">' + esc(list[i][1]) + ' <span class="end">' + ar(list[i][0]) + '</span></div>'; }).join('');
          $('ph').hidden = idx.length === list.length; return;
        }
        $('shown').innerHTML = ''; $('ph').hidden = true; bb.hidden = false;
        var md = ayahModes();
        bb.innerHTML = '<div class="mush">' + list.map(function (a, i) {
          var wl = wlist(a), last = 'hid', h = '';
          wl.forEach(function (x) {
            var st2;
            if (x.k < 0) st2 = last; else {
              st2 = wstate(md, i, x.k);
              if (st2 === 'hid' && pk[i + ':' + x.k]) st2 = 'peek';
            }
            last = st2;
            h += '<span class="w s-' + st2 + '" data-i="' + i + '" data-k="' + x.k + '">' + esc(x.t) + '</span> ';
          });
          var r = md && md[i].r;
          if (r && (r.status === 'ok' || r.status === 'wrong') && r.extra && r.extra.length) h += '<span class="xtra">+ ' + esc(r.extra.slice(0, 6).join(' ')) + '</span> ';
          return h + '<span class="end" data-i="' + i + '">' + ar(a[0]) + '</span> ';
        }).join('') + '</div><p class="note">دوس على أي كلمة متغطية عشان تبصّ عليها (هي بس)، ودوس تاني عشان تتغطى. الكلمات بتتكشف وانت بتقرا، والكلمة الغلط أو الناقصة بتظهر بالأحمر.</p>';
      }
      function ayahModes() {
        if (!lastG) return null;
        var mv = movedFlags(lastG), cur = -1, m = [];
        for (var i = 0; i < lastG.length; i++) { m.push({ r: lastG[i], moved: mv[i] }); if (cur < 0 && lastG[i].status !== 'ok' && !mv[i]) cur = i; }
        m.cur = cur; return m;
      }
      function wstate(m, i, k) {
        if (!m) return 'hid';
        var r = m[i].r, mt = !!(r.wmask && r.wmask[k]);
        if (mt && (r.status === 'ok' || r.status === 'wrong' || i === m.cur)) return 'rev';
        if (r.status === 'ok') return 'miss';
        if ((r.status === 'wrong' || r.status === 'missing') && m[i].moved) return 'miss';
        return 'hid';
      }
      function reveal(g) {
        lastG = g;
        var ok = g.map(function (r) { return r.status === 'ok'; });
        var key = JSON.stringify(g.map(function (r) { return [r.status, r.wmask, r.extra]; })) + '|' + examBlur + '|' + JSON.stringify(pk);
        lastOk = ok; if (key === shown) return; shown = key; renderExam();
      }
      $('blurbtn').onclick = function () { examBlur = !examBlur; shown = -1; renderExam(); };
      $('blurbox').onclick = function (e) {
        var w = e.target.closest && e.target.closest('.w'), en = e.target.closest && e.target.closest('.end');
        if (en && !w) { var ii = +en.getAttribute('data-i'); wlist(list[ii]).forEach(function (x) { if (x.k >= 0 && wstate(ayahModes(), ii, x.k) === 'hid') { pk[ii + ':' + x.k] = true; pkAll[ii + ':' + x.k] = true; } }); shown = -1; renderExam(); return; }
        if (!w) return;
        var i = +w.getAttribute('data-i'), k = +w.getAttribute('data-k'); if (k < 0) return;
        var key = i + ':' + k, sname = wstate(ayahModes(), i, k);
        if (pk[key]) delete pk[key]; else if (sname === 'hid') { pk[key] = true; pkAll[key] = true; } else return;
        shown = -1; renderExam();
      };
      renderExam();
      function resWords(a, r, i) {
        var h = wlist(a).map(function (x) {
          var c = ''; if (x.k >= 0) { if (!(r.wmask && r.wmask[x.k])) c = 'miss'; if (pkAll[i + ':' + x.k]) c += ' pk'; }
          return c ? '<span class="' + c + '">' + esc(x.t) + '</span>' : esc(x.t);
        }).join(' ');
        if (r.extra && r.extra.length) h += ' <span class="xtra">+ ' + esc(r.extra.join(' ')) + '</span>';
        return h;
      }
      function weakRecord(g) {
        var w = weakLoad(), mv = movedFlags(g), now0 = Date.now();
        g.forEach(function (r, i) {
          var a = list[i], wl = wlist(a), counted = r.status === 'ok' || r.status === 'wrong' || (r.status === 'missing' && mv[i]), anyBad = false;
          wl.forEach(function (x) {
            if (x.k < 0) return;
            var key = n + ':' + a[0] + ':' + x.k, bad = counted && !(r.status !== 'missing' && r.wmask && r.wmask[x.k]), pkd = !!pkAll[i + ':' + x.k];
            if (bad || pkd) { anyBad = true; var e = w[key] || (w[key] = { c: 0, w: x.t, n: n, a: a[0], t: 0 }); e.c += 1; e.t = now0; if (bad) logAdd(n, a[0], x.t); }
          });
          if (counted && !anyBad) wl.forEach(function (x) { var key = n + ':' + a[0] + ':' + x.k; if (w[key]) { w[key].c -= 1; if (w[key].c <= 0) delete w[key]; } });
        });
        weakSave(w);
      }
      function showResults(text, why) {
        var g = Match.grade(list, text);
        var ok = g.filter(function (r) { return r.status === 'ok'; }).length;
        weakRecord(g);
        var newOk = 0;
        g.forEach(function (r) { if (r.status === 'ok') { if (!state.passed[n + ':' + r.num]) newOk++; state.passed[n + ':' + r.num] = Date.now(); state.mem[n + ':' + r.num] = state.mem[n + ':' + r.num] || Date.now(); } });
        save();
        if (newOk) bump(newOk);
        head('النتيجة', true);
        var exact = g.filter(function (r) { return r.status === 'ok' && r.exact; }).length;
        var pct = Math.round(ok / list.length * 100);
        var h = '<div class="card score"><div class="big">' + ar(ok) + ' / ' + ar(list.length) + '</div><div>' + (ok === list.length ? 'ما شاء الله! كل الآيات صح' : 'آية صح من ' + ar(list.length)) + (exact < ok ? ' (' + ar(ok - exact) + ' فيها كلمة ناقصة)' : '') + '</div><div class="prog"><i style="width:' + pct + '%"></i></div></div>';
        var nMiss = 0, nExtra = 0, mvf = movedFlags(g);
        g.forEach(function (r, i) { if (r.status === 'ok' || r.status === 'wrong' || mvf[i]) { nExtra += (r.extra || []).length; if (r.status === 'missing') nMiss += r.total; else r.wmask.forEach(function (v) { if (!v) nMiss++; }); } });
        h += '<p class="note">كلمات ناقصة أو غلط: ' + ar(nMiss) + ' • كلمات زيادة: ' + ar(nExtra) + '</p>';
        var pkKeys = Object.keys(pkAll);
        if (pkKeys.length) {
          var byA = {}; pkKeys.forEach(function (key) { var p = key.split(':'), i = +p[0], k = +p[1], w = wlist(list[i]).filter(function (x) { return x.k === k; })[0]; (byA[i] = byA[i] || []).push(w ? w.t : '?'); });
          h += '<div class="card peekc"><b>بصّيت على ' + ar(pkKeys.length) + ' كلمة</b>' + Object.keys(byA).sort(function (a, b) { return a - b; }).map(function (i) { return '<div>آية ' + ar(list[i][0]) + ': ' + esc(byA[i].join('، ')) + '</div>'; }).join('') + '</div>';
        }
        if (why === 'nospeech') h += '<p class="status bad">ما سمعتش صوت. دوس على المايك وابدأ القراءة، أو اكتب التلاوة.</p>';
        h += '<p class="note">دوس على أي آية عشان تسمعها بصوت الشيخ البنا.</p><div id="res">';
        g.forEach(function (r, i) {
          var a = list[i], cls = r.status === 'ok' ? (r.exact ? 'ok' : 'near') : (r.status === 'wrong' ? 'bad' : 'none');
          var tag = r.status === 'ok' ? (r.exact ? '✓ صح' : '✓ صح، بس فيه كلمة ناقصة') : r.status === 'wrong' ? '✗ فيها غلط' : '— ما قريتهاش';
          h += '<div class="rc ' + cls + '" data-i="' + i + '"><div class="rh"><span class="end">' + ar(a[0]) + '</span><b>' + tag + '</b></div>';
          var hasPk = pkKeys.some(function (key) { return +key.split(':')[0] === i; });
          if (r.status === 'ok' && r.exact && !hasPk) h += '<div class="ayah sm">' + esc(a[1]) + '</div>';
          else {
            if (r.status === 'wrong' && r.spoken) h += '<div class="said"><small>قلت:</small> ' + esc(r.spoken) + '</div>';
            h += '<div class="right"><small>الصحيح:</small><div class="ayah sm">' + (r.status === 'missing' ? esc(a[1]) : resWords(a, r, i)) + '</div></div>';
          }
          h += '</div>';
        });
        h += '</div><div class="btns"><button class="b pri" id="again">أعد الامتحان</button>' + (weak ? '' : '<button class="b" id="review">راجع بالقراءة والسماع</button>') + '<button class="b" id="home">السور</button></div><p class="status info" id="rst"></p>';
        app.innerHTML = h;
        $('again').onclick = function () { route(); };
        (function () { var rst0 = $('rst'), nums = g.filter(function (r) { return r.status === 'ok'; }).map(function (r) { return r.num; });
          if (!nums.length) return;
          if (!myNick()) { rst0.className = 'status info'; rst0.innerHTML = 'عايز نتيجتك تدخل الترتيب العام؟ <a href="#/rank">اختار اسم</a>'; return; }
          submitScore(n, nums, function (j) { if (!j) return; rst0 = $('rst'); if (!rst0) return; if (j.ok) { rst0.className = 'status ok'; rst0.textContent = 'اتسجلت في الترتيب: ' + ar(j.points) + ' نقطة، ترتيبك ' + ar(j.rank) + (j.gain ? ' (+' + ar(j.gain) + ')' : ''); } else { rst0.className = 'status info'; rst0.textContent = j.error === 'net' ? 'النتيجة اتحفظت عندك. الترتيب محتاج إنترنت.' : nerr(j); } }); })();
        if ($('review')) $('review').onclick = function () { location.hash = '#/learn/' + n + '/' + f + '/' + t; };
        $('home').onclick = function () { location.hash = ''; };
        $('res').onclick = function (e) {
          var c = e.target.closest && e.target.closest('.rc'); if (!c) return;
          var i = +c.getAttribute('data-i'), rst = $('rst');
          Array.prototype.forEach.call(app.querySelectorAll('.rc.playing'), function (x) { x.classList.remove('playing'); });
          playItems([[n, list[i][0]]], { start: function () { c.classList.add('playing'); }, end: function (why2) { c.classList.remove('playing'); if (why2 === 'offline') { rst.className = 'status bad'; rst.textContent = 'مفيش اتصال والتلاوة مش منزّلة.'; } } });
        };
      }
      var finished = false;
      function finish(text, why) { if (finished) return; finished = true; micBusy = false; curListener = null; try { window.AndroidSpeech && window.AndroidSpeech.muteBeep && window.AndroidSpeech.muteBeep(false); } catch (e) {} showResults(text, why); }
      if (mic) mic.onclick = function () {
        if (audioBusy) { stopAudio('mic'); }
        if (curListener) return;
        shown = -1; lastOk = []; lastG = null; renderExam();
        micLog('دوست المايك (' + (NATIVE ? 'تطبيق' : 'متصفح') + ')'); micBusy = true; mic.style.display = 'none'; stopB.hidden = false; stopB.style.display = 'block'; $('hint').hidden = true;
        try { window.AndroidSpeech && window.AndroidSpeech.muteBeep && window.AndroidSpeech.muteBeep(true); } catch (e) {}
        setSt('info', 'بسمعك… اقرأ كل اللي حافظه. مش هقاطعك. دوس "إنهاء" لما تخلّص.'); heard.textContent = '';
        curListener = new Listener({
          onText: function (full) { var w = full.split(' '); heard.innerHTML = esc(w.slice(-14, -1).join(' ')) + ' <b class="lastw">' + esc(w[w.length - 1] || '') + '</b>'; reveal(Match.grade(list, full)); },
          onDone: function (full, why) { finish(full, full.trim() ? why : 'nospeech'); },
          onFatal: function (code, full, raw) {
            micBusy = false; curListener = null; try { window.AndroidSpeech && window.AndroidSpeech.muteBeep && window.AndroidSpeech.muteBeep(false); } catch (e) {}
            if (full && full.split(' ').length >= 3) { finish(full, 'fatal'); return; }
            stopB.hidden = true; stopB.style.display = 'none'; mic.style.display = 'block'; setSt('bad', micMsg(code, raw));
          }
        });
        curListener.start();
      };
      if (stopB) stopB.onclick = function () { if (curListener) { setSt('info', 'بجهّز النتيجة…'); curListener.stop('user'); } };
      $('chk').onclick = function () { var v = $('tx').value; if (!v.trim()) return; if (curListener) { curListener.abort(); curListener = null; micBusy = false; } finish(v, 'typed'); };
    });
  }

  function viewWeak() {
    head('كلماتي الضعيفة', true);
    var w = weakLoad(), keys = Object.keys(w).filter(function (k) { return w[k].c > 0; });
    if (!keys.length) { app.innerHTML = '<p class="note">لسه مفيش كلمات ضعيفة. بعد التسميع، الكلمات اللي بتغلط فيها أو بتبصّ عليها بتتسجل هنا، وبتتشال لما تقراها صح.</p>'; return; }
    var by = {}; keys.forEach(function (k) { var e = w[k]; (by[e.n] = by[e.n] || []).push(e); });
    getIndex().then(function (idx) {
      var h = '<p class="note">النقاط بتتحسب لما تغلط في الكلمة أو تبصّ عليها. بتنقص لما تقرا الآية كلها صح.</p>';
      var lg = logLoad();
      if (lg.length) {
        var nmz = {}; idx.forEach(function (s2) { nmz[s2[0]] = String(s2[1]).replace('سُورَةُ ', ''); });
        h += '<div class="card"><b>آخر الأخطاء</b><p class="note">كل مرة تغلط في كلمة بتتسجل هنا بتاريخها عشان تراجعها.</p>' +
          lg.slice(0, 30).map(function (e) { return '<div class="logrow"><b>' + esc(e.w) + '</b> <small>' + esc(nmz[e.n] || ('سورة ' + e.n)) + ' • آية ' + ar(e.a) + ' • ' + whenT(e.t) + '</small></div>'; }).join('') + '</div>';
      }
      Object.keys(by).sort(function (a, b) { return a - b; }).forEach(function (n) {
        var nm = (idx.filter(function (s) { return s[0] === +n; })[0] || [0, 'سورة ' + n])[1].replace('سُورَةُ ', '');
        var arr = by[n].sort(function (a, b) { return b.c - a.c || a.a - b.a; }), ays = {}; arr.forEach(function (e) { ays[e.a] = 1; });
        h += '<div class="card"><b>' + esc(nm) + '</b> <span class="note">' + ar(arr.length) + ' كلمة في ' + ar(Object.keys(ays).length) + ' آية</span><div class="chips">' +
          arr.slice(0, 40).map(function (e) { return '<span class="chip">' + esc(e.w) + ' <small>×' + ar(e.c) + ' • آية ' + ar(e.a) + '</small></span>'; }).join('') +
          '</div><div class="btns"><button class="b pri" data-wk="' + n + '">اختبرني في آياتها</button></div></div>';
      });
      h += '<div class="btns"><button class="b" id="wclr">مسح السجل</button></div>';
      app.innerHTML = h;
      Array.prototype.forEach.call(app.querySelectorAll('[data-wk]'), function (b) { b.onclick = function () { location.hash = '#/weakexam/' + b.getAttribute('data-wk'); }; });
      $('wclr').onclick = function () { if (confirm('تمسح سجل الكلمات الضعيفة؟')) { weakSave({}); viewWeak(); } };
    });
  }

  function viewProgress() {
    head('تقدمي', true);
    getIndex().then(function (idx) {
      var rows = idx.filter(function (s) { return cnt(state.mem, s[0], s[3]) || cnt(state.passed, s[0], s[3]); });
      var totP = 0, totM = 0;
      idx.forEach(function (s) { totP += cnt(state.passed, s[0], s[3]); totM += cnt(state.mem, s[0], s[3]); });
      var dd = daysLoad(), today = dd[dayKey()] || 0, gl = goalN(), stk = streakN();
      var last7 = []; for (var bi = 6; bi >= 0; bi--) { var d2 = new Date(); d2.setDate(d2.getDate() - bi); var kk = dayKey(d2); last7.push({ k: kk, v: dd[kk] || 0, nm: ['أحد', 'اثنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'][d2.getDay()] }); }
      var mx = Math.max(gl, 1); last7.forEach(function (x) { if (x.v > mx) mx = x.v; });
      var goalCard = '<div class="card"><b>هدف اليوم</b><p style="margin:4px 0">' + ar(today) + ' من ' + ar(gl) + ' آية' + (today >= gl ? ' ✅ خلصت هدف النهاردة' : ' — فاضل ' + ar(gl - today)) + '</p>' +
        '<div class="prog"><i style="width:' + Math.min(100, today / gl * 100) + '%"></i></div>' +
        '<p style="margin:8px 0 2px">🔥 سلسلة: ' + ar(stk) + ' يوم ورا بعض</p>' +
        '<div class="bars">' + last7.map(function (x) { return '<span class="bar" title="' + x.k + '"><i style="height:' + Math.round(x.v / mx * 100) + '%"></i><small>' + x.nm + '</small></span>'; }).join('') + '</div>' +
        '<div class="btns" style="margin-top:8px"><button class="b" id="gset">غيّر الهدف اليومي (' + ar(gl) + ')</button></div></div>';
      app.innerHTML = goalCard + '<div class="card"><b>الإجمالي</b><p style="margin:4px 0">حفظت: ' + ar(totM) + ' آية • عدّيت الامتحان: ' + ar(totP) + ' آية</p></div><div class="list" id="ls"></div>' +
        (rows.length ? '' : '<p class="note">لسه مفيش تقدم. اختار سورة وابدأ الحفظ.</p>') +
        '<div class="btns"><button class="b" id="reset">مسح التقدم</button></div>';
      rows.forEach(function (s) {
        var m = cnt(state.mem, s[0], s[3]), p = cnt(state.passed, s[0], s[3]);
        var b = el('<button class="row"><span class="num">' + ar(s[0]) + '</span><span class="nm">' + esc(s[1].replace('سُورَةُ ', '')) + '<div class="prog"><i style="width:' + (p / s[3] * 100) + '%"></i></div><small>حفظت ' + ar(m) + ' • عدّت الامتحان ' + ar(p) + ' من ' + ar(s[3]) + '</small></span></button>');
        b.onclick = function () { location.hash = '#/surah/' + s[0]; };
        $('ls').appendChild(b);
      });
      $('reset').onclick = function () { if (confirm('تمسح كل التقدم المحفوظ على الجهاز ده؟')) { state = { mem: {}, passed: {} }; save(); viewProgress(); } };
      if ($('gset')) $('gset').onclick = function () { var v = prompt('هدفك اليومي: كام آية في اليوم؟', String(goalN())); var n2 = parseInt(v, 10); if (n2 > 0 && n2 <= 300) { LSS('hifz.goal', String(n2)); viewProgress(); } };
    });
  }

  window.__hifz = { state: function () { return state; } };
  if ('serviceWorker' in navigator && location.protocol === 'https:' && location.host.indexOf('appassets') < 0) { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }
  if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) {} }
  route();
  window.HZ = { getSurah: getSurah, getIndex: getIndex, Match: window.Match, Listener: Listener, SR: SR, ar: ar, esc: esc, el: el, head: head, app: function () { return app; }, titleEl: titleEl, state: state, save: save, bump: bump, streakN: streakN, goalN: goalN, daysLoad: daysLoad, weakLoad: weakLoad, weakSave: weakSave, wlist: wlist, wordsHtml: wordsHtml, findAyahs: findAyahs, micMsg: micMsg, LSG: LSG, LSS: LSS, logAdd: logAdd, logLoad: logLoad, allAyahs: allAyahs, tabsHtml: tabsHtml, bindTabs: bindTabs, $: $ };
})();
