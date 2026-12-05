/* 【網站名稱】｜最新消息系統（這個檔案不需要修改）
   讀取 articles-data.js，自動產生：
   1. 最新消息列表：announcements.html（分類、分頁）
   2. 單則消息頁：announcement.html?id=最新消息代號
   3. 首頁最新消息列（[data-ann-notice]）：顯示最新一則並連過去 */
(function () {
  'use strict';

  /* ---------- 資料整理：摘要留空 → 自動取內文開頭；分類留空 → 用第一個分類 ---------- */
  function plain(s) {
    return String(s || '').split('\n').filter(function (l) { return !/^\s*#{1,6}\s/.test(l) && !/^\s*-{3,}\s*$/.test(l); }).join(' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/(^|\s)(>|-|\d+\.|!!)\s+/g, '$1').replace(/[*`_~]/g, '').replace(/\s+/g, ' ').trim();
  }
  function norm(a) {
    if (!a.summary) { var t = plain(a.body); a.summary = t.length > 60 ? t.slice(0, 60) + '…' : t; }
    if (!a.category) a.category = (SITE.categories && SITE.categories[0]) || '遊戲攻略';
    return a;
  }
  var D = window.ARTICLES_DATA || {}, SITE = D.site || {};
  var NEWS_CAT = SITE.newsCategory || '最新消息';
  var EVERY = (D.articles || []).filter(function (a) { return a && a.id && a.title && !a.draft; }).map(function (a) { return norm(a); });
  /* 最新消息 = 全站內容檔 articles-data.js 裡 category 為「最新消息」的那些 */
  var ALL = EVERY.filter(function (a) { return a.category === NEWS_CAT; });
  var NAME = SITE.name || '【網站名稱】';
  var CATS = (SITE.categories && SITE.categories.length) ? SITE.categories : [NEWS_CAT];
  var PER = +SITE.perPage || 12;
  var each = function (sel, fn) { [].forEach.call(document.querySelectorAll(sel), fn); };

  /* ---------- 小工具 ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safe(u) { u = String(u || '').trim(); return /^(javascript|data|vbscript):/i.test(u) ? '' : u; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function find(id) { for (var i = 0; i < EVERY.length; i++) if (EVERY[i].id === id) return EVERY[i]; return null; }
  function href(a) { return 'announcement.html?id=' + encodeURIComponent(a.id); }
  function latest() {
    return ALL.map(function (a, i) { return [a, i]; }).sort(function (x, y) {
      var d = String(y[0].date || '').localeCompare(String(x[0].date || ''));
      return d || x[1] - y[1];
    }).map(function (p) { return p[0]; });
  }
  function catsUsed() {
    var seen = {}, out = [];
    ALL.forEach(function (a) { if (a.category) seen[a.category] = 1; });
    CATS.forEach(function (c) { if (seen[c]) { out.push(c); delete seen[c]; } });
    Object.keys(seen).forEach(function (c) { out.push(c); });
    return out;
  }

  /* ---------- 內容排版（簡易 Markdown） ---------- */
  function inline(s) {
    s = esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    return s.replace(/\[([^\]]+)\]\(([^)\s|]+)(\|sponsored)?\)/g, function (m, t, u, sp) {
      u = safe(u.replace(/&amp;/g, '&'));
      if (!u) return t;
      var ext = /^https?:/i.test(u);
      return '<a href="' + esc(u) + '"' + (ext ? ' target="_blank"' : '') + ' rel="' + (sp ? 'sponsored ' : '') + 'noopener">' + t + '</a>';
    });
  }
  function block(b) {
    if (!b) return '';
    var lines = b.split('\n'), m;
    if ((m = lines[0].match(/^(#{2,3})\s+(.+)$/)))
      return '<h' + m[1].length + '>' + inline(m[2]) + '</h' + m[1].length + '>' + (lines.length > 1 ? block(lines.slice(1).join('\n').trim()) : '');
    if (/^---+$/.test(b)) return '<hr>';
    if ((m = b.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)))
      return '<figure><img src="' + esc(safe(m[2])) + '" alt="' + esc(m[1]) + '" loading="lazy" decoding="async">' + (m[1] ? '<figcaption>' + esc(m[1]) + '</figcaption>' : '') + '</figure>';
    var all = function (re) { return lines.every(function (l) { return re.test(l); }); };
    if (all(/^[-*]\s+/)) return '<ul>' + lines.map(function (l) { return '<li>' + inline(l.replace(/^[-*]\s+/, '')) + '</li>'; }).join('') + '</ul>';
    if (all(/^\d+[.)]\s+/)) return '<ol>' + lines.map(function (l) { return '<li>' + inline(l.replace(/^\d+[.)]\s+/, '')) + '</li>'; }).join('') + '</ol>';
    if (all(/^>/)) return '<blockquote>' + lines.map(function (l) { return inline(l.replace(/^>\s?/, '')); }).join('<br>') + '</blockquote>';
    if (/^!!\s+/.test(b)) return '<div class="note">' + inline(b.replace(/^!!\s+/, '')).replace(/\n/g, '<br>') + '</div>';
    return '<p>' + lines.map(inline).join('<br>') + '</p>';
  }
  /* 內文第一行若是「## 和標題相同的大標題」就略過（內頁最上方已經顯示過標題，避免出現兩次） */
  function bodyOf(a) {
    var src = String(a.body || ''), m = src.match(/^\s*##[ \t]*([^\n]*)\n?/);
    var same = function (s) { return String(s).replace(/[\s\u3000]+/g, '').toLowerCase(); };
    return (m && same(m[1]) === same(a.title)) ? src.slice(m[0].length) : src;
  }
  function markdown(src) {
    return String(src || '').replace(/\r/g, '').trim().split(/\n[ \t]*\n/).map(function (b) { return block(b.trim()); }).join('');
  }

  /* ---------- 單則消息內文 ---------- */
  function inner(a) {
    var c = safe(a.cover);
    return '<p class="meta">' + (a.category ? '<span class="tag">' + esc(a.category) + '</span>' : '') +
      (a.date ? '<span>' + esc(a.date) + '</span>' : '') + '</p>' +
      '<h1>' + esc(a.title) + '</h1>' +
      (a.summary ? '<p class="lead">' + esc(a.summary) + '</p>' : '') +
      (c ? '<figure class="cover"><img src="' + esc(c) + '" alt="' + esc(a.coverAlt || a.title) + '" width="1250" height="500" decoding="async"></figure>' : '') +
      '<div class="post-body">' + markdown(bodyOf(a)) + '</div>';
  }
  function card(a) {
    var c = safe(a.cover);
    return '<a class="card media" href="' + href(a) + '"><div class="thumb">' +
      (c ? '<img src="' + esc(c) + '" alt="' + esc(a.coverAlt || a.title) + '" width="1250" height="500" loading="lazy" decoding="async">'
         : '<div class="ph img" style="aspect-ratio:1250/500">【消息封面 1250×500】</div>') +
      '</div><div class="body"><p class="meta">' + (a.category ? '<span class="tag">' + esc(a.category) + '</span>' : '') +
      (a.date ? '<span>' + esc(a.date) + '</span>' : '') + '</p><h3>' + esc(a.title) + '</h3>' +
      '<p class="sum">' + esc(a.summary || '') + '</p><span class="go">查看消息</span></div></a>';
  }
  function pager(el, page, pages, cat) {
    if (!el) return;
    if (pages < 2) { el.innerHTML = ''; return; }
    var u = function (p) {
      var q = [];
      if (cat) q.push('cat=' + encodeURIComponent(cat));
      if (p > 1) q.push('page=' + p);
      return location.pathname + (q.length ? '?' + q.join('&') : '');
    }, h = '';
    if (page > 1) h += '<a class="btn line" href="' + u(page - 1) + '">上一頁</a>';
    for (var p = 1; p <= pages; p++) h += '<a class="chip"' + (p === page ? ' aria-current="page"' : '') + ' href="' + u(p) + '">' + p + '</a>';
    if (page < pages) h += '<a class="btn blue" href="' + u(page + 1) + '">下一頁</a>';
    el.innerHTML = h;
  }

  /* ---------- 1. 最新消息列表 ---------- */
  each('[data-ann-list]', function (box) {
    var qs = new URLSearchParams(location.search), cat = qs.get('cat') || '';
    var items = latest().filter(function (a) { return !cat || a.category === cat; });
    var pages = Math.max(1, Math.ceil(items.length / PER));
    var page = Math.min(pages, Math.max(1, parseInt(qs.get('page'), 10) || 1));
    items = items.slice((page - 1) * PER, page * PER);
    box.innerHTML = items.length ? items.map(card).join('') : '<p class="muted">' + (cat ? '此分類最新消息即將發布。' : '最新消息即將發布，敬請期待。') + '</p>';
    var nx = box.nextElementSibling;
    if (nx && nx.hasAttribute('data-pager')) pager(nx, page, pages, cat);
  });
  each('[data-ann-chips]', function (box) {
    var used = catsUsed(), cur = new URLSearchParams(location.search).get('cat') || '';
    if (used.length < 2) { box.hidden = true; return; }
    var mk = function (label, c) {
      return '<a class="chip" href="' + location.pathname + (c ? '?cat=' + encodeURIComponent(c) : '') + '"' + ((c || '') === cur ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>';
    };
    box.innerHTML = mk('全部', '') + used.map(function (c) { return mk(c, c); }).join('');
  });

  /* ---------- 2a. 首頁「最新消息」卡片區：最新 N 則（預設 6），標題、摘要、封面、分類都來自 articles-data.js ---------- */
  each('[data-news-cards]', function (box) {
    var N = +SITE.newsHomeCount || 6, items = latest().slice(0, N), html = '';
    items.forEach(function (a) {
      var c = safe(a.cover);
      html += '<a class="card media fcard" href="' + href(a) + '"><div class="ph img fimg">' +
        (c ? '<img src="' + esc(c) + '" alt="' + esc(a.coverAlt || a.title) + '" width="1250" height="500" loading="lazy" decoding="async">' : '') +
        '</div><div class="body"><span class="ph t">' + esc(a.category || NEWS_CAT) + '</span><h3>' + esc(a.title) + '</h3>' +
        '<p>' + esc(a.summary || '') + '</p><span class="go">查看消息</span></div></a>';
    });
    for (var n = items.length; n < N; n++)
      html += '<a class="card media fcard" href="announcements.html"><div class="ph img fimg" role="img" aria-label="【消息封面 ' + (n + 1) + '】"></div>' +
        '<div class="body"><span class="ph t">【分類】</span><h3>【消息標題 ' + (n + 1) + '】</h3><p>【消息摘要】</p><span class="go">查看消息</span></div></a>';
    box.innerHTML = html;
  });

  /* ---------- 2. 首頁消息列：最新一則 ---------- */
  each('[data-ann-notice]', function (el) {
    var n = latest()[0];
    if (!n) return;
    var t = el.querySelector('.ntxt');
    if (t) t.textContent = n.title;
    el.href = href(n);
  });

  /* ---------- 3. 單則消息頁 ---------- */
  var root = document.getElementById('ann-root');
  if (root) {
    var a = find(new URLSearchParams(location.search).get('id'));
    if (!a) {
      document.title = '找不到最新消息｜' + NAME;
      root.innerHTML = '<section class="sec"><div class="wrap post"><h1>找不到這則消息</h1><p>這則消息可能已經移除，或網址有誤。</p><p><a class="btn blue" href="announcements.html">回最新消息列表</a></p></div></section>';
    } else {
      var rel = latest().filter(function (x) { return x !== a; }).slice(0, 2);
      var c = safe(a.cover);
      root.innerHTML =
        '<article class="wrap post" style="padding:28px 20px 56px">' +
        '<p class="crumb muted"><a href="index.html">首頁</a> / <a href="announcements.html">最新消息</a> / ' + esc(a.title) + '</p>' +
        inner(a) +
        '<p><a class="btn line" href="announcements.html">回最新消息列表</a></p>' +
        '</article>' +
        (rel.length ? '<section class="sec alt"><div class="wrap"><div class="sec-head"><div><h2>更多消息</h2></div><a class="more" href="announcements.html">全部消息</a></div><div class="grid g2">' + rel.map(card).join('') + '</div></div></section>' : '');

      document.title = a.title + '｜' + NAME;
      var meta = function (sel, v) { var m = document.querySelector(sel); if (m) m.setAttribute('content', v); };
      var url = location.origin + location.pathname + '?id=' + encodeURIComponent(a.id);
      meta('meta[name="description"]', a.summary || '');
      meta('meta[property="og:title"]', a.title);
      meta('meta[property="og:description"]', a.summary || '');
      meta('meta[property="og:url"]', url);
      if (c) meta('meta[property="og:image"]', new URL(c, location.href).href);
      var cn = document.createElement('link'); cn.rel = 'canonical'; cn.href = url; document.head.appendChild(cn);
    }
  }
})();
