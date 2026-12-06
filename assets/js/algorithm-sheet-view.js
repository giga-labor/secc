(function () {
  document.addEventListener('DOMContentLoaded', () => {
      const initAlgorithmPredictionHistoryFooter = () => {
        if (!document.body || document.body.getAttribute('data-page-id') !== 'algsheet') return;
        const main = document.querySelector('main');
        if (!main) return;

        const esc = (value) => String(value ?? '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');

        const parsePickTokens = (tokens) => tokens
          .filter(Boolean)
          .slice(0, 6)
          .map((token) => {
            const raw = String(token || '').trim();
            const hit = raw.startsWith('[') && raw.endsWith(']');
            const numeric = raw.replace(/[\[\]]/g, '');
            const value = /^\d+$/.test(numeric) ? numeric.padStart(2, '0') : numeric;
            return { value, hit };
          });

        const parseHistoryCsv = (raw) => {
          const lines = String(raw || '')
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line.length > 0 && !line.startsWith('#'));
          if (!lines.length) return [];

          const sample = lines[0];
          const delimiter = (sample.match(/;/g) || []).length > (sample.match(/,/g) || []).length ? ';' : ',';
          return lines.map((line) => {
            const cells = line.split(delimiter).map((cell) => String(cell || '').trim());
            const draw = cells[0];
            let date = '';
            let picks = [];

            if (cells.length >= 8) {
              date = cells[1] || '';
              picks = parsePickTokens(cells.slice(2, 8));
            } else if (cells.length >= 2) {
              picks = parsePickTokens(cells[1].split(/\s+/).map((x) => x.trim()));
            }

            return { draw, date, picks };
          }).filter((row) => {
            const drawKey = String(row && row.draw || '').toLowerCase();
            return row && row.draw && row.picks.length > 0 && !drawKey.includes('nr. sequenziale') && drawKey !== 'concorso';
          }).sort((a, b) => {
            const aNum = Number.parseInt(String(a.draw), 10);
            const bNum = Number.parseInt(String(b.draw), 10);
            if (Number.isFinite(aNum) && Number.isFinite(bNum)) return bNum - aNum;
            return String(b.draw).localeCompare(String(a.draw));
          });
        };

        const ensurePredictionHistorySection = () => {
          let section = document.querySelector('[data-prediction-history-footer]');
          if (section) return section;

          section = document.createElement('section');
          section.dataset.predictionHistoryFooter = '1';
          section.className = 'mt-4 space-y-4';
          section.innerHTML = `
            <div class="flex items-end justify-between gap-3">
              <div>
                <h2 class="text-xl font-semibold text-white">Storico previsioni effettuate</h2>
                <p class="mt-1 text-sm text-ash">I numeri evidenziati sono quelli indovinati nella relativa estrazione.</p>
              </div>
            </div>
            <div class="overflow-x-auto rounded-2xl border border-white/10">
              <table class="min-w-full text-left text-sm">
                <thead class="bg-midnight/80 text-xs uppercase tracking-[0.2em] text-ash">
                  <tr>
                    <th class="w-[1%] whitespace-nowrap px-2 py-3 pr-1">Estrazione</th>
                    <th class="px-2 py-3 pl-1">Previsione</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-white/5" data-prediction-history-footer-body>
                  <tr><td class="px-2 py-3 text-ash" colspan="2">Caricamento storico previsioni...</td></tr>
                </tbody>
              </table>
            </div>
            <div class="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-midnight/60 px-3 py-2 text-xs text-ash">
              <button type="button" class="rounded-md border border-white/15 px-2 py-1 text-ash transition hover:border-neon/60 hover:text-neon disabled:opacity-40 disabled:cursor-not-allowed" data-prediction-history-footer-prev>Prec</button>
              <span data-prediction-history-footer-page>Pagina 1 / 1</span>
              <button type="button" class="rounded-md border border-white/15 px-2 py-1 text-ash transition hover:border-neon/60 hover:text-neon disabled:opacity-40 disabled:cursor-not-allowed" data-prediction-history-footer-next>Succ</button>
            </div>
          `;

          const operationalBox = document.querySelector('[data-tab-panel="algoritmo"] section[data-adsense-quality]');
          if (operationalBox) {
            const labCta = operationalBox.querySelector('[data-lab-cta], a[href*="laboratorio-tecnico"]');
            if (labCta) operationalBox.insertBefore(section, labCta);
            else operationalBox.appendChild(section);
          } else {
            main.appendChild(section);
          }
          return section;
        };

        ensurePredictionHistorySection();

        fetch('out/historical-db.csv', { cache: 'no-cache' })
          .then((res) => {
            if (!res.ok) throw new Error(`status ${res.status}`);
            return res.text();
          })
          .then((text) => {
            const rows = parseHistoryCsv(text);
            if (!rows.length) return;

            const state = { page: 1, pageSize: 100 };
            let section = document.querySelector('[data-prediction-history-footer]');
            if (!section) {
              section = document.createElement('section');
              section.dataset.predictionHistoryFooter = '1';
              section.className = 'mt-4 space-y-4';
              section.innerHTML = `
                <div class="flex items-end justify-between gap-3">
                  <div>
                    <h2 class="text-xl font-semibold text-white">Storico previsioni effettuate</h2>
                    <p class="mt-1 text-sm text-ash">I numeri evidenziati sono quelli indovinati nella relativa estrazione.</p>
                  </div>
                </div>
                <div class="overflow-x-auto rounded-2xl border border-white/10">
                  <table class="min-w-full text-left text-sm">
                    <thead class="bg-midnight/80 text-xs uppercase tracking-[0.2em] text-ash">
                      <tr>
                        <th class="w-[1%] whitespace-nowrap px-2 py-3 pr-1">Estrazione</th>
                        <th class="px-2 py-3 pl-1">Previsione</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-white/5" data-prediction-history-footer-body></tbody>
                  </table>
                </div>
                <div class="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-midnight/60 px-3 py-2 text-xs text-ash">
                  <button type="button" class="rounded-md border border-white/15 px-2 py-1 text-ash transition hover:border-neon/60 hover:text-neon disabled:opacity-40 disabled:cursor-not-allowed" data-prediction-history-footer-prev>Prec</button>
                  <span data-prediction-history-footer-page>Pagina 1 / 1</span>
                  <button type="button" class="rounded-md border border-white/15 px-2 py-1 text-ash transition hover:border-neon/60 hover:text-neon disabled:opacity-40 disabled:cursor-not-allowed" data-prediction-history-footer-next>Succ</button>
                </div>
              `;
              const operationalBox = document.querySelector('[data-tab-panel="algoritmo"] section[data-adsense-quality]');
              if (operationalBox) {
                const labCta = operationalBox.querySelector('[data-lab-cta], a[href*="laboratorio-tecnico"]');
                if (labCta) operationalBox.insertBefore(section, labCta);
                else operationalBox.appendChild(section);
              } else {
                main.appendChild(section);
              }
            }

            const body = section.querySelector('[data-prediction-history-footer-body]');
            const prev = section.querySelector('[data-prediction-history-footer-prev]');
            const next = section.querySelector('[data-prediction-history-footer-next]');
            const page = section.querySelector('[data-prediction-history-footer-page]');
            const render = () => {
              const totalPages = Math.max(1, Math.ceil(rows.length / state.pageSize));
              state.page = Math.min(Math.max(1, state.page), totalPages);
              const start = (state.page - 1) * state.pageSize;
              const pageRows = rows.slice(start, start + state.pageSize);
              body.innerHTML = pageRows.map((row) => {
                const picksHtml = row.picks.map((pick) => {
                  const cls = pick.hit ? 'historical-pick is-hit' : 'historical-pick';
                  const decina = Math.min(9, Math.max(1, Math.ceil((parseInt(pick.value, 10) || 1) / 10)));
                  return `<span class="${cls}" data-decina="${decina}">${esc(pick.value)}</span>`;
                }).join('');
                const label = row.date ? `#${esc(row.draw)}<span class="block text-[0.68rem] text-ash/70">${esc(row.date)}</span>` : `#${esc(row.draw)}`;
                return `
                  <tr>
                    <td class="w-[1%] whitespace-nowrap px-2 py-3 pr-1 text-ash">${label}</td>
                    <td class="px-2 py-3 pl-1"><div class="flex flex-wrap gap-2">${picksHtml}</div></td>
                  </tr>
                `;
              }).join('');
              if (page) page.textContent = `Pagina ${state.page} / ${totalPages}`;
              if (prev) prev.disabled = state.page <= 1;
              if (next) next.disabled = state.page >= totalPages;
            };

            if (prev) prev.addEventListener('click', () => {
              state.page -= 1;
              render();
            });
            if (next) next.addEventListener('click', () => {
              state.page += 1;
              render();
            });
            render();
          })
          .catch(() => {});
      };

      initAlgorithmPredictionHistoryFooter();
      const LAB_TECH_URL = '../../../laboratorio-tecnico/';
      if (document.body) document.body.dataset.pageKicker = 'off';
      const main = document.querySelector('main');
      if (main) main.dataset.pageKicker = 'off';
      document.querySelectorAll('header[data-page-kicker-wrap]').forEach((el) => el.remove());
      const GROUP_META = {
        statistici: {
          label: 'Statistici',
          href: '../../#group-statistici',
          toneClass: 'cc-card-tone-alg-stat',
          borderClass: 'border-[#8fceec]/60',
          titleClass: 'text-[#bfe8ff]',
          ctaClass: 'text-[#8fceec]',
          image: '../../spotlight/statistici/img.webp'
        },
        neurali: {
          label: 'Neurali',
          href: '../../#group-neurali',
          toneClass: 'cc-card-tone-alg-neural',
          borderClass: 'border-[#b7a2f4]/60',
          titleClass: 'text-[#ddd1ff]',
          ctaClass: 'text-[#b7a2f4]',
          image: '../../spotlight/neurali/img.webp'
        },
        ibridi: {
          label: 'Ibridi',
          href: '../../#group-ibridi',
          toneClass: 'cc-card-tone-alg-hybrid',
          borderClass: 'border-[#7ecba5]/60',
          titleClass: 'text-[#c9f2de]',
          ctaClass: 'text-[#7ecba5]',
          image: '../../spotlight/ibridi/img.webp'
        }
      };
      const resolveGroupKey = (raw) => {
        const key = String(raw || '').trim().toLowerCase();
        if (!key) return 'statistici';
        if (key.includes('neur')) return 'neurali';
        if (key.includes('ibrid') || key.includes('hybrid') || key.includes('custom')) return 'ibridi';
        return 'statistici';
      };
      const ensureFixedSheetTitle = () => {
        const fixed = document.querySelector('[data-sheet-fixed-title="1"]');
        if (fixed) fixed.remove();
        if (document.body) document.body.removeAttribute('data-sheet-fixed-title-ready');
      };
      fetch('card.json', { cache: 'no-cache' })
        .then((res) => (res.ok ? res.json() : null))
        .then((card) => {
          ensureFixedSheetTitle();
          applyAlgoFamilyAtmosphere(card || {});
          injectAlgoTabKpiBar(card || {});
        })
        .catch(() => {
          ensureFixedSheetTitle();
          injectAlgoTabKpiBar({});
        });

      if (!document.getElementById('cc-proposal-style')) {
        const proposalStyle = document.createElement('style');
        proposalStyle.id = 'cc-proposal-style';
        proposalStyle.textContent = `
          .historical-pick.is-proposal {
            border-color: rgba(123, 211, 255, 0.9);
            background:
              radial-gradient(circle at 28% 24%, rgba(255, 255, 255, 0.92) 0 20%, rgba(255, 255, 255, 0.14) 38%, rgba(255, 255, 255, 0) 54%),
              radial-gradient(circle at 52% 68%, rgba(165, 230, 255, 0.5) 0 34%, rgba(56, 189, 248, 0.34) 56%, rgba(9, 25, 45, 0.98) 100%);
            color: #eaf8ff;
            text-shadow: 0 0 6px rgba(125, 211, 252, 0.6);
            box-shadow:
              inset 0 2px 2px rgba(255, 255, 255, 0.62),
              inset 0 -8px 14px rgba(8, 12, 22, 0.62),
              0 3px 8px rgba(4, 8, 18, 0.58),
              0 0 12px rgba(56, 189, 248, 0.65);
            min-width: 2.18rem;
            height: 2.18rem;
            font-size: 0.9rem;
            transform: translateY(-1px) scale(1.06);
          }
        `;
        document.head.appendChild(proposalStyle);
      }
      if (!document.getElementById('cc-sheet-title-pin-style')) {
        const titleStyle = document.createElement('style');
        titleStyle.id = 'cc-sheet-title-pin-style';
        titleStyle.textContent = `
          [data-tab-panel="algoritmo"] > section[data-adsense-quality] > :is(h1,h2,h3) {
            display: none !important;
          }
          [data-tab-panel="algoritmo"] > :is(h1,h2,h3) {
            display: none !important;
          }
          [data-tab-panel="algoritmo"] section > :is(h1,h2,h3) {
            display: none !important;
          }
          [data-tab-panel="algoritmo"] :is(h1,h2,h3) {
            display: none !important;
          }
          [data-tab-panel="algoritmo"] > section[data-adsense-quality] {
            padding-top: 4.4rem;
          }
          [data-sheet-fixed-title="1"] {
            position: fixed;
            top: calc(var(--fixed-header-offset, 88px) + 42px);
            left: 10px;
            z-index: 2147480900;
            display: inline-block !important;
            max-width: min(74vw, 960px);
            margin: 0;
            padding: 0;
            border: none;
            border-radius: 0;
            background: transparent;
            backdrop-filter: none;
            -webkit-backdrop-filter: none;
            box-shadow: none;
            pointer-events: none;
            font-size: clamp(2rem, 3.3vw, 2.9rem) !important;
            line-height: 1.05 !important;
          }
          [data-sheet-fixed-title="1"]::after {
            content: none;
          }
        `;
        document.head.appendChild(titleStyle);
      }
      const RANKING_PAYOUTS = {
        0: 1.53,
        1: 3.36,
        2: 21.51,
        3: 326.72,
        4: 11906.95,
        5: 1235346.49,
        6: 622614630.0
      };

      const escapeHtml = (value) => String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

      // ─── Atmosfera visiva per famiglia algoritmo ────────────────────────────
      // Applica data-algo-family al body e inietta CSS per l'identità della famiglia.
      // Ogni famiglia ha: colore accent, glow sottile, pattern decorativo SVG.
      const FAMILY_ATMOSPHERES = {
        statistici: {
          accent: '#8fceec',
          glow: 'rgba(143,206,236,0.07)',
          desc: 'Analisi statistica classica — frequenze, distribuzioni, ritardi',
        },
        neurali: {
          accent: '#b7a2f4',
          glow: 'rgba(183,162,244,0.08)',
          desc: 'Modelli neurali — reti, pattern adattativi, apprendimento',
        },
        ibridi: {
          accent: '#7ecba5',
          glow: 'rgba(126,203,165,0.07)',
          desc: 'Approcci ibridi — combinazione di metodi statistici e ML',
        },
      };

      const applyAlgoFamilyAtmosphere = (card) => {
        const raw = String(card?.macroGroup || '').trim();
        const familyKey = resolveGroupKey(raw);
        const atm = FAMILY_ATMOSPHERES[familyKey] || FAMILY_ATMOSPHERES.statistici;

        // Marca il body per eventuali CSS esterni
        if (document.body) document.body.dataset.algoFamily = familyKey;

        // Inietta stile dinamico: custom property --algo-accent e glow
        if (!document.getElementById('cc-family-atm-style')) {
          const st = document.createElement('style');
          st.id = 'cc-family-atm-style';
          st.textContent = `
            :root {
              --algo-accent: ${atm.accent};
              --algo-glow: ${atm.glow};
            }
            /* Accent su elementi chiave della pagina algoritmo */
            [data-algo-family="statistici"] .cc-algo-accent { color: #8fceec; }
            [data-algo-family="neurali"]    .cc-algo-accent { color: #b7a2f4; }
            [data-algo-family="ibridi"]     .cc-algo-accent { color: #7ecba5; }

            /* Glow sottile sul pannello principale */
            [data-algo-family="statistici"] [data-tab-panel="algoritmo"] {
              box-shadow: inset 0 0 60px rgba(143,206,236,0.04);
            }
            [data-algo-family="neurali"] [data-tab-panel="algoritmo"] {
              box-shadow: inset 0 0 60px rgba(183,162,244,0.05);
            }
            [data-algo-family="ibridi"] [data-tab-panel="algoritmo"] {
              box-shadow: inset 0 0 60px rgba(126,203,165,0.04);
            }

            /* Accent sulla barra dei numeri proposta */
            [data-algo-family="neurali"] .historical-pick.is-proposal {
              border-color: rgba(183,162,244,0.85);
              box-shadow: 0 0 8px rgba(183,162,244,0.25);
            }
            [data-algo-family="ibridi"] .historical-pick.is-proposal {
              border-color: rgba(126,203,165,0.85);
              box-shadow: 0 0 8px rgba(126,203,165,0.25);
            }

            /* Heading tab con colore famiglia */
            [data-algo-family] [data-tab-button].is-active::after {
              background: var(--algo-accent, #8fceec);
            }
          `;
          document.head.appendChild(st);
        }
      };

      // ─── Tab Algoritmo: KPI bar da card.json ────────────────────────────────
      const MACRO_CLASSES = {
        statistici: 'border-[#8fceec]/60 text-[#8fceec] bg-[#8fceec]/8',
        neurali:    'border-[#b7a2f4]/60 text-[#b7a2f4] bg-[#b7a2f4]/8',
        ibridi:     'border-[#7ecba5]/60 text-[#7ecba5] bg-[#7ecba5]/8'
      };
      const injectAlgoTabKpiBar = (card) => {
        const panel = document.querySelector('[data-tab-panel="algoritmo"]');
        if (!panel || panel.querySelector('[data-algo-kpi-bar]')) return;
        const box = panel.querySelector('section[data-adsense-quality]');
        if (!box) return;

        const macroGroup = String(card?.macroGroup || '').trim();
        const accessTier = String(card?.accessTier || '').trim();
        const isActive   = card?.isActive !== false;
        const updated    = String(card?.updated || card?.lastUpdated || '').trim();
        const mKey = resolveGroupKey(macroGroup);
        const mCls = MACRO_CLASSES[mKey] || 'border-white/20 text-ash bg-white/5';

        const kpiBar = document.createElement('div');
        kpiBar.dataset.algoKpiBar = '1';
        kpiBar.className = 'flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-midnight/60 px-3 py-2 mb-4 text-xs';
        kpiBar.innerHTML = `
          ${macroGroup ? `<span class="rounded-full border ${mCls} px-2 py-0.5 uppercase tracking-[0.14em]">${escapeHtml(macroGroup)}</span>` : ''}
          ${isActive
            ? `<span class="rounded-full border border-emerald-500/50 bg-emerald-950/40 px-2 py-0.5 uppercase tracking-[0.14em] text-emerald-400">Attivo</span>`
            : `<span class="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 uppercase tracking-[0.14em] text-ash">Non attivo</span>`
          }
          <span class="rounded-full border border-white/10 bg-midnight/60 px-2 py-0.5 text-ash" data-ranking-kpi-value>Punteggio: —</span>
          <span class="rounded-full border border-white/10 bg-midnight/60 px-2 py-0.5 text-ash" data-ranking-kpi-pos>Posizione: —</span>
          ${accessTier ? `<span class="ml-auto uppercase tracking-[0.1em] text-ash">${escapeHtml(accessTier)}</span>` : ''}
          ${updated    ? `<span class="text-ash">· agg. ${escapeHtml(updated)}</span>` : ''}
        `;
        box.parentElement.insertBefore(kpiBar, box);

        // Placeholder sestina proposta (verrà riempita quando le metriche saranno caricate)
        const sesSect = document.createElement('div');
        sesSect.dataset.algoSestinaSection = '1';
        sesSect.className = 'rounded-xl border border-neon/25 bg-neon/5 px-4 py-3 mb-4';
        sesSect.innerHTML = `
          <p class="text-[0.68rem] uppercase tracking-[0.2em] text-ash mb-2">Proposta prossimo concorso</p>
          <div class="cc-ball-row" data-algo-sestina-balls style="gap:.28rem">
            ${[1,2,3,4,5,6].map(() => `<span class="cc-ball cc-skeleton" style="--cc-ball-size:1.9rem">&nbsp;</span>`).join('')}
          </div>
          <p class="mt-2 text-[0.65rem] text-ash/60 italic">Caricamento in corso...</p>
        `;
        box.parentElement.insertBefore(sesSect, box);
      };

      // Aggiorna le balls nel tab Algoritmo quando la sestina è disponibile
      const refreshAlgoTabProposal = (proposal) => {
        const ballsHost = document.querySelector('[data-algo-sestina-balls]');
        const sect = document.querySelector('[data-algo-sestina-section]');
        if (!ballsHost) return;
        if (!Array.isArray(proposal) || proposal.length === 0) {
          if (sect) sect.style.display = 'none';
          return;
        }
        ballsHost.innerHTML = proposal.map(v => {
          const decina = Math.min(9, Math.max(1, Math.ceil((parseInt(v, 10) || 1) / 10)));
          return `<span class="cc-ball" data-decina="${decina}" style="--cc-ball-size:1.9rem;font-size:.8rem">${escapeHtml(String(v ?? ''))}</span>`;
        }).join('');
        const note = sect ? sect.querySelector('p.italic') : null;
        if (note) note.remove();
      };

      // Aggiorna KPI ranking nel tab Algoritmo
      const refreshAlgoTabRanking = (score, position) => {
        const kv = document.querySelector('[data-ranking-kpi-value]');
        const kp = document.querySelector('[data-ranking-kpi-pos]');
        if (kv && score !== null && score !== undefined) {
          kv.textContent = `Punteggio: ${typeof score === 'number' && Number.isFinite(score)
            ? new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(score)
            : '—'}`;
        }
        if (kp && position) kp.textContent = `Posizione: ${position}`;
      };
      // ────────────────────────────────────────────────────────────────────────

      const roots = Array.from(document.querySelectorAll('[data-tabs-root]'));
      roots.forEach((root) => {
        const shell = root.classList.contains('tabs-shell') ? root : root.closest('.tabs-shell');
        const sheet = shell ? shell.querySelector('.tabs-sheet') : null;
        const tabRow = shell ? shell.querySelector('.folder-tabs') : null;
        const editorialSection = shell ? shell.querySelector(':scope > section[data-adsense-quality]') : null;
        if (!shell || !sheet || !tabRow) return;

        // Standard globale richiesto: Storica prima, Algoritmo+Analisi ultima.
        if (root.dataset.mergedAlgoAnalysis !== '1') {
          const algoritmoBtn = root.querySelector('[data-tab-target="algoritmo"]');
          const analisiBtn = root.querySelector('[data-tab-target="analisi"]');
          const storicaBtn = root.querySelector('[data-tab-target="storica"]');
          const metricheBtn = root.querySelector('[data-tab-target="metriche"]');
          const algoritmoPanel = root.querySelector('[data-tab-panel="algoritmo"]');
          const analisiPanel = root.querySelector('[data-tab-panel="analisi"]');
          const storicaPanel = root.querySelector('[data-tab-panel="storica"]');
          const metrichePanel = root.querySelector('[data-tab-panel="metriche"]');

          if (algoritmoBtn && analisiBtn && algoritmoPanel && analisiPanel) {
            const analysisIntro = analisiPanel.querySelector('[data-analysis-intro]');
            const analysisBox = analisiPanel.querySelector('.rounded-2xl');
            if (analysisIntro || analysisBox) {
              const mergeHost = document.createElement('section');
              mergeHost.className = 'mt-6 rounded-2xl border border-white/10 bg-midnight/50 px-4 py-3';
              mergeHost.innerHTML = '<h4 class="text-sm font-semibold text-white">Analisi sintetica</h4>';
              if (analysisIntro) {
                analysisIntro.classList.add('mt-2');
                mergeHost.appendChild(analysisIntro);
              }
              if (analysisBox) {
                analysisBox.classList.add('mt-3');
                mergeHost.appendChild(analysisBox);
              }
              algoritmoPanel.appendChild(mergeHost);
            }

            algoritmoBtn.textContent = 'Algoritmo + Analisi';
            analisiBtn.remove();
            analisiPanel.remove();
          }

          // Ordine finale tabs: Storica, Metriche, Algoritmo+Analisi
          [storicaBtn, metricheBtn, algoritmoBtn].forEach((btn) => {
            if (btn && btn.parentElement === tabRow) tabRow.appendChild(btn);
          });
          [storicaPanel, metrichePanel, algoritmoPanel].forEach((panel) => {
            if (panel && panel.parentElement === sheet) sheet.appendChild(panel);
          });
          root.dataset.mergedAlgoAnalysis = '1';
        }

        let buttons = Array.from(root.querySelectorAll('[data-tab-target]'));
        let panels = Array.from(root.querySelectorAll('[data-tab-panel]'));
        const showPanelLabel = root.dataset.tabPanelLabel !== 'off';
        const getLabelByTarget = (target) => {
          const button = buttons.find((btn) => btn.dataset.tabTarget === target);
          return button ? button.textContent.trim() : '';
        };
        const ensurePanelLabels = () => {
          if (!showPanelLabel) {
            panels.forEach((panel) => {
              panel.querySelectorAll(':scope > [data-tab-active-label]').forEach((label) => label.remove());
            });
            return;
          }
          panels.forEach((panel) => {
            let label = panel.querySelector(':scope > [data-tab-active-label]');
            if (!label) {
              label = document.createElement('p');
              label.className = 'tab-active-label';
              label.dataset.tabActiveLabel = '';
              label.setAttribute('aria-live', 'polite');
              panel.prepend(label);
            }
            label.textContent = getLabelByTarget(panel.dataset.tabPanel);
          });
        };
        const updateNotch = () => {
          const activeBtn = buttons.find((btn) => btn.classList.contains('is-active')) || buttons[0];
          if (!activeBtn) return;
          const rowRect = tabRow.getBoundingClientRect();
          const btnRect = activeBtn.getBoundingClientRect();
          const firstBtnRect = buttons[0]?.getBoundingClientRect();
          const left = Math.max(0, btnRect.left - rowRect.left);
          const width = Math.max(0, btnRect.width);
          const isWrapped = Boolean(firstBtnRect) && rowRect.height > (firstBtnRect.height + 6);
          const isOverflowing = tabRow.scrollWidth > (tabRow.clientWidth + 4);
          shell.classList.toggle('is-compact-tabs', isWrapped || isOverflowing);
          shell.style.setProperty('--active-notch-left', `${left.toFixed(2)}px`);
          shell.style.setProperty('--active-notch-width', `${width.toFixed(2)}px`);
        };
        const activate = (target) => {
          buttons.forEach((btn) => btn.classList.toggle('is-active', btn.dataset.tabTarget === target));
          panels.forEach((panel) => panel.classList.toggle('is-active', panel.dataset.tabPanel === target));
          if (editorialSection) {
            const showEditorial = target === 'algoritmo';
            editorialSection.hidden = !showEditorial;
            editorialSection.classList.toggle('hidden', !showEditorial);
          }
          updateNotch();
          ensureFixedSheetTitle();
        };
        const tabsRuntimeId = root.dataset.tabsRuntimeId || `sheet-tabs-${Math.random().toString(36).slice(2, 8)}`;
        root.dataset.tabsRuntimeId = tabsRuntimeId;
        const refreshTabsLayout = () => window.requestAnimationFrame(() => {
          updateNotch();
          ensureFixedSheetTitle();
        });
        buttons.forEach((btn) => {
          btn.addEventListener('click', () => activate(btn.dataset.tabTarget));
        });
        if (window.CC_PERF && typeof window.CC_PERF.onResize === 'function') {
          window.CC_PERF.onResize(tabsRuntimeId, refreshTabsLayout);
        } else {
          window.addEventListener('resize', refreshTabsLayout, { passive: true });
        }
        window.addEventListener('orientationchange', refreshTabsLayout, { passive: true });
        window.addEventListener('pageshow', refreshTabsLayout, { passive: true });
        document.addEventListener('visibilitychange', refreshTabsLayout, { passive: true });
        if (window.visualViewport) {
          window.visualViewport.addEventListener('resize', refreshTabsLayout, { passive: true });
        }
        if ('ResizeObserver' in window) {
          const observer = new ResizeObserver(() => refreshTabsLayout());
          observer.observe(shell);
          observer.observe(tabRow);
          root._tabsResizeObserver = observer;
        }
        ensurePanelLabels();
        // Rispetta URL hash se corrisponde a un tab esistente, altrimenti usa 'storica'
        const hashTarget = String(window.location.hash || '').replace('#', '').trim();
        const hashBtn = hashTarget ? buttons.find((btn) => btn.dataset.tabTarget === hashTarget) : null;
        const initialTarget = hashBtn
          ? hashTarget
          : (buttons.find((btn) => btn.dataset.tabTarget === 'storica')?.dataset.tabTarget ||
             (buttons.find((btn) => btn.classList.contains('is-active')) || buttons[0])?.dataset.tabTarget);
        if (initialTarget) activate(initialTarget);
        else refreshTabsLayout();
        // Scrivi hash URL al cambio tab (deep link)
        buttons.forEach((btn) => {
          btn.addEventListener('click', function () {
            try { history.replaceState(null, '', '#' + btn.dataset.tabTarget); } catch(e) {}
          });
        });
        window.setTimeout(refreshTabsLayout, 80);
        window.setTimeout(refreshTabsLayout, 220);
      });

      const historicalBody = document.querySelector('[data-historical-body]');
      const historicalPrev = document.querySelector('[data-historical-prev]');
      const historicalNext = document.querySelector('[data-historical-next]');
      const historicalPage = document.querySelector('[data-historical-page]');
      const rankingValueEl = document.querySelector('[data-ranking-value]');
      const rankingPositionEl = document.querySelector('[data-ranking-position]');
      if (!historicalBody) return;

      const historicalState = {
        rows: [],
        page: 1,
        pageSize: 100
      };
      let latestMetricsRows = null;
      let nextContestProposal = [];

      const normalizeInlineText = (value, maxLen = 240) => {
        const text = String(value || '').replace(/\s+/g, ' ').trim();
        if (!text) return '';
        if (text.length <= maxLen) return text;
        return `${text.slice(0, Math.max(0, maxLen - 1)).trimEnd()}...`;
      };

      const ensureLabCta = (host) => {
        if (!host) return;
        let cta = host.querySelector('[data-lab-cta]');
        if (!cta) {
          cta = document.createElement('a');
          cta.dataset.labCta = '1';
          cta.className = 'mt-4 inline-flex rounded-full border border-neon/70 bg-neon/10 px-4 py-2 text-sm font-semibold text-neon transition hover:-translate-y-1 hover:bg-neon/20';
          cta.target = '_self';
          host.appendChild(cta);
        }
        cta.href = LAB_TECH_URL;
        cta.textContent = 'Apri il Laboratorio tecnico completo';
      };

      const renderOperationalAlgorithmPanel = (summary = {}) => {
        const panel = document.querySelector('[data-tab-panel="algoritmo"]');
        const box = panel ? panel.querySelector('section[data-adsense-quality]') : null;
        if (!box) return;
        const intro = normalizeInlineText(summary.intro, 220) || 'Questa scheda mostra il funzionamento pratico del modulo in modo rapido.';
        const scope = normalizeInlineText(summary.scope, 220) || 'Usa la tab Storica e la tab Metrica per verificare andamento e coerenza nel tempo.';
        const output = normalizeInlineText(summary.output, 220) || 'La proposta resta comparativa: serve per orientarti, non per promettere esiti.';
        box.innerHTML = `
      <p class="mt-3 text-sm text-ash">${escapeHtml(intro)}</p>
      <p class="mt-3 text-sm text-ash">${escapeHtml(scope)}</p>
      <p class="mt-3 text-sm text-ash">${escapeHtml(output)}</p>
      <p class="mt-3 text-sm text-ash">La versione tecnica estesa, con note metodologiche complete, e centralizzata nel Laboratorio tecnico.</p>
    `;
        ensureFixedSheetTitle();
        ensureLabCta(box);
      };
      renderOperationalAlgorithmPanel();

      const updateHistoricalPager = () => {
        const totalPages = Math.max(1, Math.ceil(historicalState.rows.length / historicalState.pageSize));
        if (historicalPage) historicalPage.textContent = `Pagina ${historicalState.page} / ${totalPages}`;
        if (historicalPrev) historicalPrev.disabled = historicalState.page <= 1;
        if (historicalNext) historicalNext.disabled = historicalState.page >= totalPages;
      };
      const renderHistoricalRows = () => {
        const rows = historicalState.rows;
        if (!Array.isArray(rows) || rows.length === 0) {
          historicalBody.innerHTML = '<tr><td class="px-4 py-3 text-ash" colspan="2">Nessun dato storico disponibile.</td></tr>';
          updateHistoricalPager();
          return;
        }
        const start = (historicalState.page - 1) * historicalState.pageSize;
        const end = start + historicalState.pageSize;
        const pageRows = rows.slice(start, end);
        const historicalRowsHtml = pageRows.map(({ draw, picks }) => {
          const picksHtml = picks.map((pick) => {
            const cls = pick.hit ? 'historical-pick is-hit' : 'historical-pick';
            const decina = Math.min(9, Math.max(1, Math.ceil((parseInt(pick.value, 10) || 1) / 10)));
            return `<span class="${cls}" data-decina="${decina}">${escapeHtml(String(pick.value ?? ''))}</span>`;
          }).join('');
          return `
            <tr>
              <td class="w-[1%] whitespace-nowrap px-2 py-3 pr-1 text-ash">#${escapeHtml(String(draw ?? ''))}</td>
              <td class="px-2 py-3 pl-1">
                <div class="flex flex-wrap gap-2">${picksHtml}</div>
              </td>
            </tr>
          `;
        }).join('');

        let proposalRowHtml = '';
        if (historicalState.page === 1 && Array.isArray(nextContestProposal) && nextContestProposal.length === 6) {
          const proposalBalls = nextContestProposal
            .map((value) => {
              const decina = Math.min(9, Math.max(1, Math.ceil((parseInt(value, 10) || 1) / 10)));
              return `<span class="historical-pick is-proposal" data-decina="${decina}">${escapeHtml(String(value ?? ''))}</span>`;
            })
            .join('');
          proposalRowHtml = `
            <tr class="bg-neon/10">
              <td class="w-[1%] whitespace-nowrap px-2 py-3 pr-1 font-semibold text-neon">Proposta prossimo concorso</td>
              <td class="px-2 py-3 pl-1">
                <div class="flex flex-wrap gap-2">${proposalBalls}</div>
              </td>
            </tr>
          `;
        }

        historicalBody.innerHTML = `${proposalRowHtml}${historicalRowsHtml}`;
        updateHistoricalPager();
      };

      const parsePickTokens = (tokens) => {
        return tokens
          .filter(Boolean)
          .slice(0, 6)
          .map((token) => {
          const hit = token.startsWith('[') && token.endsWith(']');
          const numeric = token.replace(/[\[\]]/g, '');
          const value = /^\d+$/.test(numeric) ? numeric.padStart(2, '0') : numeric;
          return { value, hit };
        });
      };

      const parseArchive = (raw) => {
        const lines = String(raw || '')
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => line.length > 0 && !line.startsWith('#'));
        if (!lines.length) return [];

        const sample = lines[0];
        const semicolons = (sample.match(/;/g) || []).length;
        const commas = (sample.match(/,/g) || []).length;
        const delimiter = semicolons > commas ? ';' : ',';

        const rows = lines.map((line) => {
          const cells = line.split(delimiter).map((cell) => String(cell || '').trim());
          if (!cells.length) return null;

          const draw = cells[0];
          let picks = [];

          // draws.csv-like: NR. SEQUENZIALE,DATA,N1..N6
          if (cells.length >= 8) {
            picks = parsePickTokens(cells.slice(2, 8));
          } else if (cells.length >= 2) {
            // fallback legacy: concorso;sestina
            picks = parsePickTokens(cells[1].split(/\s+/).map((x) => x.trim()));
          }

          return { draw, picks };
        }).filter((row) => row && row.draw && row.picks.length > 0);

        // Skip header if present.
        return rows.filter((row) => !String(row.draw).toLowerCase().includes('nr. sequenziale') && String(row.draw).toLowerCase() !== 'concorso');
      };

      fetch('out/historical-db.csv', { cache: 'no-cache' })
        .then((res) => {
          if (!res.ok) throw new Error(`status ${res.status}`);
          return res.text();
        })
        .then((text) => {
          const orderedRows = parseArchive(text).sort((a, b) => {
            const aNum = Number.parseInt(String(a.draw), 10);
            const bNum = Number.parseInt(String(b.draw), 10);
            if (Number.isFinite(aNum) && Number.isFinite(bNum)) return bNum - aNum;
            return String(b.draw).localeCompare(String(a.draw));
          });
          historicalState.rows = orderedRows;
          historicalState.page = 1;
          renderHistoricalRows();
          setSummaryRanking(computeRanking([]));
          if (Array.isArray(latestMetricsRows)) {
            applyMetricsSheet(latestMetricsRows);
          }
        })
        .catch(() => {
          historicalBody.innerHTML = '<tr><td class="px-4 py-3 text-ash" colspan="2">Archivio non disponibile o formato non valido.</td></tr>';
          updateHistoricalPager();
        });

      if (historicalPrev) {
        historicalPrev.addEventListener('click', () => {
          if (historicalState.page <= 1) return;
          historicalState.page -= 1;
          renderHistoricalRows();
        });
      }
      if (historicalNext) {
        historicalNext.addEventListener('click', () => {
          const totalPages = Math.max(1, Math.ceil(historicalState.rows.length / historicalState.pageSize));
          if (historicalState.page >= totalPages) return;
          historicalState.page += 1;
          renderHistoricalRows();
        });
      }

      const parseCsvRows = (raw) => {
        const cleanCell = (value) => {
          const v = String(value || '').trim();
          if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
            return v.slice(1, -1).replace(/""/g, '"').trim();
          }
          return v;
        };
        const lines = String(raw || '')
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => line.length > 0 && !line.startsWith('#'));
        if (!lines.length) return { headers: [], rows: [] };
        const header = lines[0].split(',').map((x) => cleanCell(x));
        const rows = lines.slice(1).map((line) => {
          const cells = line.split(',').map((x) => cleanCell(x));
          if (cells.length <= header.length) return cells;
          const merged = cells.slice(0, header.length - 1);
          merged.push(cleanCell(cells.slice(header.length - 1).join(',').trim()));
          return merged;
        });
        return { headers: header, rows };
      };

      const parseNextContestProposal = (rawValue) => {
        const tokens = String(rawValue || '').match(/\d{1,2}/g) || [];
        return tokens.slice(0, 6).map((value) => value.padStart(2, '0'));
      };

      const asList = (value) => String(value || '')
        .split('|')
        .map((x) => x.trim())
        .filter(Boolean);

      const formatRanking = (value) => {
        if (!Number.isFinite(value)) return '--';
        return new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
      };
      const emitAlgoSheetData = (payload) => {
        try {
          document.dispatchEvent(new CustomEvent('secc:algo-sheet-data', { detail: payload || {} }));
        } catch (_) {}
      };
      const setSummaryRanking = (value) => {
        if (rankingValueEl) rankingValueEl.textContent = formatRanking(value);
      };
      const setSummaryPosition = (value) => {
        if (rankingPositionEl) rankingPositionEl.textContent = value || '--';
      };
      const computeRankingFromCounts = (exact) => {
        if (!exact) return NaN;
        let score = 0;
        for (let k = 0; k <= 6; k += 1) {
          score += (exact[k] || 0) * (RANKING_PAYOUTS[k] || 0);
        }
        return score;
      };
      const computeRankingFromHistoricalRows = (rows) => {
        const counts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, total: 0 };
        (rows || []).forEach((row) => {
          let hit = 0;
          (row.picks || []).forEach((pick) => {
            if (pick && pick.hit) hit += 1;
          });
          if (hit >= 0 && hit <= 6) {
            counts[hit] += 1;
            counts.total += 1;
          }
        });
        if (!counts.total) return NaN;
        return computeRankingFromCounts(counts);
      };

      const exactHitsFromHistorical = () => {
        const counts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, total: 0 };
        (historicalState.rows || []).forEach((row) => {
          let hit = 0;
          (row.picks || []).forEach((pick) => {
            if (pick && pick.hit) hit += 1;
          });
          if (hit >= 0 && hit <= 6) {
            counts[hit] += 1;
            counts.total += 1;
          }
        });
        return counts;
      };

      const exactHitsFromMetrics = (rows) => {
        const counts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, total: 0 };
        let hasAny = false;
        rows.forEach((r) => {
          const metric = String(r[0] || '').trim().toLowerCase();
          const rawValue = String(r[1] || '').trim();
          if (metric === 'distribuzione hit' || metric === 'distribuzione hit 0-6') {
            try {
              const parsed = JSON.parse(rawValue);
              for (let k = 0; k <= 6; k += 1) {
                const v = Number.parseInt(String(parsed[String(k)] ?? parsed[k] ?? 0), 10);
                if (Number.isFinite(v)) {
                  counts[k] = Math.max(0, v);
                  hasAny = true;
                }
              }
            } catch (_) {
              const matches = rawValue.matchAll(/(?:^|[\s|,;])([0-6])\s*[:=]\s*(\d+)/g);
              for (const match of matches) {
                const k = Number.parseInt(match[1], 10);
                const v = Number.parseInt(match[2], 10);
                if (Number.isFinite(k) && Number.isFinite(v)) {
                  counts[k] = Math.max(0, v);
                  hasAny = true;
                }
              }
            }
            return;
          }
          const v = Number.parseInt(rawValue.replace(/[^\d-]/g, ''), 10);
          if (!Number.isFinite(v)) return;
          const m = metric.match(/^con\s+([0-6])\s+hit$/);
          if (!m) return;
          const k = Number.parseInt(m[1], 10);
          counts[k] = Math.max(0, v);
          hasAny = true;
        });
        if (!hasAny) return null;
        counts.total = counts[0] + counts[1] + counts[2] + counts[3] + counts[4] + counts[5] + counts[6];
        return counts;
      };

      const computeRanking = (rows) => {
        const fromMetrics = exactHitsFromMetrics(rows || []);
        const fromHistorical = exactHitsFromHistorical();
        if (fromHistorical && fromHistorical.total > 0) {
          return computeRankingFromCounts(fromHistorical);
        }
        if (!fromMetrics && (!fromHistorical || fromHistorical.total <= 0)) {
          return NaN;
        }
        return computeRankingFromCounts(fromMetrics || fromHistorical);
      };
      const resolveCurrentAlgorithmId = () => {
        const parts = String(window.location.pathname || '').split('/').filter(Boolean);
        const idx = parts.indexOf('algs');
        if (idx < 0 || idx + 1 >= parts.length) return '';
        return parts[idx + 1];
      };
      const normalizePagePath = (value) => {
        let page = String(value || '').trim();
        if (!page) return '';
        if (!page.startsWith('/')) page = `/${page}`;
        if (!page.endsWith('/')) page = `${page}/`;
        return page;
      };
      const loadOfficialRankingForCurrent = () => {
        const currentId = resolveCurrentAlgorithmId();
        if (!currentId) return Promise.resolve(null);
        const rankingFetch = (typeof DataRegistry !== 'undefined')
          ? DataRegistry.load('algorithms.rankings_db').catch(() => fetch('../../../../data/precomputed/ranking.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null))
          : fetch('../../../../data/precomputed/ranking.json', { cache: 'no-cache' }).then(res => { if (!res.ok) throw new Error(`status ${res.status}`); return res.json(); });
        return rankingFetch.then((data) => {
          const rows = Array.isArray(data?.rows) ? data.rows : [];
          const idx = rows.findIndex((row) => {
            const seg = String(row?.page || '').replace(/\\/g, '/').replace(/\/$/, '').split('/').pop();
            return seg === currentId;
          });
          if (idx < 0) return null;
          const score = Number(rows[idx]?.ranking);
          return {
            score: Number.isFinite(score) ? score : NaN,
            position: idx + 1,
            total: rows.length,
            row: rows[idx]
          };
        }).catch(() => null);
      };
      // computeGlobalRankingPosition — usa ranking.json precomputato invece di
      // caricare tutti i card.json + historical-db.csv a runtime (N fetch → 1 fetch).
      const computeGlobalRankingPosition = () => {
        const currentId = resolveCurrentAlgorithmId();
        if (!currentId) {
          setSummaryPosition('--');
          return;
        }
        const _rankingFetch = (typeof DataRegistry !== 'undefined')
          ? DataRegistry.load('algorithms.rankings_db').catch(() => fetch('../../../../data/precomputed/ranking.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null))
          : fetch('../../../../data/precomputed/ranking.json', { cache: 'no-cache' }).then(res => { if (!res.ok) throw new Error(`status ${res.status}`); return res.json(); });
        _rankingFetch
          .then((data) => {
            const rows = Array.isArray(data?.rows) ? data.rows : [];
            const totalActive = rows.length;
            if (!totalActive) { setSummaryPosition('--'); return; }
            const idx = rows.findIndex((row) => {
              const seg = String(row?.page || '').replace(/\\/g, '/').replace(/\/$/, '').split('/').pop();
              return seg === currentId;
            });
            if (idx >= 0) {
              const score = typeof rows[idx].ranking === 'number' ? rows[idx].ranking : NaN;
              setSummaryPosition(`${idx + 1}/${totalActive}`);
              refreshAlgoTabRanking(score, `${idx + 1}/${totalActive}`);
              if (Number.isFinite(score)) setSummaryRanking(score);
            } else {
              setSummaryPosition(`--/${totalActive}`);
            }
          })
          .catch(() => {
            setSummaryPosition('--');
          });
      };

      // ─── Navigazione Prev/Next tra schede algoritmo ─────────────────────────
      const injectPrevNextNav = () => {
        const currentId = resolveCurrentAlgorithmId();
        if (!currentId) return;
        fetch('../../../../data/modules-manifest.json', { cache: 'no-cache' })
          .then(res => res.ok ? res.json() : null)
          .then(manifest => {
            const paths = (Array.isArray(manifest) ? manifest : [])
              .map(p => String(p || '').trim())
              .filter(p => p.includes('pages/algoritmi/algs/') && p.endsWith('/card.json'));
            // Ordina per slug alfanumerico (stesso ordine del catalogo)
            const ids = paths.map(p => {
              const m = p.match(/\/algs\/([^/]+)\/card\.json$/);
              return m ? m[1] : null;
            }).filter(Boolean);
            const idx = ids.indexOf(currentId);
            if (idx < 0 || ids.length < 2) return;
            const prevId = idx > 0 ? ids[idx - 1] : null;
            const nextId = idx < ids.length - 1 ? ids[idx + 1] : null;
            const prevHref = prevId ? `../${prevId}/` : null;
            const nextHref = nextId ? `../${nextId}/` : null;
            // Fetch titoli per prev/next
            const fetches = [
              prevHref ? fetch(`../../../../pages/algoritmi/algs/${prevId}/card.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null),
              nextHref ? fetch(`../../../../pages/algoritmi/algs/${nextId}/card.json`, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null)
            ];
            Promise.all(fetches).then(([prevCard, nextCard]) => {
              const prevTitle = prevCard?.title || prevId || '←';
              const nextTitle = nextCard?.title || nextId || '→';
              const nav = document.createElement('nav');
              nav.dataset.algPrevNext = '1';
              nav.setAttribute('aria-label', 'Navigazione algoritmi');
              nav.className = 'flex items-stretch justify-between gap-3 mt-8 pt-5 border-t border-white/10';
              nav.innerHTML = `
                ${prevHref
                  ? `<a href="${prevHref}" class="flex-1 flex items-center gap-2 rounded-xl border border-white/10 bg-midnight/60 px-4 py-3 text-sm text-ash hover:border-neon/50 hover:text-neon transition group" aria-label="Algoritmo precedente: ${prevTitle}">
                      <span class="text-lg leading-none group-hover:text-neon transition">←</span>
                      <span class="flex flex-col min-w-0"><span class="text-[.65rem] uppercase tracking-[.14em] text-ash/60 mb-0.5">Precedente</span><span class="truncate font-medium">${prevTitle}</span></span>
                     </a>`
                  : `<span class="flex-1"></span>`
                }
                <a href="../../" class="flex items-center gap-1 rounded-xl border border-white/8 bg-midnight/40 px-3 py-2 text-xs uppercase tracking-[.14em] text-ash/50 hover:text-neon hover:border-neon/40 transition">Catalogo</a>
                ${nextHref
                  ? `<a href="${nextHref}" class="flex-1 flex items-center justify-end gap-2 rounded-xl border border-white/10 bg-midnight/60 px-4 py-3 text-sm text-ash hover:border-neon/50 hover:text-neon transition group text-right" aria-label="Algoritmo successivo: ${nextTitle}">
                      <span class="flex flex-col min-w-0 items-end"><span class="text-[.65rem] uppercase tracking-[.14em] text-ash/60 mb-0.5">Successivo</span><span class="truncate font-medium">${nextTitle}</span></span>
                      <span class="text-lg leading-none group-hover:text-neon transition">→</span>
                     </a>`
                  : `<span class="flex-1"></span>`
                }
              `;
              const main = document.querySelector('main .content-box') || document.querySelector('main');
              if (main) main.appendChild(nav);
            }).catch(() => {});
          })
          .catch(() => {});
      };
      injectPrevNextNav();
      // ────────────────────────────────────────────────────────────────────────

      const applyAlgorithmSheet = (rows) => {
        const map = new Map(rows.map((r) => [String(r[0] || '').trim().toUpperCase(), String(r[1] || '').trim()]));
        const introEl = document.querySelector('[data-algo-intro]');
        const scopeEl = document.querySelector('[data-algo-scope]');
        const outputEl = document.querySelector('[data-algo-output]');
        const inputEl = document.querySelector('[data-algo-input]');
        const methodEl = document.querySelector('[data-algo-method]');
        const limitsEl = document.querySelector('[data-algo-limits]');

        if (introEl) introEl.textContent = map.get('INTRO') || '--';
        if (scopeEl) scopeEl.textContent = map.get('SCOPO') || '--';
        if (outputEl) outputEl.textContent = map.get('OUTPUT') || '--';

        const fillList = (el, values) => {
          if (!el) return;
          const list = asList(values);
          if (!list.length) {
            el.innerHTML = '<li>--</li>';
            return;
          }
          el.innerHTML = list.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
        };

        fillList(inputEl, map.get('INPUT'));
        fillList(methodEl, map.get('METODO'));
        fillList(limitsEl, map.get('LIMITI'));
        renderOperationalAlgorithmPanel({
          intro: map.get('INTRO'),
          scope: map.get('SCOPO'),
          output: map.get('OUTPUT')
        });
      };

      const applyMetricsSheet = (rows) => {
        const tbody = document.querySelector('[data-metrics-body]');
        const formatHitRateValue = (raw) => {
          const num = Number(String(raw || '').replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.'));
          if (!Number.isFinite(num)) return '--';
          return String(raw).includes('%') ? String(raw).trim() : ((num > 1 ? num : num * 100).toFixed(1) + '%');
        };
        if (!tbody) return;
        if (!rows.length) {
          tbody.innerHTML = '<tr><td class="px-4 py-3 text-ash" colspan="3">Nessuna metrica disponibile.</td></tr>';
          setSummaryRanking(computeRanking([]));
          return;
        }

        const cards = new Map();
        document.querySelectorAll('[data-metric-card]').forEach((el) => {
          cards.set(String(el.getAttribute('data-metric-card') || '').trim().toLowerCase(), el);
        });
        const lastTrainedEl = document.querySelector('[data-last-trained]');
        const nextPickEl = document.querySelector('[data-next-pick]');

        let extractedProposal = [];
        let html = rows.map((r) => {
          const metric = String(r[0] || '').trim();
          const value = String(r[1] || '').trim();
          const note = String(r[2] || '').trim();
          const key = metric.toLowerCase();
          const cardEl = cards.get(key);
          if (cardEl) cardEl.textContent = value || '--';
          if (key === 'ultimo concorso calcolato' && lastTrainedEl) {
            lastTrainedEl.textContent = value || '--';
          }
          if (key === 'sestina proposta (prossimo concorso)' && nextPickEl) {
            nextPickEl.textContent = value || '--';
          }
          if (key.includes('sestina proposta')) {
            extractedProposal = parseNextContestProposal(value);
          }
          const displayMetric = key === 'ranking' ? 'Classifica' : metric;
          return `<tr><td class="px-4 py-3 text-ash">${escapeHtml(displayMetric)}</td><td class="px-4 py-3 text-white">${escapeHtml(value) || '--'}</td><td class="px-4 py-3 text-ash">${escapeHtml(note) || '-'}</td></tr>`;
        }).join('');

        const hasRankingRow = rows.some((r) => String(r[0] || '').trim().toLowerCase() === 'ranking');
        let rankingValue = NaN;
        if (hasRankingRow) {
          const rankingRow = rows.find((r) => String(r[0] || '').trim().toLowerCase() === 'ranking');
          const rawValue = String((rankingRow && rankingRow[1]) || '').replace(/\./g, '').replace(',', '.');
          const parsedValue = Number.parseFloat(rawValue);
          if (Number.isFinite(parsedValue)) rankingValue = parsedValue;
        }
        tbody.innerHTML = html;
        nextContestProposal = extractedProposal;
        refreshAlgoTabProposal(nextContestProposal); // aggiorna tab Algoritmo
        if (historicalState.rows.length) {
          renderHistoricalRows();
        }
        if (Number.isFinite(rankingValue)) {
          setSummaryRanking(rankingValue);
          refreshAlgoTabRanking(rankingValue, null); // aggiorna KPI nel tab Algoritmo
        }
        const metricsPayload = {
          draws_covered: cards.get('concorsi analizzati')?.textContent || null,
          avg_hits: cards.get('media hit/sestina')?.textContent || null,
          hit_rate_gte_2: formatHitRateValue(cards.get('hit rate >= 2')?.textContent || ''),
          best_streak: cards.get('best streak')?.textContent || null
        };
        emitAlgoSheetData({
          source: 'metrics-db-local-fallback',
          ranking: formatRanking(rankingValue),
          rankingRaw: null,
          metrics: metricsPayload
        });
        loadOfficialRankingForCurrent().then((official) => {
          if (!official || !Number.isFinite(official.score)) return;
          setSummaryRanking(official.score);
          setSummaryPosition(`${official.position}/${official.total}`);
          refreshAlgoTabRanking(official.score, `${official.position}/${official.total}`);
          emitAlgoSheetData({
            source: 'precomputed-ranking',
            ranking: formatRanking(official.score),
            rankingRaw: official.score,
            metrics: metricsPayload
          });
        });
      };

      const applyAnalysisText = (rawText) => {
        const textEl = document.querySelector('[data-analysis-text]');
        if (!textEl) return;
        const text = String(rawText || '').trim();
        if (!text) {
          textEl.textContent = 'Approfondimento completo disponibile nel Laboratorio tecnico.';
          ensureLabCta(textEl.closest('.rounded-2xl') || textEl.parentElement);
          return;
        }
        const preview = normalizeInlineText(text, 260);
        textEl.textContent = `${preview}\n\nPer la versione completa apri il Laboratorio tecnico, sezione moduli.`;
        ensureLabCta(textEl.closest('.rounded-2xl') || textEl.parentElement);
      };

      // ─── Pre-carica snapshot.json: idrata KPI immediatamente, evita i valori "--" ─
      const applySnapshot = (snap) => {
        if (!snap || typeof snap !== 'object') return;

        // Sestina proposta dal snapshot
        const snapProposal = Array.isArray(snap.proposal) ? snap.proposal.map(Number).filter(n => n >= 1 && n <= 90) : [];
        if (snapProposal.length > 0) {
          nextContestProposal = snapProposal.map(v => String(v).padStart(2, '0'));
          refreshAlgoTabProposal(nextContestProposal);
        }

        // Metrica: ultimo concorso calcolato
        const lastSeq = snap.last_seq;
        const lastDate = snap.last_date || '';
        const lastTrainedEl = document.querySelector('[data-last-trained]');
        if (lastTrainedEl && lastSeq) {
          lastTrainedEl.textContent = lastDate ? `${lastSeq} (${lastDate})` : String(lastSeq);
        }

        // Metriche come data-metric-card
        const m = snap.metrics || {};
        const formatHitRate = (value) => {
          if (value == null || value === '') return null;
          const num = Number(value);
          if (!Number.isFinite(num)) return null;
          return (num > 1 ? num : num * 100).toFixed(1) + '%';
        };
        const metricMap = {
          'concorsi analizzati': m.draws_covered != null ? String(m.draws_covered) : null,
          'media hit/sestina': m.avg_hits != null ? Number(m.avg_hits).toFixed(2) : null,
          'hit rate >= 2': formatHitRate(m.hit_rate_gte_2),
          'hit rate >= 3': formatHitRate(m.hit_rate_gte_3),
          'best streak': m.best_streak != null ? String(m.best_streak) : null,
        };
        document.querySelectorAll('[data-metric-card]').forEach((el) => {
          const key = String(el.getAttribute('data-metric-card') || '').trim().toLowerCase();
          if (metricMap[key] != null) el.textContent = metricMap[key];
        });

        // Metrics table: popola se il tbody è ancora vuoto / ha scheletro
        const tbody = document.querySelector('[data-metrics-body]');
        if (tbody && !latestMetricsRows) {
          const rows = [];
          if (lastSeq) rows.push({ label: 'Ultimo concorso calcolato', value: lastDate ? `${lastSeq} (${lastDate})` : String(lastSeq) });
          if (m.draws_covered != null) rows.push({ label: 'Concorsi analizzati', value: String(m.draws_covered) });
          if (m.avg_hits != null) rows.push({ label: 'Media hit/sestina', value: Number(m.avg_hits).toFixed(2) });
          if (m.hit_rate_gte_2 != null) rows.push({ label: 'Hit rate ≥ 2', value: formatHitRate(m.hit_rate_gte_2) });
          if (m.hit_rate_gte_3 != null) rows.push({ label: 'Hit rate ≥ 3', value: formatHitRate(m.hit_rate_gte_3) });
          if (m.best_streak != null) rows.push({ label: 'Best streak', value: String(m.best_streak) });
          // Finestre
          if (snap.windows) {
            Object.entries(snap.windows).sort((a,b) => Number(a[0])-Number(b[0])).forEach(([w, wv]) => {
              if (wv.avg_hits != null) rows.push({ label: `Media hit ultimi ${w}`, value: Number(wv.avg_hits).toFixed(2) });
            });
          }
          if (rows.length > 0) {
            tbody.innerHTML = rows.map(r =>
              `<tr><td class="px-4 py-3 text-ash">${escapeHtml(r.label)}</td><td class="px-4 py-3 text-white">${escapeHtml(r.value)}</td><td class="px-4 py-3 text-ash">da snapshot</td></tr>`
            ).join('');
          }
        }

        // Explanation: "Perché questi numeri?"
        const explanation = Array.isArray(snap.explanation) ? snap.explanation.filter(Boolean) : [];
        if (explanation.length > 0) {
          const existingExpl = document.querySelector('[data-snap-explanation]');
          if (!existingExpl) {
            const algPanel = document.querySelector('[data-tab-panel="algoritmo"]');
            if (algPanel) {
              const explDiv = document.createElement('div');
              explDiv.dataset.snapExplanation = '1';
              explDiv.className = 'rounded-xl border border-white/10 bg-midnight/50 px-4 py-3 mt-4';
              explDiv.innerHTML = `<h4 class="text-xs uppercase tracking-[0.18em] text-ash/70 mb-2">Perché questi numeri?</h4>
                <ul class="space-y-1 text-sm text-ash/90">${explanation.map(e => `<li class="flex gap-2"><span class="text-neon/60">·</span> ${escapeHtml(e)}</li>`).join('')}</ul>`;
              algPanel.appendChild(explDiv);
            }
          }
        }

        // Badge stato snapshot (generato il / stale)
        const genAt = snap.generated_at || '';
        const snapSect = document.querySelector('[data-algo-sestina-section]');
        if (snapSect && genAt) {
          const note = snapSect.querySelector('p.italic') || snapSect.querySelector('p:last-child');
          if (note) note.textContent = `Snapshot: ${genAt.slice(0, 16).replace('T', ' ')}`;
        }

        emitAlgoSheetData({
          source: 'snapshot',
          ranking: rankingValueEl ? String(rankingValueEl.textContent || '').trim() : null,
          rankingRaw: null,
          metrics: {
            draws_covered: metricMap['concorsi analizzati'],
            avg_hits: metricMap['media hit/sestina'],
            hit_rate_gte_2: metricMap['hit rate >= 2'],
            best_streak: metricMap['best streak']
          }
        });
      };

      // Carica snapshot.json PRIMA dei CSV per pre-popolare senza "--"
      fetch('out/snapshot.json', { cache: 'no-cache' })
        .then((res) => res.ok ? res.json() : null)
        .then((snap) => { if (snap) applySnapshot(snap); })
        .catch(() => {});

      // CSV: sovrascrivono il snapshot con dati più completi se disponibili
      fetch('out/algorithm-sheet.csv', { cache: 'no-cache' })
        .then((res) => {
          if (!res.ok) throw new Error(`status ${res.status}`);
          return res.text();
        })
        .then((text) => {
          const parsed = parseCsvRows(text);
          applyAlgorithmSheet(parsed.rows);
        })
        .catch(() => {
          const introEl = document.querySelector('[data-algo-intro]');
          if (introEl && introEl.textContent === '--') introEl.textContent = 'Scheda algoritmo non disponibile.';
          renderOperationalAlgorithmPanel();
        });

      fetch('out/metrics-db.csv', { cache: 'no-cache' })
        .then((res) => {
          if (!res.ok) throw new Error(`status ${res.status}`);
          return res.text();
        })
        .then((text) => {
          const parsed = parseCsvRows(text);
          latestMetricsRows = parsed.rows;
          applyMetricsSheet(parsed.rows);
        })
        .catch(() => {
          // Il snapshot ha già popolato i valori — non mostrare errore se abbiamo dati
          const tbody = document.querySelector('[data-metrics-body]');
          if (tbody && !tbody.querySelector('tr td:not(.text-ash)')) {
            tbody.innerHTML = '<tr><td class="px-4 py-3 text-ash" colspan="3">Metriche CSV non disponibili.</td></tr>';
          }
          setSummaryRanking(computeRanking([]));
        });

      fetch('out/analysis.txt', { cache: 'no-cache' })
        .then((res) => {
          if (!res.ok) throw new Error(`status ${res.status}`);
          return res.text();
        })
        .then((text) => {
          applyAnalysisText(text);
        })

        .catch(() => {
          const textEl = document.querySelector('[data-analysis-text]');
          if (textEl) textEl.textContent = 'Analisi non disponibile.';
        });

      computeGlobalRankingPosition();
    });
})();
