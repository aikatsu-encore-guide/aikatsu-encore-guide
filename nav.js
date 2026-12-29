/* 操作性・回遊性改善（2026-12-19）
   - スマホ固定ナビ（ホーム/ランキング/資産/相場検索/メニュー）
   - 検索・絞り込み・スクロール位置の保持（sessionStorage）
   - 検索0件表示と条件解除
   - 資産バーから手取り設定へ、資産チェックのカード名→個別ページ
   slug対応表は add_card_links.py が自動更新する（手で編集しない）。 */
(function () {
  'use strict';
  var path = location.pathname;
  var prefix = /\/(card|column)\//.test(path) ? '../' : '';
  var file = path.split('/').pop() || 'index.html';
  if (!/\.html$/.test(file)) file = file ? file + '.html' : 'index.html';

  /* SLUG_MAP_START */
  var SLUG_MAP = {"E1-01|パラレル版": "e1-01-pr-parallel", "E1-01|通常版": "e1-01-pr-normal", "E1-02|パラレル版": "e1-02-pr-parallel", "E1-02|通常版": "e1-02-pr-normal", "E1-03|パラレル版": "e1-03-pr-parallel", "E1-03|通常版": "e1-03-pr-normal", "E1-04|パラレル版": "e1-04-pr-parallel", "E1-04|通常版": "e1-04-pr-normal", "E1-30|パラレル版": "e1-30-er-parallel", "E1-30|通常版": "e1-30-er-normal", "E1-31|パラレル版": "e1-31-er-parallel", "E1-31|通常版": "e1-31-er-normal", "E1-32|パラレル版": "e1-32-er-parallel", "E1-32|通常版": "e1-32-er-normal", "E1-33|パラレル版": "e1-33-pr-parallel", "E1-33|通常版": "e1-33-pr-normal", "E1-34|パラレル版": "e1-34-pr-parallel", "E1-34|通常版": "e1-34-pr-normal", "E1-35|パラレル版": "e1-35-pr-parallel", "E1-35|通常版": "e1-35-pr-normal", "E1-36|パラレル版": "e1-36-pr-parallel", "E1-36|通常版": "e1-36-pr-normal", "E1-50|パラレル版": "e1-50-er-parallel", "E1-50|通常版": "e1-50-er-normal", "E1-51|パラレル版": "e1-51-pr-parallel", "E1-51|通常版": "e1-51-pr-normal", "E1-52|通常版": "e1-52-pr-normal", "E1-71|パラレル版": "e1-71-pr-parallel", "E1-71|通常版": "e1-71-pr-normal", "E1-72|パラレル版": "e1-72-pr-parallel", "E1-72|通常版": "e1-72-pr-normal", "E1-73|パラレル版": "e1-73-pr-parallel", "E1-73|通常版": "e1-73-pr-normal", "E1-74|パラレル版": "e1-74-pr-parallel", "E1-74|通常版": "e1-74-pr-normal", "E1-75|通常版": "e1-75-pr-normal", "E1-76|通常版": "e1-76-pr-normal", "E1-77|通常版": "e1-77-pr-normal", "E1-78|通常版": "e1-78-pr-normal", "E1-79|通常版": "e1-79-pr-normal", "E1-80|通常版": "e1-80-pr-normal", "E1-81|通常版": "e1-81-pr-normal", "E1-82|パラレル版": "e1-82-pr-parallel", "E1-82|通常版": "e1-82-pr-normal", "E2-01|通常版": "e2-01-pr-normal", "E2-02|通常版": "e2-02-pr-normal", "E2-03|通常版": "e2-03-pr-normal", "E2-18|パラレル版": "e2-18-er-parallel", "E2-18|通常版": "e2-18-er-normal", "E2-19|通常版": "e2-19-pr-normal", "E2-20|通常版": "e2-20-pr-normal", "E2-40|パラレル版": "e2-40-er-parallel", "E2-40|通常版": "e2-40-er-normal", "E2-41|パラレル版": "e2-41-er-parallel", "E2-41|通常版": "e2-41-er-normal", "E2-42|パラレル版": "e2-42-pr-parallel", "E2-42|通常版": "e2-42-pr-normal", "E2-43|パラレル版": "e2-43-pr-parallel", "E2-43|通常版": "e2-43-pr-normal", "E2-44|パラレル版": "e2-44-pr-parallel", "E2-44|通常版": "e2-44-pr-normal", "E2-45|パラレル版": "e2-45-pr-parallel", "E2-45|通常版": "e2-45-pr-normal", "E2-46|通常版": "e2-46-pr-normal", "E2-47|通常版": "e2-47-pr-normal", "E2-48|通常版": "e2-48-pr-normal", "E2-64|パラレル版": "e2-64-er-parallel", "E2-64|通常版": "e2-64-er-normal", "E2-65|パラレル版": "e2-65-er-parallel", "E2-65|通常版": "e2-65-er-normal", "E2-66|パラレル版": "e2-66-pr-parallel", "E2-66|通常版": "e2-66-pr-normal", "E2-67|パラレル版": "e2-67-pr-parallel", "E2-67|通常版": "e2-67-pr-normal", "E2-68|パラレル版": "e2-68-pr-parallel", "E2-68|通常版": "e2-68-pr-normal", "E2-69|パラレル版": "e2-69-pr-parallel", "E2-69|通常版": "e2-69-pr-normal", "E2-70|通常版": "e2-70-pr-normal", "E2-71|通常版": "e2-71-pr-normal", "E2-72|通常版": "e2-72-pr-normal", "E2-85|パラレル版": "e2-85-er-parallel", "E2-85|通常版": "e2-85-er-normal", "EP-001|": "ep-001-n", "EP-002|": "ep-002-pr", "EP-029|": "ep-029-r", "EP-030|": "ep-030-r", "EP-031|": "ep-031-r", "EP-032|": "ep-032-r", "EP-033|": "ep-033-r", "EP-034|": "ep-034-r", "EP-035|": "ep-035-r", "EP-036|": "ep-036-r", "EP-041|": "ep-041-r", "EP-042|": "ep-042-pr"};
  /* SLUG_MAP_END */

  /* ---------- 固定ナビ＋メニュー ---------- */
  var NAV = [
    { label: 'ホーム', href: 'index.html', icon: '⌂', match: ['index.html'] },
    { label: 'ランキング', href: 'index.html#prices', icon: '♛', match: ['top10-wave1.html', 'top10-wave2.html', 'tier.html', 'wave2.html'] },
    { label: '資産', href: 'collection.html', icon: '¥', match: ['collection.html'] },
    { label: '相場検索', href: 'allprices.html', icon: '⌕', match: ['allprices.html', 'cards.html'] }
  ];
  var MENU = [
    ['相場トップ10（総合）', 'index.html#prices'], ['第1弾トップ10', 'top10-wave1.html'],
    ['第2弾トップ10', 'top10-wave2.html'], ['第2弾 初動価格速報', 'wave2.html'],
    ['資産チェック・手取り計算', 'collection.html'], ['全カード相場一覧', 'allprices.html'],
    ['トレード用ティア表', 'tier.html'], ['カードリスト', 'cards.html'],
    ['設置店（全国）', 'stores.html'], ['プロモ情報', 'promo.html'],
    ['相場の読み方', 'guide.html'], ['週次コラム・分析', 'column.html'],
    ['発送ガイド', 'ship.html'], ['保管ガイド', 'care.html'],
    ['配列の仕組み', 'system.html'], ['運営者情報・情報提供', 'about.html'],
    ['プライバシー', 'privacy.html']
  ];

  function buildNav() {
    if (document.querySelector('.bottom-nav')) return;
    var nav = document.createElement('nav');
    nav.className = 'bottom-nav';
    nav.setAttribute('aria-label', '主要ページ移動');
    NAV.forEach(function (item) {
      var a = document.createElement('a');
      a.href = prefix + item.href;
      a.className = 'bottom-nav-item' + (item.match.indexOf(file) !== -1 ? ' is-active' : '');
      if (item.match.indexOf(file) !== -1) a.setAttribute('aria-current', 'page');
      a.innerHTML = '<span class="bn-icon" aria-hidden="true"></span><span class="bn-label"></span>';
      a.querySelector('.bn-icon').textContent = item.icon;
      a.querySelector('.bn-label').textContent = item.label;
      nav.appendChild(a);
    });
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bottom-nav-item';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="bn-icon" aria-hidden="true">☰</span><span class="bn-label">メニュー</span>';
    nav.appendChild(btn);

    var sheet = document.createElement('div');
    sheet.className = 'menu-sheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-label', '全ページ一覧');
    sheet.hidden = true;
    var inner = '<div class="menu-sheet-head"><strong>メニュー</strong>' +
      '<button type="button" class="menu-close" aria-label="メニューを閉じる">✕</button></div><ul>';
    MENU.forEach(function (m) {
      var cur = m[1].split('#')[0] === file;
      inner += '<li><a href="' + prefix + m[1] + '"' + (cur ? ' class="is-active" aria-current="page"' : '') + '>' + m[0] + '</a></li>';
    });
    sheet.innerHTML = inner + '</ul>';
    var backdrop = document.createElement('div');
    backdrop.className = 'menu-backdrop';
    backdrop.hidden = true;

    function close() {
      sheet.hidden = true; backdrop.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    }
    btn.addEventListener('click', function () {
      var open = sheet.hidden;
      sheet.hidden = !open; backdrop.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open) sheet.querySelector('.menu-close').focus();
    });
    sheet.querySelector('.menu-close').addEventListener('click', close);
    backdrop.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    document.body.appendChild(backdrop);
    document.body.appendChild(sheet);
    document.body.appendChild(nav);
    document.body.classList.add('has-bottom-nav');
  }

  /* ---------- 検索状態の保持＋0件表示 ---------- */
  var SEARCH_PAGES = {
    'allprices.html': { input: 'allprice-search', select: 'allprice-rarity', rows: '.allprice-table tbody tr' },
    'cards.html': { input: 'card-search', select: 'rarity-filter', rows: '.card-table tbody tr' },
    'collection.html': { input: 'ckSearch', filters: '.ck-filter', rows: '.ck-row' }
  };

  function setupSearchState() {
    var conf = SEARCH_PAGES[file];
    if (!conf) return;
    var input = document.getElementById(conf.input);
    if (!input) return;
    var select = conf.select ? document.getElementById(conf.select) : null;
    var key = 'aikatsu-search-state:' + file;

    var empty = document.createElement('div');
    empty.className = 'no-result';
    empty.hidden = true;
    empty.innerHTML = '<p>条件に合うカードがありませんでした。</p>' +
      '<button type="button" class="no-result-clear">検索条件を解除する</button>';
    var anchor = input.closest('.filters') || input.parentNode;
    anchor.parentNode.insertBefore(empty, anchor.nextSibling);

    function visibleCount() {
      var n = 0;
      document.querySelectorAll(conf.rows).forEach(function (r) {
        if (r.style.display !== 'none') n++;
      });
      return n;
    }
    function refreshEmpty() { empty.hidden = visibleCount() !== 0; }
    function currentFilter() {
      if (!conf.filters) return null;
      var active = document.querySelector(conf.filters + '.active');
      return active ? active.getAttribute('data-filter') : 'all';
    }
    function save() {
      try {
        sessionStorage.setItem(key, JSON.stringify({
          q: input.value, sel: select ? select.value : null,
          filter: currentFilter(), y: window.scrollY
        }));
      } catch (e) {}
    }
    function clearAll() {
      input.value = '';
      if (select) select.value = '';
      if (conf.filters) {
        var all = document.querySelector(conf.filters + '[data-filter="all"]');
        if (all) all.click();
      }
      input.dispatchEvent(new Event('input', { bubbles: true }));
      if (select) select.dispatchEvent(new Event('change', { bubbles: true }));
      try { sessionStorage.removeItem(key); } catch (e) {}
      refreshEmpty();
      input.focus();
    }
    empty.querySelector('.no-result-clear').addEventListener('click', clearAll);

    input.addEventListener('input', function () { save(); refreshEmpty(); });
    if (select) select.addEventListener('change', function () { save(); refreshEmpty(); });
    if (conf.filters) {
      document.querySelectorAll(conf.filters).forEach(function (b) {
        b.addEventListener('click', function () { save(); refreshEmpty(); });
      });
    }
    var scrollTimer = null;
    window.addEventListener('scroll', function () {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(save, 200);
    }, { passive: true });
    window.addEventListener('pagehide', save);

    /* 復元（個別ページから戻ったとき等） */
    var saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch (e) {}
    if (saved && (saved.q || saved.sel || (saved.filter && saved.filter !== 'all'))) {
      input.value = saved.q || '';
      if (select && saved.sel) select.value = saved.sel;
      if (conf.filters && saved.filter && saved.filter !== 'all') {
        var target = document.querySelector(conf.filters + '[data-filter="' + saved.filter + '"]');
        if (target) target.click();
      }
      input.dispatchEvent(new Event('input', { bubbles: true }));
      if (select) select.dispatchEvent(new Event('change', { bubbles: true }));
      if (saved.y) {
        setTimeout(function () { window.scrollTo(0, saved.y); }, 60);
      }
    }
    refreshEmpty();
  }

  /* ---------- 相場一覧：行タップで個別ページへ ---------- */
  function setupRowTap() {
    document.querySelectorAll('.allprice-table tbody tr').forEach(function (row) {
      var link = row.querySelector('a.card-link');
      if (!link) return;
      row.classList.add('row-tappable');
      row.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        location.href = link.href;
      });
    });
  }

  /* ---------- 資産チェック：名前→個別ページ、バー→手取り設定 ---------- */
  function setupCollection() {
    if (file !== 'collection.html') return;
    if (typeof PRICE_DATA !== 'undefined') {
      document.querySelectorAll('.ck-row').forEach(function (row, i) {
        var c = PRICE_DATA[i];
        var nameEl = row.querySelector('.ck-name');
        if (!c || !nameEl || nameEl.querySelector('a')) return;
        var slug = SLUG_MAP[c.code + '|' + (c.ver ? c.ver + '版' : '')];
        if (!slug) return;
        var a = document.createElement('a');
        a.className = 'card-link';
        a.href = 'card/' + slug + '.html';
        a.textContent = nameEl.textContent;
        nameEl.textContent = '';
        nameEl.appendChild(a);
      });
    }
    var bar = document.querySelector('.ck-summary');
    var cond = document.getElementById('ncCond');
    if (bar && cond && !bar.querySelector('.ck-cond-link')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ck-reset ck-cond-link';
      btn.textContent = '手取り設定';
      btn.addEventListener('click', function () {
        cond.open = true;
        document.getElementById('netcalc').scrollIntoView({ behavior: 'smooth', block: 'start' });
        var site = document.getElementById('ncSite');
        if (site) setTimeout(function () { site.focus({ preventScroll: true }); }, 450);
      });
      bar.appendChild(btn);
    }
  }

  buildNav();
  setupSearchState();
  setupRowTap();
  setupCollection();
})();
