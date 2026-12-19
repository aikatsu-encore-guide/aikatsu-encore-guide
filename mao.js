/* MAO ナビゲーター（2026-12-19実装）
   相場レポート／コレクション診断／個別ページのひとこと／状態別案内。
   数値はすべてページ内の実データ（トップ10表・PRICE_DATA・個別ページ表示）
   から生成する。架空の金額・変動は出さない。所持データは端末外へ送らない。 */
(function () {
  'use strict';
  var path = location.pathname;
  var file = path.split('/').pop() || 'index.html';
  var inCard = /\/card\//.test(path);
  var prefix = inCard || /\/column\//.test(path) ? '../' : '';
  var ANIM_KEY = 'mao-anim-v1';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var animOn;
  try {
    var saved = localStorage.getItem(ANIM_KEY);
    animOn = saved === null ? !reduced : saved === 'on';
  } catch (e) { animOn = !reduced; }

  function yen(n) { return n.toLocaleString('ja-JP') + '円'; }
  function num(s) { var m = String(s || '').replace(/,/g, '').match(/-?\d+/); return m ? parseInt(m[0], 10) : null; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- MAOウィジェット（1ページ1体だけアニメーション） ---------- */
  var active = null; // {root, imgs, timer, visible, reactUntil}
  function buildMao(title) {
    var box = document.createElement('div');
    box.className = 'mao-widget';
    box.innerHTML =
      '<div class="mao-fig" aria-hidden="true">' +
      '<img class="mao-img mao-base" src="' + prefix + 'img/mao-base.webp" alt="" width="192" height="240" loading="lazy" decoding="async">' +
      '<img class="mao-img mao-alt" alt="" width="192" height="240" decoding="async">' +
      '<img class="mao-sprite" alt="" width="2640" height="220" decoding="async">' +
      '</div>' +
      '<div class="mao-body"><p class="mao-title">' + esc(title) + '</p>' +
      '<div class="mao-text"></div>' +
      '<p class="mao-meta"></p>' +
      '<button type="button" class="mao-anim-toggle" aria-pressed="' + (animOn ? 'true' : 'false') + '">' +
      (animOn ? 'MAOのアニメーションを停止' : 'MAOのアニメーションを再生') + '</button></div>';
    var fig = box.querySelector('.mao-fig');
    var base = box.querySelector('.mao-base');
    var alt = box.querySelector('.mao-alt');
    var sprite = box.querySelector('.mao-sprite');
    var state = { root: box, base: base, alt: alt, visible: false, timer: null, busyUntil: 0, raf: 0 };
    if (!active) active = state;
    /* 差分は全て同一キャンバス・同一クロップ（v5素材を共通座標で合成）。
       切替先をプリロード＋デコードしてから重ねるので、空白・ちらつき・
       顔の拡大や位置ずれが起きない。基本画像は常時下に残す。 */
    var cache = {};
    function preload(src) {
      if (!cache[src]) {
        cache[src] = new Promise(function (resolve) {
          var im = new Image();
          im.onload = function () {
            if (im.decode) im.decode().then(resolve, resolve); else resolve();
          };
          im.onerror = resolve;
          im.src = src;
        });
      }
      return cache[src];
    }
    function show(name, ms) {
      if (!animOn || active !== state) return;
      var src = prefix + 'img/mao-' + name + '.webp';
      state.busyUntil = Date.now() + ms;
      preload(src).then(function () {
        if (!animOn || active !== state || Date.now() >= state.busyUntil) return;
        if (alt.getAttribute('src') !== src) alt.src = src;
        alt.classList.add('is-on');
        setTimeout(function () {
          if (Date.now() >= state.busyUntil - 20) alt.classList.remove('is-on');
        }, Math.max(0, state.busyUntil - Date.now()));
      });
    }
    /* ハート形成：v5 motion_00〜40 の連続フレーム（15枚スプライト）を
       順再生→笑顔保持→逆再生で基本姿勢へ戻す。顔座標は全フレーム共通。 */
    var FRAMES = 15;
    function heart(holdName, holdMs) {
      if (!animOn || active !== state || Date.now() < state.busyUntil) return;
      var src = prefix + 'img/mao-heart-sprite.webp';
      var total = 55 * (FRAMES - 1) * 2 + (holdMs || 700);
      state.busyUntil = Date.now() + total;
      preload(src).then(function () {
        if (!animOn || active !== state || !state.visible || document.hidden) { state.busyUntil = 0; return; }
        if (sprite.getAttribute('src') !== src) sprite.src = src;
        var start = performance.now();
        var hold = holdMs || 700;
        var leg = 55 * (FRAMES - 1);
        function tick(now) {
          if (!animOn || active !== state) { sprite.classList.remove('is-on'); return; }
          var t = now - start;
          if (t < leg) {
            alt.classList.remove('is-on');
            sprite.style.transform = 'translateX(' + (-Math.min(FRAMES - 1, Math.floor(t / 55)) * (100 / FRAMES)) + '%)';
            sprite.classList.add('is-on');
          } else if (t < leg + hold) {
            sprite.classList.remove('is-on');
            var hsrc = prefix + 'img/mao-' + (holdName || 'smile') + '.webp';
            if (alt.getAttribute('src') !== hsrc) alt.src = hsrc;
            alt.classList.add('is-on');
          } else if (t < leg * 2 + hold) {
            alt.classList.remove('is-on');
            var back = Math.floor((t - leg - hold) / 55);
            sprite.style.transform = 'translateX(' + (-Math.max(0, FRAMES - 1 - back) * (100 / FRAMES)) + '%)';
            sprite.classList.add('is-on');
          } else {
            sprite.classList.remove('is-on');
            sprite.style.transform = 'translateX(0)';
            state.busyUntil = 0;
            return;
          }
          state.raf = requestAnimationFrame(tick);
        }
        state.raf = requestAnimationFrame(tick);
      });
    }
    state.react = function (name, ms) {
      if (name === 'wink') show('wink', ms || 700);
      else heart('smile', ms || 700);
    };
    state.stopAll = function () {
      cancelAnimationFrame(state.raf);
      alt.classList.remove('is-on');
      sprite.classList.remove('is-on');
      sprite.style.transform = 'translateX(0)';
      state.busyUntil = 0;
    };
    function blinkLoop() {
      clearTimeout(state.timer);
      if (!animOn || active !== state) return;
      state.timer = setTimeout(function () {
        if (state.visible && !document.hidden && Date.now() >= state.busyUntil) show('blink', 150);
        blinkLoop();
      }, 4000 + Math.random() * 4000);
    }
    state.startBlink = blinkLoop;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        state.visible = es[0].isIntersecting;
      }, { threshold: 0.2 }).observe(fig);
    } else { state.visible = true; }
    box.querySelector('.mao-anim-toggle').addEventListener('click', function () {
      animOn = !animOn;
      try { localStorage.setItem(ANIM_KEY, animOn ? 'on' : 'off'); } catch (e) {}
      document.querySelectorAll('.mao-anim-toggle').forEach(function (b) {
        b.textContent = animOn ? 'MAOのアニメーションを停止' : 'MAOのアニメーションを再生';
        b.setAttribute('aria-pressed', animOn ? 'true' : 'false');
      });
      if (!animOn) { state.stopAll(); clearTimeout(state.timer); }
      else { blinkLoop(); state.react('smile', 700); }
    });
    return { box: box, text: box.querySelector('.mao-text'), meta: box.querySelector('.mao-meta'), state: state };
  }
  function firstShow(state) {
    state.startBlink();
    var once = false;
    try { once = sessionStorage.getItem('mao-first-shown') === '1'; } catch (e) {}
    if (once || !animOn) return;
    /* 表示領域内に現れた初回のみハート動作（画面外では再生しない） */
    var fig = state.root.querySelector('.mao-fig');
    function go() {
      try { sessionStorage.setItem('mao-first-shown', '1'); } catch (e) {}
      setTimeout(function () { state.react('smile', 900); }, 350);
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { io.disconnect(); go(); }
      }, { threshold: 0.35 });
      io.observe(fig);
    } else { go(); }
  }

  /* ---------- トップ：MAOの相場レポート（トップ10表から生成） ---------- */
  function topReport() {
    var section = document.getElementById('prices');
    if (!section || document.querySelector('.mao-report')) return;
    var rows = [];
    section.querySelectorAll('table tbody tr').forEach(function (tr) {
      var td = tr.querySelectorAll('td');
      if (td.length < 10) return;
      var link = td[2].querySelector('a');
      rows.push({
        rank: num(td[0].textContent), code: td[1].textContent.trim(),
        name: td[2].textContent.trim(), href: link ? link.getAttribute('href') : null,
        ver: td[4].textContent.trim(), price: num(td[5].textContent),
        count: num(td[6].textContent), change: num(td[7].textContent),
        rankChange: td[8].textContent.trim(), note: td[9].textContent.trim()
      });
    });
    if (!rows.length) return;
    var surveyNote = '';
    section.querySelectorAll('p.note').forEach(function (p) {
      if (!surveyNote && /調査日/.test(p.textContent)) surveyNote = p.textContent.trim();
    });
    var surveyDate = (surveyNote.match(/(\d+月\d+日\d+時台)/) || [])[1] || '';
    // 選定：実績3件以上の明確な変動 → 順位上昇 → 1位と弾の傾向
    var pick = null, text = '';
    var movers = rows.filter(function (r) { return r.count >= 3 && r.change; })
      .sort(function (a, b) { return Math.abs(b.change) - Math.abs(a.change); });
    if (movers.length && Math.abs(movers[0].change) >= 500) {
      pick = movers[0];
      text = pick.name + '（' + pick.ver + '版）は前回の集計から' + yen(Math.abs(pick.change)) +
        (pick.change > 0 ? '上がって' : '下がって') + yen(pick.price) + 'だよ。売却実績は' + pick.count + '件。詳しい推移も確認してね。';
    } else {
      var risers = rows.filter(function (r) { return /↑/.test(r.rankChange); });
      if (risers.length) {
        pick = risers[0];
        text = pick.name + '（' + pick.ver + '版）が' + pick.rank + '位に入ったよ。平均は' + yen(pick.price) +
          '、売却実績は' + pick.count + '件' + (pick.count <= 2 ? 'で、まだ参考値だよ' : '') + '。';
      } else {
        pick = rows[0];
        var wave2 = rows.filter(function (r) { return /^E2-/.test(r.code); }).length;
        text = pick.name + '（' + pick.ver + '版）は今回も総合1位で' + yen(pick.price) + 'だよ。' +
          (wave2 >= 5 ? 'トップ10のうち' + wave2 + '枚が第2弾のカードだよ。' : '上位の顔ぶれは前回と変わっていないよ。');
      }
    }
    var w = buildMao('MAOの相場レポート');
    w.box.classList.add('mao-report');
    w.text.innerHTML = '<p>' + esc(text) + '</p>';
    w.meta.innerHTML = (surveyDate ? esc(surveyDate) + 'の総合トップ10集計より。' : '総合トップ10の集計より。') +
      (pick.href ? ' <a href="' + esc(pick.href) + '">' + esc(pick.name) + 'の個別ページへ</a>' : '');
    section.parentNode.insertBefore(w.box, section);
    firstShow(w.state);
  }

  /* ---------- 資産チェック：コレクション診断 ---------- */
  function collectionDiagnosis() {
    if (file !== 'collection.html' || typeof PRICE_DATA === 'undefined') return;
    var anchor = document.getElementById('ckHeld');
    if (!anchor || document.querySelector('.mao-diagnosis')) return;
    var w = buildMao('MAOのコレクション診断');
    w.box.classList.add('mao-diagnosis');
    w.text.innerHTML = '<p class="mao-diag-line" aria-live="polite"></p>' +
      '<details class="mao-diag-details"><summary>詳しく見る</summary><div class="mao-diag-body"></div></details>';
    anchor.parentNode.insertBefore(w.box, anchor.nextSibling);
    var line = w.text.querySelector('.mao-diag-line');
    var body = w.text.querySelector('.mao-diag-body');
    var details = w.text.querySelector('.mao-diag-details');
    details.addEventListener('toggle', function () { if (details.open) w.state.react('smile', 700); });

    function slugHref(c) {
      var row = document.querySelectorAll('.ck-row')[PRICE_DATA.indexOf(c)];
      var a = row && row.querySelector('.ck-name a');
      return a ? a.getAttribute('href') : null;
    }
    function render() {
      var heldNow = (typeof held !== 'undefined' && held) || {};
      var items = [];
      PRICE_DATA.forEach(function (c) {
        var q = heldNow[c.code + '|' + c.ver] || 0;
        if (q > 0) items.push({ c: c, q: q, value: c.price * q });
      });
      if (!items.length) {
        line.textContent = '持っているカードの枚数を入れて、資産額を確認してみてね。';
        body.innerHTML = '<p>入力すると、単価が一番高いカードや、パラレル版が評価額に占める割合をここで診断するよ。</p>';
        w.meta.textContent = '入力内容はこの端末の中だけに保存されます。';
        return;
      }
      var totalQty = items.reduce(function (s, i) { return s + i.q; }, 0);
      var totalEl = document.getElementById('ckTotal');
      var totalText = totalEl ? totalEl.textContent : '';
      var topUnit = items.slice().sort(function (a, b) { return b.c.price - a.c.price; })[0];
      var topValue = items.slice().sort(function (a, b) { return b.value - a.value; })[0];
      var totalValue = items.reduce(function (s, i) { return s + i.value; }, 0);
      var parallelValue = items.filter(function (i) { return i.c.ver === 'パラレル'; })
        .reduce(function (s, i) { return s + i.value; }, 0);
      var byRarity = {};
      items.forEach(function (i) { byRarity[i.c.rarity] = (byRarity[i.c.rarity] || 0) + i.value; });
      var rarityText = Object.keys(byRarity).sort().map(function (r) {
        return r + ' ' + Math.round(byRarity[r] / totalValue * 100) + '%';
      }).join('／');
      function nameOf(i) { return i.c.name + (i.c.ver ? '（' + i.c.ver + '版）' : ''); }
      var href = slugHref(topUnit.c);
      line.innerHTML = 'あなたのコレクションで単価が一番高いのは' +
        (href ? '<a href="' + esc(href) + '">' + esc(nameOf(topUnit)) + '</a>' : esc(nameOf(topUnit))) +
        'で、' + yen(topUnit.c.price) + 'だよ。';
      body.innerHTML =
        '<ul class="plain">' +
        '<li>資産額（既存の計算結果）：<strong>' + esc(totalText) + '</strong>／' + items.length + '種・' + totalQty + '枚</li>' +
        '<li>単価最高額：' + esc(nameOf(topUnit)) + ' ' + yen(topUnit.c.price) + '</li>' +
        '<li>最大資産寄与：' + esc(nameOf(topValue)) + '（単価' + yen(topValue.c.price) + '×' + topValue.q + '枚＝' + yen(topValue.value) + '）</li>' +
        '<li>パラレル版は所持カードの評価額の' + Math.round(parallelValue / totalValue * 100) + '%を占めているよ（分母は評価額）。</li>' +
        '<li>レアリティ別構成（評価額ベース）：' + esc(rarityText) + '</li>' +
        '<li>前日比評価額：比較データがまだありません。</li>' +
        '</ul>' +
        '<p class="note">これは売却実績の平均による評価額で、売却益や確定利益ではありません。手取り額とは分けて見てね。</p>';
      var dateEl = document.getElementById('ckDataDate');
      w.meta.textContent = (dateEl ? dateEl.textContent + '。' : '') + '入力内容はこの端末の中だけに保存されます。';
    }
    render();
    var lastReact = 0;
    document.addEventListener('click', function (e) {
      if (e.target.closest('.ck-btn') || e.target.closest('#ckReset')) {
        setTimeout(render, 30);
        var now = Date.now();
        if (now - lastReact > 900) { lastReact = now; w.state.react('smile', 600); }
      }
    });
    document.addEventListener('change', function (e) {
      if (e.target.closest('.ck-qty')) setTimeout(render, 30);
    });
    firstShow(w.state);
  }

  /* ---------- カード個別ページ：MAOのひとこと ---------- */
  function cardOneLiner() {
    if (!inCard) return;
    var priceEl = document.querySelector('.card-price');
    var h3 = null;
    document.querySelectorAll('h3').forEach(function (h) {
      if (!h3 && /位置づけ/.test(h.textContent)) h3 = h;
    });
    if (!priceEl || !h3 || document.querySelector('.mao-oneliner')) return;
    var bodyText = document.body.textContent;
    var count = num((bodyText.match(/売却済み単品の実績(\d+)件/) || [])[1]);
    var ver = (document.querySelector('.card-ver') || {}).textContent || '';
    var price = num(priceEl.textContent.replace(/.*相場/, ''));
    var median = null;
    document.querySelectorAll('.dist-box').forEach(function (b) {
      if (/中央値/.test(b.textContent)) median = num(b.textContent);
    });
    var text = '';
    if (count !== null && count <= 2) {
      text = '実績が' + count + '件のため、今回の価格は参考値だよ。新しい売却で大きく動くことがあるから、売買の前に実績の件数も見てね。';
    } else if (/パラレル/.test(ver)) {
      text = '同じカード番号でも、通常版とパラレル版で相場が大きく違うよ。売買する前に、カードの版を確認してね。';
    } else if (price && median && price !== median) {
      text = '最新平均' + yen(price) + 'は、記録済み全実績の中央値' + yen(median) + 'より' +
        yen(Math.abs(price - median)) + (price > median ? '高い' : '低い') + 'よ。平均と中央値は母集団が違うから、両方見ると読みやすいよ。';
    } else if (count !== null) {
      text = '売却実績は' + count + '件あるよ。平均価格の土台は比較的そろっているけど、新しい売却で少しずつ動くよ。';
    }
    if (!text) return;
    var w = buildMao('MAOのひとこと');
    w.box.classList.add('mao-oneliner');
    w.text.innerHTML = '<p>' + esc(text) + '</p>';
    w.meta.innerHTML = '集計方法は<a href="../guide.html">相場の読み方</a>へ。';
    h3.parentNode.insertBefore(w.box, h3);
    firstShow(w.state);
  }

  /* ---------- 状態別案内 ---------- */
  function guides() {
    if (file === 'stores.html') {
      var dismissed = false;
      try { dismissed = localStorage.getItem('mao-guide-stores') === 'closed'; } catch (e) {}
      var tileMap = document.querySelector('.tile-map, .pref-tiles, [class*="tile"]');
      if (!dismissed && tileMap && !document.querySelector('.mao-guide')) {
        var g = document.createElement('p');
        g.className = 'mao-guide';
        g.innerHTML = 'MAO：都道府県を選ぶと店舗一覧が見られるよ。' +
          '<button type="button" class="mao-guide-close" aria-label="案内を閉じる">閉じる</button>';
        tileMap.parentNode.insertBefore(g, tileMap);
        g.querySelector('.mao-guide-close').addEventListener('click', function () {
          try { localStorage.setItem('mao-guide-stores', 'closed'); } catch (e) {}
          g.remove();
        });
      }
    }
    // 検索0件（nav.jsの.no-resultにMAOの一文を添える）
    if (file === 'allprices.html' || file === 'collection.html' || file === 'cards.html') {
      var obs = new MutationObserver(function () {
        var empty = document.querySelector('.no-result');
        if (empty && !empty.querySelector('.mao-guide-line')) {
          var p = document.createElement('p');
          p.className = 'mao-guide-line';
          p.textContent = 'MAO：カード番号や短い名前で探してみてね。';
          empty.insertBefore(p, empty.firstChild);
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  /* ---------- 週次コラム：バナー導入 ---------- */
  function columnBanner() {
    if (file !== 'column.html' || document.querySelector('.mao-banner')) return;
    var wrap = document.querySelector('.wrap');
    if (!wrap) return;
    var img = document.createElement('img');
    img.className = 'mao-banner';
    img.src = 'img/mao-banner.webp';
    img.alt = 'アイカツ！アンコール 相場・資産チェック（非公式ファンサイト）';
    img.width = 1000; img.height = 409; img.loading = 'lazy'; img.decoding = 'async';
    wrap.insertBefore(img, wrap.firstChild);
  }

  document.addEventListener('visibilitychange', function () {
    if (active && document.hidden) { active.stopAll(); }
  });

  topReport();
  collectionDiagnosis();
  cardOneLiner();
  guides();
  columnBanner();
})();
