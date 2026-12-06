(function () {
  'use strict';
  var body = document.body;
  if (!body) return;
  var page = String(body.dataset.pageId || '');
  if (['proposte', 'storico', 'laboratorio-tecnico', 'backtest-roi'].indexOf(page) < 0) return;
  document.documentElement.classList.add('cc-algorithm-migrated', 'cc-primary-migrated');

  var icons = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2 12h2M20 12h2M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8v10h-6v-6H9v6H3Z"/></svg>',
    dots: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="1.5"/><circle cx="12" cy="6" r="1.5"/><circle cx="18" cy="6" r="1.5"/><circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/><circle cx="6" cy="18" r="1.5"/><circle cx="12" cy="18" r="1.5"/><circle cx="18" cy="18" r="1.5"/></svg>',
    flask: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/></svg>',
    oracle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Zm-4 6 4-2 4 2-4 2Zm0 0v5l4 2 4-2V9"/></svg>',
    privacy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 4.7 2.8 8.3 7 10 4.2-1.7 7-5.3 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-5"/></svg>'
  };
  var titleMap = { proposte: 'Sestine consigliate', storico: 'Storico estrazioni', 'laboratorio-tecnico': 'Metodo e dati', 'backtest-roi': 'Backtest ROI' };

  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function fetchJson(url, fallback) { return fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : fallback; }).catch(function () { return fallback; }); }
  function balls(values) { return (values||[]).slice(0,6).map(function (n) { return '<span class="cca-ball">'+esc(n)+'</span>'; }).join(''); }
  function chrome() {
    return '<header class="cca-topbar"><button class="cca-icon-btn" data-back aria-label="Indietro">'+icons.back+'</button><div class="cca-titlebar">'+titleMap[page]+'</div><button class="cca-icon-btn is-theme-disabled" data-theme disabled aria-label="Cambio tema (temporaneamente disabilitato)">'+icons.sun+'</button></header>'+
      '<nav class="cca-bottom-nav" aria-label="Navigazione principale">'+[
        ['Home','/#/home','home'],['Algoritmi','/pages/algoritmi/','dots'],['Laboratorio','/#/laboratorio','flask'],['Oracolo','/pages/oracle/','oracle'],['Privacy','/pages/privacy-policy/','privacy']
      ].map(function(i){return '<a class="cca-nav-item'+(i[2]==='flask'?' is-active':'')+'" href="'+i[1]+'">'+icons[i[2]]+'<span>'+i[0]+'</span></a>';}).join('')+'</nav>';
  }
  function mount(content) {
    body.innerHTML='<div class="cca-app">'+chrome()+'<main class="cca-page cca-primary-page">'+content+'</main></div>';
    var back=body.querySelector('[data-back]'); back.addEventListener('click',function(){history.length>1?history.back():location.assign('/');});
    body.querySelector('[data-theme]').addEventListener('click',function(){var n=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=n;try{localStorage.setItem('cc-app-theme',n);localStorage.setItem('cc-theme',n);}catch(_){}});
    document.documentElement.dataset.theme='dark'; // tema chiaro temporaneamente disabilitato
    document.documentElement.classList.add('cc-ui-ready');
  }
  function filters() { return '<div class="cca-filters" data-filters><button class="cca-filter is-active" data-family="all">Tutti</button><button class="cca-filter" data-family="statistica">Statistici</button><button class="cca-filter" data-family="neurale">AI & ML</button><button class="cca-filter" data-family="ibrido">Ibridi</button><button class="cca-filter" data-family="generativi">Generativi</button></div>'; }
  function bindFilters(selector) { body.querySelectorAll('[data-filters] [data-family]').forEach(function(btn){btn.addEventListener('click',function(){body.querySelectorAll('[data-filters] [data-family]').forEach(function(x){x.classList.toggle('is-active',x===btn);});body.querySelectorAll(selector).forEach(function(row){row.hidden=btn.dataset.family!=='all'&&row.dataset.family!==btn.dataset.family;});});}); }

  // Dati gia' pronti dal server (admin/output_builder): qui si inseriscono e basta.
  function trendHtml(t) {
    if (!t) return '';
    return '<span class="cc-trend-badges"><span class="cc-trend-badge ' + esc(t.score_tone) + '" title="Variazione del punteggio rispetto al concorso precedente">' + esc(t.score_text) + '</span><span class="cc-trend-badge ' + esc(t.position_tone) + '" title="Posti guadagnati o persi rispetto al concorso precedente">' + esc(t.position_text) + '</span></span>';
  }

  function proposalsPage() {
    fetchJson('../../data/precomputed/proposals.json', {}).then(function (data) {
      var contest = data.next || {}, rows = data.rows || [];
      var content = '<section class="cca-card cca-primary-hero"><div><span class="cca-eyebrow">Prossimo concorso</span><h1>#' + esc(contest.next_seq || '--') + '</h1><p>' + esc((contest.next_weekday || '') + ' ' + (contest.next_date || '') + ' · ' + (contest.next_time || '')) + '</p></div><div class="cca-orbit-mark" aria-hidden="true">6</div></section>' + filters() +
        '<section class="cca-proposal-list">' + rows.map(function (r) {
          var body = r.state === 'ok' ? balls(r.proposal) : '<span class="cca-proposal-empty">' + (r.state === 'unavailable' ? 'L’Oracolo è altrove, in questo momento' : 'Sigillata fino all’estrazione') + '</span>';
          return '<a class="cca-card cca-proposal-card" data-family="' + esc(r.family) + '" href="/' + esc(r.page) + '"><div class="cca-proposal-meta"><span>' + String(r.rank).padStart(2, '0') + '</span><div><h2>' + esc(r.title) + '</h2><small>' + esc(r.family) + '</small>' + trendHtml(r.trend) + '</div><strong>' + esc(r.value_text) + '</strong></div><div class="cca-proposal">' + body + '</div></a>';
        }).join('') + '</section>';
      mount(content); bindFilters('.cca-proposal-card');
    });
  }

  function historicPage() {
    var base = '../../data/precomputed/storico/';
    fetchJson(base + 'index.json', {}).then(function (idx) {
      var total = Number(idx.total || 0), pages = Number(idx.pages || 1), top = idx.top || [];
      var content = '<section class="cca-card cca-primary-hero"><div><span class="cca-eyebrow">Archivio completo</span><h1>' + total.toLocaleString('it-IT') + '</h1><p>Estrazioni ordinate dalla più recente</p></div><div class="cca-orbit-mark" aria-hidden="true">90</div></section><section class="cca-card cca-pad"><h2 class="cca-section-label">Numeri più frequenti</h2><div class="cca-ranked-balls">' + top.map(function (x) { return '<div><span class="cca-ball">' + esc(x.number) + '</span><small>' + esc(x.count) + ' presenze</small></div>'; }).join('') + '</div></section><div class="cca-history-tools"><input type="search" class="cca-search" data-search placeholder="Cerca data, concorso o numero" aria-label="Cerca nello storico"></div><section class="cca-history-list" data-list></section><div class="cca-pager"><button data-prev>Indietro</button><span data-page></span><button data-next>Avanti</button></div>';
      mount(content);
      var list = body.querySelector('[data-list]'), label = body.querySelector('[data-page]'), prev = body.querySelector('[data-prev]'), next = body.querySelector('[data-next]');
      var pageNo = 1, found = null, foundPage = 0, size = Number(idx.page_size || 30), searchRows = null, cache = {};
      function row(seq, date, nums) { return '<article class="cca-card cca-history-row"><div><strong>#' + esc(seq) + '</strong><small>' + esc(date) + '</small></div><div class="cca-proposal">' + balls(nums) + '</div></article>'; }
      function draw(items, shown, count) {
        list.innerHTML = items.join('') || '<p class="cca-proposal-empty">Nessun risultato</p>';
        label.textContent = 'Pagina ' + shown + ' / ' + Math.max(1, count);
        prev.disabled = shown <= 1; next.disabled = shown >= count;
      }
      function render() {
        if (found) {                                   // ricerca: file unico gia' pronto, solo filtro del testo cercato
          var count = Math.ceil(found.length / size);
          draw(found.slice((foundPage - 1) * size, foundPage * size).map(function (r) { return row(r[0], r[1], r.slice(2)); }), foundPage, count);
          return;
        }
        (cache[pageNo] ? Promise.resolve(cache[pageNo]) : fetchJson(base + 'page-' + pageNo + '.json', [])).then(function (rows) {
          cache[pageNo] = rows;
          draw(rows.map(function (r) { return row(r.seq, r.date, r.nums); }), pageNo, pages);
        });
      }
      body.querySelector('[data-search]').addEventListener('input', function (e) {
        var q = e.target.value.trim().toLowerCase();
        if (!q) { found = null; render(); return; }
        (searchRows ? Promise.resolve(searchRows) : fetchJson(base + 'search.json', [])).then(function (all) {
          searchRows = all;
          found = all.filter(function (r) { return r.join(' ').toLowerCase().indexOf(q) >= 0; });
          foundPage = 1; render();
        });
      });
      prev.addEventListener('click', function () { if (found) { if (foundPage > 1) foundPage--; } else if (pageNo > 1) pageNo--; render(); scrollTo(0, 0); });
      next.addEventListener('click', function () { if (found) { if (foundPage < Math.ceil(found.length / size)) foundPage++; } else if (pageNo < pages) pageNo++; render(); scrollTo(0, 0); });
      render();
    });
  }

  function laboratoryPage() {
    fetchJson('../../data/precomputed/laboratorio-tecnico.json', {}).then(function (lab) {
      var k = lab.kpi || {}, d = lab.documentation || {}, rk = d.ranking || {}, dt = d.data || {}, ev = d.evidence || {}, fm = d.formulas || {};
      function num(value) { return Number(value).toLocaleString('it-IT'); }
      function block(heading, inner) { return '<section class="cca-card cca-pad"><h2 class="cca-section-label">' + esc(heading) + '</h2>' + inner + '</section>'; }
      function formula(textValue) { return '<p><code>' + esc(textValue) + '</code></p>'; }
      if (!rk.formula) {
        mount('<section class="cca-card cca-primary-hero"><div><span class="cca-eyebrow">Base tecnica verificabile</span><h1>Metodo e dati</h1><p>Documentazione non disponibile al momento.</p></div></section>');
        return;
      }
      var content =
        '<section class="cca-card cca-primary-hero"><div><span class="cca-eyebrow">Base tecnica verificabile</span><h1>Metodo e dati</h1><p>Come nascono classifica e indici, da quali dati e con quali limiti.</p></div><div class="cca-orbit-mark" aria-hidden="true">' + esc(lab.active_algorithms_count || '') + '</div></section>' +
        '<section class="cca-lab-kpis"><div class="cca-card"><strong>' + esc(k.algoritmi_documentati) + '</strong><span>Algoritmi documentati</span></div><div class="cca-card"><strong>' + esc(k.storico_analizzato_anni) + '</strong><span>Anni analizzati</span></div><div class="cca-card"><strong>' + esc(k.famiglie_modelli) + '</strong><span>Famiglie</span></div></section>' +
        block('Come si legge la classifica', '<p>' + esc(rk.note || '') + '</p>' + formula(rk.formula) +
          '<ul>' + (rk.components || []).map(function (c) { return '<li><strong>' + esc(c.name) + '</strong> (' + Math.round(Number(c.weight) * 100) + '%): ' + esc(c.text) + '</li>'; }).join('') + '</ul>') +
        block('I dati', '<p>L\u2019archivio contiene <strong>' + num(dt.draws_count) + '</strong> estrazioni, dal ' + esc(dt.first_draw) + ' al ' + esc(dt.last_draw) + ' (ultimo concorso: n. ' + esc(dt.last_contest) + '). Fonte: ' + esc(dt.source) + ', aggiornata ' + esc(dt.update) + '.</p>') +
        block('Gli indici dei mercati', '<p>CAX misura gli algoritmi e CNX i numeri da 1 a 90. Si calcolano cos\u00ec:</p>' + formula(fm.cax) + formula(fm.cnx) + '<p><a href="/pages/mercati/">Vai ai mercati CAX / CNX</a></p>') +
        block('Cosa dicono i risultati', '<p>' + esc(ev.summary || '') + '</p>') +
        block('Limiti', '<ul>' + (d.limits || []).map(function (item) { return '<li>' + esc(item) + '</li>'; }).join('') + '</ul>') +
        '<p style="margin:16px 0 0"><a class="cc-link" href="/pages/algoritmi/">Vai agli algoritmi \u2192</a></p>';
      mount(content);
    });
  }
  function roiBacktestPage() {
    fetchJson('../../data/precomputed/roi-backtest.json', {}).then(function (data) {
      var rows = data.rows || [], cat = data.category_counts || {}, jackpot = data.jackpot_events || [];
      var content =
        '<section class="cca-card cca-primary-hero"><div><span class="cca-eyebrow">Ultimi ' + Math.round((data.period_days || 365) / 30) + ' mesi</span><h1>Backtest ROI</h1><p>Simulazione: 1 colonna (1&euro;) a concorso per ogni algoritmo attivo.</p></div><div class="cca-orbit-mark" aria-hidden="true">' + esc(data.contests_covered || '--') + '</div></section>' +
        '<section class="cca-lab-kpis"><div class="cca-card"><strong>&euro;' + Number(data.total_cost_eur || 0).toLocaleString('it-IT', {maximumFractionDigits: 2}) + '</strong><span>Speso stimato</span></div><div class="cca-card"><strong>&euro;' + Number(data.total_estimated_prize_eur || 0).toLocaleString('it-IT', {maximumFractionDigits: 2}) + '</strong><span>Vinto stimato</span></div><div class="cca-card"><strong>' + Number(data.roi_pct || 0).toLocaleString('it-IT', {maximumFractionDigits: 1}) + '%</strong><span>ROI</span></div></section>' +
        '<section class="cca-card cca-pad"><h2 class="cca-section-label">Distribuzione punti (&ge;2)</h2><div class="cca-ranked-balls">' + [2, 3, 4, 5, 6].map(function (k) { return '<div><span class="cca-ball">' + k + '</span><small>' + (cat[k] || 0) + ((cat[k] || 0) === 1 ? ' volta' : ' volte') + '</small></div>'; }).join('') + '</div>' +
        (jackpot.length ? '<p style="margin-top:12px;color:var(--text-muted)">Attenzione: ' + jackpot.length + ' evento/i a 6 punti nel periodo, escluso/i dal vinto stimato (jackpot troppo variabile per una media).</p>' : '') +
        '<p style="margin-top:12px;color:var(--text-muted)">' + esc(data.prize_table_note || '') + '</p></section>' +
        '<section class="cca-history-list">' + rows.slice().reverse().slice(0, 60).map(function (r) { return '<article class="cca-card cca-history-row"><div><strong>#' + esc(r.seq) + '</strong><small>' + esc(r.date) + '</small></div><div><span>hit medio ' + esc(r.avg_hits) + '</span> &middot; <span>speso &euro;' + esc(r.cost) + '</span> &middot; <span>vinto &euro;' + esc(r.estimated_prize) + '</span></div></article>'; }).join('') + '</section>';
      mount(content);
    });
  }
  if(page==='proposte')proposalsPage(); else if(page==='storico')historicPage(); else if(page==='backtest-roi')roiBacktestPage(); else laboratoryPage();
})();
