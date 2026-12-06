(function () {
  'use strict';


  var body = document.body;
  if (!body) return;
  var pageId = String(body.dataset.pageId || '').toLowerCase();
  if (pageId !== 'algoritmi' && pageId !== 'algsheet') return;

  document.documentElement.classList.add('cc-algorithm-migrated');

  var icons = {
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/></svg>',
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-8 9 8v10h-6v-6H9v6H3Z"/></svg>',
    dots: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="1.5"/><circle cx="12" cy="6" r="1.5"/><circle cx="18" cy="6" r="1.5"/><circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/><circle cx="6" cy="18" r="1.5"/><circle cx="12" cy="18" r="1.5"/><circle cx="18" cy="18" r="1.5"/></svg>',
    flask: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/></svg>',
    oracle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m8 9 4-2 4 2-4 2Zm0 0v5l4 2 4-2V9"/></svg>',
    privacy: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 4.7 2.8 8.3 7 10 4.2-1.7 7-5.3 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-5"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/></svg>'
  };

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  // Il server (admin/output_builder) prepara testi, ordine e variazioni: qui si inseriscono e basta.
  function trendHtml(t) {
    if (!t) return '';
    return '<span class="cc-trend-badges"><span class="cc-trend-badge ' + escapeHtml(t.score_tone) + '" title="Variazione del punteggio rispetto al concorso precedente">' + escapeHtml(t.score_text) + '</span><span class="cc-trend-badge ' + escapeHtml(t.position_tone) + '" title="Posti guadagnati o persi rispetto al concorso precedente">' + escapeHtml(t.position_text) + '</span></span>';
  }

  function topbar(title, detail) {
    return '<header class="cca-topbar">' +
      '<a class="cca-icon-btn" href="' + (detail ? '../../' : '/') + '" aria-label="Indietro">' + icons.back + '</a>' +
      '<div class="cca-titlebar">' + escapeHtml(title) + '</div>' +
      '<div class="cca-topbar-actions">' +
        (detail ? '<button class="cca-icon-btn is-favorite" type="button" data-cca-favorite aria-label="Preferito">' + icons.star + '</button>' : '') +
        '<button class="cca-icon-btn is-theme-disabled" type="button" data-cca-theme disabled aria-label="Cambio tema (temporaneamente disabilitato)">' + icons.sun + '</button>' +
      '</div>' +
    '</header>';
  }

  function bottomNav(active) {
    var items = [
      ['Home', '/#/home', icons.home, 'home'],
      ['Algoritmi', '/pages/algoritmi/', icons.dots, 'algoritmi'],
      ['Laboratorio', '/#/laboratorio', icons.flask, 'laboratorio'],
      ['Oracolo', '/pages/oracle/', icons.oracle, 'oracle'],
      ['Privacy', '/pages/privacy-policy/', icons.privacy, 'privacy']
    ];
    return '<nav class="cca-bottom-nav" aria-label="Navigazione principale">' + items.map(function (item) {
      return '<a class="cca-nav-item' + (item[3] === active ? ' is-active' : '') + '" href="' + item[1] + '">' + item[2] + '<span>' + item[0] + '</span></a>';
    }).join('') + '</nav>';
  }

  function bindTheme() {
    var button = document.querySelector('[data-cca-theme]');
    if (!button) return;
    button.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('cc-app-theme', next); localStorage.setItem('cc-theme', next); } catch (_) {}
    });
  }

  function applyStoredTheme() {
    var selected = '';
    try { selected = localStorage.getItem('cc-app-theme') || localStorage.getItem('cc-theme') || ''; } catch (_) {}
    if (!selected) selected = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    // Tema chiaro temporaneamente disabilitato: logica lasciata intatta, forzato "dark".
    document.documentElement.dataset.theme = 'dark';
  }

  function buildCatalog() {
    body.innerHTML = '<div class="cca-app">' + topbar('Algoritmi', false) +
      '<main class="cca-page">' +
        '<section class="cca-card cca-catalog-hero"><div><h1><strong><span data-cca-count>--</span> algoritmi</strong><br>di calcolo</h1><p>Diverse intelligenze, un solo obiettivo: trovare ordine nel caos dei numeri.</p></div><div class="cca-cube" data-cca-cube aria-hidden="true">--</div></section>' +
        '<div class="cca-filters" role="group" aria-label="Filtra algoritmi">' +
          '<button class="cca-filter is-active" data-cca-filter="all">Tutti</button><button class="cca-filter" data-cca-filter="statistica">Statistici</button><button class="cca-filter" data-cca-filter="neurale">AI & ML</button><button class="cca-filter" data-cca-filter="ibrido">Ibridi</button><button class="cca-filter" data-cca-filter="generativi">Generativi</button>' +
        '</div><section class="cca-list" data-cca-list><div class="cca-loading">Caricamento algoritmi...</div></section>' +
      '</main>' + bottomNav('algoritmi') + '</div>';
    bindTheme();
    document.documentElement.classList.add('cc-ui-ready');

    fetch('../../data/precomputed/algorithms-list.json', { cache: 'no-cache' }).then(function (response) {
      if (!response.ok) throw new Error('algorithms-list');
      return response.json();
    }).then(function (data) {
      var rows = Array.isArray(data.rows) ? data.rows : [];
      var list = document.querySelector('[data-cca-list]');
      document.querySelector('[data-cca-count]').textContent = rows.length;
      document.querySelector('[data-cca-cube]').textContent = rows.length;
      list.innerHTML = rows.map(function (row) {
        return '<a class="cca-algorithm-row" data-family="' + escapeHtml(row.family) + '" href="' + escapeHtml(row.href) + '">' +
          '<img class="cca-algorithm-thumb" src="' + escapeHtml(row.image) + '" alt="" loading="lazy">' +
          '<div><h2 class="cca-row-title"><b>' + escapeHtml(row.rank_text) + '</b>' + escapeHtml(row.title) + '</h2><p class="cca-row-copy">' + escapeHtml(row.copy) + '</p>' + trendHtml(row.trend) + '</div>' +
          '<div class="cca-row-score"><small>Convergenza</small>' + escapeHtml(row.value_text) + '<div class="cca-score-line"><i style="--score:' + Number(row.bar) + '%"></i></div></div>' +
        '</a>';
      }).join('') || '<div class="cca-loading">Nessun algoritmo disponibile.</div>';

      document.querySelectorAll('[data-cca-filter]').forEach(function (button) {
        button.addEventListener('click', function () {
          document.querySelectorAll('[data-cca-filter]').forEach(function (item) { item.classList.remove('is-active'); });
          button.classList.add('is-active');
          var filter = button.dataset.ccaFilter;
          document.querySelectorAll('.cca-algorithm-row').forEach(function (row) {
            row.hidden = filter !== 'all' && row.dataset.family !== filter;
          });
        });
      });
      var requestedFamily = new URLSearchParams(window.location.search).get('family');
      var requestedButton = requestedFamily && document.querySelector('[data-cca-filter="' + CSS.escape(requestedFamily) + '"]');
      if (requestedButton) requestedButton.click();
    }).catch(function () {
      document.querySelector('[data-cca-list]').innerHTML = '<div class="cca-loading">Catalogo temporaneamente non disponibile.</div>';
    });
  }

  function renderBalls(values, snapshot) {
    if (!Array.isArray(values) || !values.length) {
      if (snapshot && snapshot.unavailable) return '<span class="cca-proposal-empty">L\u2019Oracolo \u00e8 altrove, in questo momento</span>';
      if (snapshot && snapshot.sealed) return '<span class="cca-proposal-empty">Sigillata fino all\u2019estrazione</span>';
      return '<span class="cca-proposal-empty">Proposta in aggiornamento</span>';
    }
    return values.slice(0, 6).map(function (value) { return '<span class="cca-ball">' + escapeHtml(value) + '</span>'; }).join('');
  }

  function detailMarkup(view) {
    var d = view.display || {}, snapshot = view.snapshot || {};
    var stars = '<span class="cca-stars-full">' + escapeHtml(d.stars_text) + '</span><span class="cca-stars-empty">' + escapeHtml(d.stars_empty_text) + '</span>';
    return '<div class="cca-app">' + topbar('Dettaglio algoritmo', true) +
      '<main class="cca-page">' +
        '<section class="cca-card cca-detail-hero"><div><div class="cca-detail-identity"><img src="img.webp" alt=""><div><h1>' + escapeHtml(d.title) + '</h1><span class="cca-family">' + escapeHtml(d.family) + '</span>' + trendHtml(d.trend) + '</div></div><p class="cca-detail-copy">' + escapeHtml(d.summary) + '</p></div><div class="cca-detail-visual" aria-hidden="true"><span class="cca-beacon"></span></div></section>' +
        '<section class="cca-card cca-pad"><h2 class="cca-section-label">Performance</h2><div class="cca-metrics">' +
          '<div class="cca-metric"><small>Convergenza</small><strong data-ranking-kpi-value>' + escapeHtml(d.value_text) + '</strong></div>' +
          '<div class="cca-metric"><small>Media hit</small><strong data-metric-card="media hit/sestina">' + escapeHtml(d.avg_hits) + '</strong></div>' +
          '<div class="cca-metric"><small>Affidabilità</small><strong class="cca-stars" aria-label="' + escapeHtml(d.stars) + ' stelle su 5">' + stars + '</strong></div>' +
        '</div></section>' +
        '<section class="cca-card cca-pad"><h2 class="cca-section-label">Sestina consigliata</h2><div class="cca-proposal" data-algo-sestina-balls>' + renderBalls(snapshot.proposal, snapshot) + '</div></section>' +
        '<div class="cca-tabs" role="tablist"><button class="cca-tab is-active" data-cca-tab="algoritmo">Algoritmo</button><button class="cca-tab" data-cca-tab="storica">Storica</button><button class="cca-tab" data-cca-tab="metriche">Metriche</button><button class="cca-tab" data-cca-tab="analisi">Analisi</button><button class="cca-tab" data-cca-tab="grafici">Grafici</button></div>' +
        '<section class="cca-card cca-pad cca-panel is-active" data-tab-panel="algoritmo"><div data-method-sheet><div class="cca-loading">Caricamento metodo...</div></div></section>' +
        '<section class="cca-card cca-pad cca-panel" data-tab-panel="storica"><div class="cca-history-table-wrap"><table class="cca-history-table"><thead><tr><th>Concorso</th><th>Sestina proposta</th><th class="cca-history-hit-heading">Hit</th></tr></thead><tbody data-historical-body><tr><td colspan="3">Caricamento...</td></tr></tbody></table></div><div class="cca-history-pagination"><button data-historical-prev type="button">Più recenti</button><span data-historical-page>Pagina 1 / 1</span><button data-historical-next type="button">Più vecchie</button></div></section>' +
        '<section class="cca-card cca-pad cca-panel" data-tab-panel="metriche"><p class="cca-panel-copy" data-metrics-intro>Metriche di efficacia sullo storico validato.</p><div class="cca-metrics"><div class="cca-metric"><small>Concorsi</small><strong data-metric-card="concorsi analizzati">' + escapeHtml(d.draws_covered) + '</strong></div><div class="cca-metric"><small>Hit rate >= 2</small><strong data-metric-card="hit rate >= 2">' + escapeHtml(d.hit_rate_gte_2) + '</strong></div><div class="cca-metric"><small>Best streak</small><strong data-metric-card="best streak">' + escapeHtml(d.best_streak) + '</strong></div></div><div style="overflow-x:auto"><table><thead><tr><th>Metrica</th><th>Valore</th><th>Nota</th></tr></thead><tbody data-metrics-body><tr><td colspan="3">Caricamento...</td></tr></tbody></table></div></section>' +
        '<section class="cca-card cca-pad cca-panel" data-tab-panel="analisi"><p class="cca-panel-copy" data-analysis-intro>Analisi - La parola all’esperto</p><p class="cca-panel-copy" data-analysis-text>Caricamento analisi...</p></section>' +
        '<section class="cca-card cca-pad cca-panel" data-tab-panel="grafici"><div class="cca-charts-intro"><span class="cca-eyebrow">Dati storici reali</span><h2>Cosa mostrano questi grafici</h2><p>Leggi separatamente risultati, scelte dell’algoritmo e stabilità nel tempo. Le frequenze descrivono il comportamento del modello, non la probabilità futura di uscita.</p></div><div class="cca-chart cca-chart--hits"><div class="cca-chart-head"><span class="cca-chart-badge"><b>0–6</b> Esiti</span><span class="cca-chart-signal" data-chart-signal="hits">Analisi in corso</span></div><h3>Quanti numeri ha indovinato</h3><p class="cca-chart-help">Distribuisce tutti i concorsi in base agli hit ottenuti dalla sestina proposta: da 0 a 6 numeri indovinati.</p><div id="chart-hit-dist" class="cca-chart-plot">Caricamento...</div><p class="cca-chart-reading" data-chart-reading="hits"></p></div><div class="cca-chart cca-chart--frequency"><div class="cca-chart-head"><span class="cca-chart-badge"><b>90</b> Scelte</span><span class="cca-chart-signal" data-chart-signal="frequency">Analisi in corso</span></div><h3>Quali numeri propone più spesso</h3><p class="cca-chart-help">Confronta quante volte ogni numero è entrato nelle proposte storiche. Evidenzia preferenze e concentrazioni del modello, non i numeri più probabili da estrarre.</p><div id="chart-num-freq" class="cca-chart-plot">Caricamento...</div><p class="cca-chart-reading" data-chart-reading="frequency"></p></div><div class="cca-chart cca-chart--timeline"><div class="cca-chart-head"><span class="cca-chart-badge"><b>100</b> Concorsi</span><span class="cca-chart-signal" data-chart-signal="timeline">Analisi in corso</span></div><h3>Come cambiano gli hit nel tempo</h3><p class="cca-chart-help">Ogni punto è la media degli hit in una finestra di 100 concorsi. La linea permette di riconoscere stabilità, crescita o calo recente.</p><div id="chart-timeline" class="cca-chart-plot">Caricamento...</div><p class="cca-chart-reading" data-chart-reading="timeline"></p></div></section>' +
      '</main>' + bottomNav('algoritmi') + '</div>';
  }

  function renderMethodSheet(view) {
    var host = document.querySelector('[data-method-sheet]');
    if (!host) return;
    var m = view.method || {};
    function paragraphs(list) { return (list || []).filter(Boolean).map(function (p) { return '<p>' + escapeHtml(p) + '</p>'; }).join(''); }
    host.innerHTML = '<div class="cca-method-hero"><div><span class="cca-method-type">' + escapeHtml(m.family) + '</span><h2>Come lavora</h2></div></div>' +
      '<div class="cca-method-intro">' + paragraphs(m.summary) + '</div>' +
      '<section class="cca-scoring-factors"><h3>Il metodo</h3><ul>' + (m.factors || []).map(function (item) { return '<li>' + escapeHtml(item) + '</li>'; }).join('') + '</ul></section>' +
      (m.limits ? '<section class="cca-method-limits"><span>Limiti</span><p>' + escapeHtml(m.limits) + '</p></section>' : '');
  }

  // Storico: il server manda le righe gia' pronte [concorso, data, numeri, posizioni indovinate].
  // Le righe piu' vecchie arrivano a blocchi, scaricati solo se si sfoglia indietro.
  function renderHistory(history) {
    var host = document.querySelector('[data-historical-body]');
    if (!host) return;
    var pageLabel = document.querySelector('[data-historical-page]');
    var previousButton = document.querySelector('[data-historical-prev]');
    var nextButton = document.querySelector('[data-historical-next]');
    var rows = (history.recent || []).slice();
    var chunks = (history.chunks || []).slice();
    var total = Number(history.total || rows.length);
    var pageSize = 12, pageIndex = 0, loading = false;

    function ball(value, hit) {
      return '<span class="cca-history-ball' + (hit ? ' is-hit' : '') + '"' +
        (hit ? ' aria-label="Numero ' + escapeHtml(value) + ', indovinato" title="Numero indovinato"' : '') + '>' + escapeHtml(value) + '</span>';
    }
    function renderPage() {
      var totalPages = Math.max(1, Math.ceil(total / pageSize));
      var visible = rows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
      host.innerHTML = visible.map(function (row) {
        var hits = row[3] || [];
        return '<tr><td class="cca-history-target"><strong>#' + escapeHtml(row[0]) + '</strong><small>' + escapeHtml(row[1]) + '</small></td>' +
          '<td><div class="cca-history-balls">' + row[2].map(function (n, i) { return ball(n, hits.indexOf(i) >= 0); }).join('') + '</div></td>' +
          '<td class="cca-history-hit-cell">' + (hits.length >= 2 ? '<span class="cca-history-hit" aria-label="' + hits.length + ' numeri indovinati">' + hits.length + '</span>' : '') + '</td></tr>';
      }).join('') || '<tr><td colspan="3">Storico non disponibile.</td></tr>';
      if (pageLabel) pageLabel.textContent = 'Pagina ' + (pageIndex + 1) + ' / ' + totalPages;
      if (previousButton) previousButton.disabled = pageIndex === 0 || loading;
      if (nextButton) nextButton.disabled = loading || (pageIndex + 1) * pageSize >= total;
    }
    if (previousButton) previousButton.addEventListener('click', function () { if (pageIndex > 0) { pageIndex -= 1; renderPage(); } });
    if (nextButton) nextButton.addEventListener('click', function () {
      if ((pageIndex + 1) * pageSize >= total) return;
      pageIndex += 1;
      if (pageIndex * pageSize < rows.length || !chunks.length) { renderPage(); return; }
      loading = true; renderPage();                       // serve un blocco piu' vecchio
      fetch('out/' + chunks.shift().file, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; }).then(function (older) {
        rows = rows.concat(older); loading = false; renderPage();
      });
    });
    renderPage();
  }

  function renderMetrics(rows) {
    var host = document.querySelector('[data-metrics-body]');
    if (!host) return;
    host.innerHTML = (rows || []).map(function (row) {
      return '<tr><td>' + escapeHtml(row[0] || '--') + '</td><td>' + escapeHtml(row[1] || '--') + '</td><td>' + escapeHtml(row[2] || '') + '</td></tr>';
    }).join('') || '<tr><td colspan="3">Metriche dettagliate non disponibili.</td></tr>';
  }

  function setChartCopy(type, chart) {
    var signalHost = document.querySelector('[data-chart-signal="' + type + '"]');
    var readingHost = document.querySelector('[data-chart-reading="' + type + '"]');
    if (signalHost) { signalHost.textContent = chart.signal; signalHost.dataset.tone = chart.tone || 'neutral'; }
    if (readingHost) readingHost.textContent = chart.reading;
  }

  function renderCharts(charts) {
    var hits = charts.hits, freq = charts.frequency, line = charts.timeline, host;
    if (hits && (host = document.getElementById('chart-hit-dist'))) {
      host.innerHTML = '<div class="cca-hit-bars" role="img" aria-label="Distribuzione degli hit su ' + escapeHtml(hits.total) + ' concorsi">' + hits.bars.map(function (bar) {
        return '<div class="cca-hit-bar"><span>' + escapeHtml(bar.percent_text) + '</span><i style="height:' + Number(bar.height) + 'px"></i><b>' + escapeHtml(bar.label) + '<small> hit</small></b></div>';
      }).join('') + '</div>';
      setChartCopy('hits', hits);
    }
    if (freq && (host = document.getElementById('chart-num-freq'))) {
      host.innerHTML = '<div class="cca-frequency-list" role="img" aria-label="Otto numeri più usati nelle proposte">' + freq.rows.map(function (row) {
        return '<div class="cca-frequency-row"><span class="cca-frequency-rank">' + escapeHtml(row.rank) + '</span><span class="cca-frequency-ball">' + escapeHtml(row.label) + '</span><span class="cca-frequency-track"><i style="width:' + Number(row.width) + '%"></i></span><strong>' + escapeHtml(row.value_text) + '</strong></div>';
      }).join('') + '</div>';
      setChartCopy('frequency', freq);
    }
    if (line && (host = document.getElementById('chart-timeline'))) {
      host.innerHTML = '<div class="cca-timeline-chart"><div class="cca-timeline-scale"><span>' + escapeHtml(line.scale_max) + '</span><span>0</span></div><svg viewBox="0 0 ' + Number(line.width) + ' ' + Number(line.height) + '" preserveAspectRatio="none" role="img" aria-label="Media hit per finestre di ' + escapeHtml(line.window_size) + ' concorsi"><path class="cca-timeline-grid" d="M8 30H312 M8 56H312 M8 82H312"/><polygon points="' + escapeHtml(line.area) + '"/><polyline points="' + escapeHtml(line.points) + '"/><circle cx="' + escapeHtml(line.last.x) + '" cy="' + escapeHtml(line.last.y) + '" r="4"/></svg><div class="cca-timeline-labels"><span>' + escapeHtml(line.labels[0]) + '</span><span>' + escapeHtml(line.labels[1]) + '</span></div></div>';
      setChartCopy('timeline', line);
    }
  }

  function fillDetail(view) {
    renderMethodSheet(view);
    var analysis = document.querySelector('[data-analysis-text]');
    if (analysis) analysis.textContent = view.analysis || 'Analisi non disponibile.';
    renderHistory(view.history || {});
    renderMetrics(view.metrics);
    renderCharts(view.charts || {});
  }

  function buildDetail() {
    fetch('out/view.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('view'); return r.json(); }).then(function (view) {
      body.innerHTML = detailMarkup(view);
      bindTheme();
      fillDetail(view);
      document.documentElement.classList.add('cc-ui-ready');
      document.querySelectorAll('[data-cca-tab]').forEach(function (button) {
        button.addEventListener('click', function () {
          document.querySelectorAll('[data-cca-tab]').forEach(function (item) { item.classList.toggle('is-active', item === button); });
          document.querySelectorAll('[data-tab-panel]').forEach(function (panel) { panel.classList.toggle('is-active', panel.dataset.tabPanel === button.dataset.ccaTab); });
        });
      });
    }).catch(function () {
      body.innerHTML = '<main class="cca-page"><div class="cca-loading">Scheda temporaneamente non disponibile.</div></main>';
      document.documentElement.classList.add('cc-ui-ready');
    });
  }

  applyStoredTheme();
  if (pageId === 'algoritmi') buildCatalog();
  else buildDetail();
})();
