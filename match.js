/* مقارنة التلاوة بالنص: تطبيع عربي + تسامح بسيط */
(function (root) {
  function normalize(s) {
    return (s || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/g, '')
      .replace(/[\u0622\u0623\u0625\u0671\u0672\u0673]/g, '\u0627')
      .replace(/\u0649/g, '\u064A').replace(/\u06CC/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A')
      .replace(/\u0621/g, '')
      .replace(/\u06A9/g, '\u0643')
      .replace(/[^\u0621-\u063A\u0641-\u064A\u0660-\u0669\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    var m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      var t = prev; prev = cur; cur = t;
    }
    return prev[n];
  }
  function wordEq(a, b) {
    if (a === b) return true;
    var L = Math.max(a.length, b.length);
    if (L <= 3) return false;
    var d = lev(a, b);
    return d <= (L <= 5 ? 1 : L <= 9 ? 2 : 3) && 1 - d / L >= 0.65;
  }
  // أطول تتابع مشترك على مستوى الكلمات (مع تسامح إملائي)
  function lcs(exp, got) {
    var m = exp.length, n = got.length, dp = [], i, j;
    for (i = 0; i <= m; i++) { dp.push(new Array(n + 1).fill(0)); }
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      dp[i][j] = wordEq(exp[i - 1], got[j - 1]) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
    return dp[m][n];
  }
  function compare(expected, spoken) {
    var exp = normalize(expected).split(' ').filter(Boolean);
    var got = normalize(spoken).split(' ').filter(Boolean);
    var n = exp.length;
    if (!n) return { ok: false, matched: 0, total: 0, extra: got.length, ratio: 0 };
    if (!got.length) return { ok: false, matched: 0, total: n, extra: 0, ratio: 0 };
    var matched = lcs(exp, got);
    var missing = n - matched, extra = Math.max(0, got.length - matched);
    var allowMiss = n <= 3 ? 0 : Math.max(1, Math.round(n * 0.12));
    var allowExtra = n <= 3 ? 1 : Math.max(2, Math.round(n * 0.2));
    var ok = missing <= allowMiss && extra <= allowExtra;
    // الحالة اللي المحرك فيها بيدمج كلمات أو يفصلها
    if (!ok) {
      var a = exp.join(''), b = got.join('');
      var d = lev(a, b), L = Math.max(a.length, b.length);
      if (L > 0 && d / L <= 0.12 && n > 1) ok = true;
    }
    return { ok: ok, matched: matched, total: n, extra: extra, ratio: matched / n };
  }

  function words(s) { return normalize(s).split(' ').filter(Boolean); }
  // محاذاة آية واحدة مع جزء من النص المنطوق يبدأ من p
  function align(A, T, p, slack) {
    var n = A.length, W = Math.min(T.length - p, n + (slack || Math.max(6, Math.ceil(n * 0.6))));
    if (W <= 0) return { matched: 0, end: p, start: p, tm: [], mask: A.map(function () { return false; }) };
    var dp = [], i, j;
    for (i = 0; i <= n; i++) dp.push(new Array(W + 1).fill(0));
    for (i = 1; i <= n; i++) for (j = 1; j <= W; j++) {
      dp[i][j] = wordEq(A[i - 1], T[p + j - 1]) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
    var best = 0, bj = 0;
    for (j = 0; j <= W; j++) if (dp[n][j] > best) { best = dp[n][j]; bj = j; }
    var mask = A.map(function () { return false; }), start = bj, tm = [];
    i = n; j = bj;
    while (i > 0 && j > 0) {
      if (wordEq(A[i - 1], T[p + j - 1]) && dp[i][j] === dp[i - 1][j - 1] + 1) { mask[i - 1] = true; tm.push(p + j - 1); start = p + j - 1; i--; j--; }
      else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
    }
    return { matched: best, end: p + bj, start: start, tm: tm, mask: mask };
  }
  function okAlign(n, r) {
    var allowMiss = n <= 3 ? 0 : Math.max(1, Math.round(n * 0.12));
    return r.matched > 0 && n - r.matched <= allowMiss;
  }
  // تصحيح مدى كامل: ayahs = [[num, uthmani, simple], ...]، transcript = كل اللي اتقال
  function grade(ayahs, transcript) {
    var T = words(transcript), p = 0, out = [];
    var A = ayahs.map(function (a) { return words(a[2]); });
    for (var i = 0; i < ayahs.length; i++) {
      var n = A[i].length, r = align(A[i], T, p), res = { num: ayahs[i][0], status: 'missing', spoken: '', mask: r.mask, wmask: r.mask, extra: [], matched: r.matched, total: n };
      function xtra(rr, lo, hi) { var o = [], set = {}; rr.tm.forEach(function (q) { set[q] = 1; }); for (var q = lo; q < hi; q++) if (!set[q]) o.push(T[q]); return o; }
      if (okAlign(n, r)) { res.status = 'ok'; res.exact = r.matched === n; res.extra = xtra(r, r.start, r.end); p = r.end; }
      else {
        var nx = null, lim = T.length, trimmed = false;
        if (i + 1 < ayahs.length) { nx = align(A[i + 1], T, p, 40); if (!okAlign(A[i + 1].length, nx)) nx = null; }
        if (nx && nx.start < r.end) { lim = nx.start; trimmed = true; r = align(A[i], T.slice(0, lim), p); }
        var attempted = n >= 3 && r.matched >= Math.max(2, Math.ceil(n * 0.3));
        if (attempted) { res.status = 'wrong'; res.mask = r.mask; res.wmask = r.mask; res.matched = r.matched; res.extra = xtra(r, r.start, trimmed ? lim : r.end); res.spoken = T.slice(p, trimmed ? lim : r.end).join(' '); p = trimmed ? lim : r.end; }
        else res.mask = A[i].map(function () { return false; });
      }
      out.push(res);
    }
    return out;
  }
  var api = { normalize: normalize, compare: compare, lev: lev, grade: grade, words: words };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Match = api;
})(typeof self !== 'undefined' ? self : this);
