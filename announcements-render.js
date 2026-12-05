/* 【網站名稱】｜公告系統（這個檔案不需要修改）
   讀取 announcements-data.js，自動產生：
   1. 公告列表：announcements.html（分類、分頁）
   2. 單則公告頁：announcement.html?id=公告代號
   3. 首頁公告列（[data-ann-notice]）：顯示最新一則並連過去 */
(function () {
  'use strict';
  var D = window.ANNOUNCEMENTS_DATA || {}, SITE = D.site || {};
  var ALL = (D.announcements || []).filter(function (a) { return a && a.id && a.title && !a.draft; });
  var NAME = SITE.name || '【網站名稱】';
  var CATS = (SITE.categories && SITE.categories.length) ? SITE.categories : ['最新公告'];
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
  function find(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; }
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
  function markdown(src) {
    return String(src || '').replace(/\r/g, '').trim().split(/\n[ \t]*\n/).map(function (b) { return block(b.trim()); }).join('');
  }

  /* ---------- 單則公告內文 ---------- */
  function inner(a) {
    var c = safe(a.cover);
    return '<p class="meta">' + (a.category ? '<span class="tag">' + esc(a.category) + '</span>' : '') +
      (a.date ? '<span>' + esc(a.date) + '</span>' : '') + '</p>' +
      '<h1>' + esc(a.title) + '</h1>' +
      (a.summary ? '<p class="lead">' + esc(a.summary) + '</p>' : '') +
      (c ? '<figure class="cover"><img src="' + esc(c) + '" alt="' + esc(a.coverAlt || a.title) + '" width="1250" height="500" decoding="async"></figure>' : '') +
      '<div class="post-body">' + markdown(a.body) + '</div>';
  }
  function card(a) {
    var c = safe(a.cover);
    return '<a class="card media" href="' + href(a) + '"><div class="thumb">' +
      (c ? '<img src="' + esc(c) + '" alt="' + esc(a.coverAlt || a.title) + '" width="1250" height="500" loading="lazy" decoding="async">'
         : '<div class="ph img" style="aspect-ratio:1250/500">【公告封面 1250×500】</div>') +
      '</div><div class="body"><p class="meta">' + (a.category ? '<span class="tag">' + esc(a.category) + '</span>' : '') +
      (a.date ? '<span>' + esc(a.date) + '</span>' : '') + '</p><h3>' + esc(a.title) + '</h3>' +
      '<p class="sum">' + esc(a.summary || '') + '</p><span class="go">查看公告</span></div></a>';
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

  /* ---------- 1. 公告列表 ---------- */
  each('[data-ann-list]', function (box) {
    var qs = new URLSearchParams(location.search), cat = qs.get('cat') || '';
    var items = latest().filter(function (a) { return !cat || a.category === cat; });
    var pages = Math.max(1, Math.ceil(items.length / PER));
    var page = Math.min(pages, Math.max(1, parseInt(qs.get('page'), 10) || 1));
    items = items.slice((page - 1) * PER, page * PER);
    box.innerHTML = items.length ? items.map(card).join('') : '<p class="muted">' + (cat ? '此分類公告即將發布。' : '公告即將發布，敬請期待。') + '</p>';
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

  /* ---------- 2. 首頁公告列：最新一則 ---------- */
  each('[data-ann-notice]', function (el) {
    var n = latest()[0];
    if (!n) return;
    var t = el.querySelector('.ntxt');
    if (t) t.textContent = n.title;
    el.href = href(n);
  });

  /* ---------- 3. 單則公告頁 ---------- */
  var root = document.getElementById('ann-root');
  if (root) {
    var a = find(new URLSearchParams(location.search).get('id'));
    if (!a) {
      document.title = '找不到公告｜' + NAME;
      root.innerHTML = '<section class="sec"><div class="wrap post"><h1>找不到這則公告</h1><p>這則公告可能已經移除，或網址有誤。</p><p><a class="btn blue" href="announcements.html">回公告列表</a></p></div></section>';
    } else {
      var list = latest(), i = list.indexOf(a), prev = list[i - 1], next = list[i + 1];
      var pn = function (x, label, cls) {
        return x ? '<a class="' + cls + '" href="' + href(x) + '"><small>' + label + '</small><b>' + esc(x.title) + '</b></a>' : '<span></span>';
      };
      var rel = list.filter(function (x) { return x !== a; }).slice(0, 2);
      var c = safe(a.cover);
      root.innerHTML =
        '<article class="wrap post" style="padding:28px 20px 56px">' +
        '<p class="crumb muted"><a href="index.html">首頁</a> / <a href="announcements.html">公告</a> / ' + esc(a.title) + '</p>' +
        inner(a) +
        '<nav class="pn" aria-label="上下則公告">' + pn(prev, '較新公告', 'prevn') + pn(next, '較舊公告', 'nextn') + '</nav>' +
        '<p><a class="btn line" href="announcements.html">回公告列表</a></p>' +
        '</article>' +
        (rel.length ? '<section class="sec alt"><div class="wrap"><div class="sec-head"><div><h2>更多公告</h2></div><a class="more" href="announcements.html">全部公告</a></div><div class="grid g2">' + rel.map(card).join('') + '</div></div></section>' : '');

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
