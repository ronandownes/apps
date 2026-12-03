// Abelo global footprint map
(() => {
  const initAbeloMap = () => {
  const mapHost = document.querySelector('[data-abelo-map] #abeloWorldMap');
  if (!mapHost || mapHost.dataset.mapReady === 'true') return;
  mapHost.dataset.mapReady = 'true';

  const placements = [
    {lat:53.35,lng:-6.26,title:'Ireland — Emerald Airlines',source:'https://abelo.aero/wp-content/uploads/2026/08/Press-Release-Aergo-JULY2026-Updated-05.08.2026-003.pdf',date:'2026',aircraftCount:1,type:'ATR 72-600 · working Aergo allocation',evidence:'RECENT TRANSACTION',history:'One aircraft in the six-aircraft Aergo portfolio acquired by Abelo with its lease attached to Emerald Airlines. The individual type is a working allocation for this proof of concept.'},
    {lat:59.33,lng:18.07,title:'Sweden — Braathens Regional Airways',source:'https://abelo.aero/abelo-to-acquire-three-atr-72-600-aircraft-on-lease-to-braathens/',date:'2025',aircraftCount:3,type:'ATR 72-600',evidence:'RECENT TRANSACTION',history:'Three ATR 72-600s acquired with Braathens leases already attached.'},
    {lat:37.98,lng:23.72,title:'Greece — SKY express',source:'https://abelo.aero/abelo-sky-express-collaboration-continues-with-two-brand-new-atr-72-600/',source2:'https://avitrader.com/2019/07/03/elix-aviation-capital-delivers-two-atr-72-500-to-sky-express/',date:'2019–2024',aircraftCount:4,type:'ATR 72 · Elix/Abelo lineage',evidence:'DOCUMENTED LINEAGE',history:'Two ATR 72-500s were delivered by Elix in 2019 and two new ATR 72-600s by Abelo in 2024. The four-aircraft figure is a lineage total rather than a claim that all four remained simultaneously on lease in 2026.'},
    {lat:37.98,lng:23.72,title:'Greece — Olympic Air',source:'https://abelo.aero/abelo-leases-new-aircraft-to-olympic-air/',date:'2024',aircraftCount:1,type:'ATR 72-600',evidence:'RECENT TRANSACTION',history:'One new ATR 72-600 delivered on lease to Olympic Air.'},
    {lat:28.12,lng:-15.44,title:'Spain — Binter Canarias',source:'https://abelo.aero/wp-content/uploads/2026/08/Press-Release-Aergo-JULY2026-Updated-05.08.2026-003.pdf',date:'2026',aircraftCount:1,type:'ATR 72-600 · working Aergo allocation',evidence:'RECENT TRANSACTION',history:'One aircraft in the Aergo six-aircraft acquisition remained on lease to Binter Canarias; type allocation is reconstructed for this demonstrator.'},
    {lat:4.71,lng:-74.07,title:'Colombia — SATENA',source:'https://abelo.aero/abelo-announces-follow-on-atr-aircraft-placement-with-colombian-regional-operator-satena/',date:'2025–2026',aircraftCount:2,type:'1 ATR 42-600 + 1 ATR 72-600',evidence:'RECENT TRANSACTION',history:'An ATR 42-600 was followed by an ATR 72-600 as SATENA modernised its regional fleet.'},
    {lat:4.18,lng:73.51,title:'Maldives — Maldivian',source:'https://abelo.aero/abelo-delivers-second-atr-42-600-to-maldivian-under-edc-backed-finance-lease/',date:'2024–2025',aircraftCount:2,type:'ATR 42-600',evidence:'RECENT TRANSACTION',history:'Two new ATR 42-600s were delivered under Abelo finance-lease structures.'},
    {lat:23.81,lng:90.41,title:'Bangladesh — Air Astra',source:'https://abelo.aero/abelo-is-pleased-to-announce-the-delivery-of-three-brand-new-atr-72-600-aircraft-to-air-astra/',date:'2026',aircraftCount:3,type:'ATR 72-600',evidence:'RECENT TRANSACTION',history:'Three brand-new ATR 72-600s delivered to Air Astra.'},
    {lat:-4.33,lng:15.31,title:'DR Congo — Ethiopian Airlines / Air Congo',source:'https://abelo.aero/abelo-leases-two-new-atr-72-600-aircraft-to-ethiopian-airlines-for-african-operations-11-march-2026/',date:'2026',aircraftCount:2,type:'ATR 72-600',evidence:'RECENT TRANSACTION',history:'Two new ATR 72-600s leased to Ethiopian Airlines Group for Air Congo operations.'},
    {lat:-6.21,lng:106.85,title:'Indonesia — Citilink / Garuda Indonesia',source:'https://abelo.aero/wp-content/uploads/2026/08/Press-Release-Aergo-JULY2026-Updated-05.08.2026-003.pdf',date:'2026',aircraftCount:2,type:'ATR 72-600 · working Aergo allocation',evidence:'RECENT TRANSACTION',history:'Two aircraft in the Aergo portfolio were associated with the Indonesian lessee group. Public source wording differs between Citilink and Garuda; retained here as one placement group.'},
    {lat:-31.95,lng:115.86,title:'Australia — National Jet Express',source:'https://abelo.aero/wp-content/uploads/2026/08/Press-Release-Aergo-JULY2026-Updated-05.08.2026-003.pdf',date:'2026',aircraftCount:1,type:'Dash 8-400 · working Aergo allocation',evidence:'RECENT TRANSACTION',history:'One aircraft in the Aergo acquisition remained on lease to National Jet Express.'},
    {lat:14.60,lng:120.98,title:'Philippines — Philippine Airlines',source:'https://abelo.aero/wp-content/uploads/2026/08/Press-Release-Aergo-JULY2026-Updated-05.08.2026-003.pdf',date:'2026',aircraftCount:1,type:'Dash 8-400 · working Aergo allocation',evidence:'RECENT TRANSACTION',history:'One aircraft in the Aergo acquisition remained on lease to Philippine Airlines.'},
    {lat:-31.95,lng:115.86,title:'Australia — Aerlink / Air Navigator Group',source:'https://abelo.aero/abelo-delivers-atr72-500-msn-762-to-air-navigator-group/',date:'2026',aircraftCount:1,type:'ATR 72-500 · MSN 762',evidence:'AIRFRAME VERIFIED',history:'MSN 762 was transitioned from Blue Islands and delivered to Aerlink / Air Navigator Group.'},
    {lat:28.46,lng:77.03,title:'India — IndiGo',source:'https://abelo.aero/abelo-expands-fleet-with-acquisition-of-four-atr72-600-aircraft-and-welcomes-indigo-as-a-new-partner/',date:'2024',aircraftCount:4,type:'ATR 72-600',evidence:'RECENT TRANSACTION',history:'Four ATR 72-600s acquired with existing IndiGo leases attached.'},
    {lat:28.56,lng:77.10,title:'India — Alliance Air',source:'https://platform.airfinanceglobal.com/Widget/SaveAsPDF/3537303',date:'2016',aircraftCount:3,type:'ATR 72-600',evidence:'ELIX LINEAGE',history:'Three new ATR 72-600s were documented on long leases from Elix to Alliance Air.'},
    {lat:-1.29,lng:36.82,title:'Kenya — Renegade Air',source:'https://abelo.aero/abelo-announces-atr72-cargo-conversion-delivery-to-renegade-airline-in-kenya/',source2:'https://aviationweek.com/air-transport/renegade-airlines',date:'2021–2024',aircraftCount:2,type:'1 ATR 72-500F + 1 Dash 8-300',evidence:'DOCUMENTED LINEAGE',history:'The lineage includes a Dash 8-300 leased from Elix and the later Abelo ATR 72 cargo conversion.'},
    {lat:-18.88,lng:47.51,title:'Madagascar — Madagascar Airlines',source:'https://madagascarairlines.com/fileadmin/user_upload/actualites/JOINT_PRESS_RELEASE_MD-Abelo_062325.pdf',date:'2025',aircraftCount:2,type:'ATR 72-500 + ATR 72-600',evidence:'AIRFRAME VERIFIED',history:'Lease extensions cover 5R-MJF (MSN 698, ATR 72-500) and 5R-EJB (MSN 1248, ATR 72-600).'},
    {lat:-1.29,lng:36.82,title:'Kenya — AirKenya',source:'https://www.ch-aviation.com/news/99561-airkenya-receives-first-dash-8-200',date:'2021',aircraftCount:1,type:'Dash 8-200 · MSN 516',evidence:'ELIX LINEAGE',history:'AirKenya took MSN 516 on lease from Elix, its first Dash 8-200 from the lessor.'},
    {lat:-1.29,lng:36.82,title:'Kenya — Safarilink',source:'https://avitrader.com/2020/02/24/elix-aviation-capital-delivers-one-bombardier-dash-8-q200-to-safarilink/',date:'2019–2020',aircraftCount:2,type:'Dash 8-200',evidence:'ELIX LINEAGE',history:'Elix delivered two Dash 8 Q200 aircraft to Safarilink across 2019 and 2020.'},
    {lat:0.39,lng:9.45,title:'Gabon — Afrijet',source:'https://avitrader.com/2019/07/18/elix-aviation-capital-delivers-atr-42-500-to-afrijet/',date:'2019',aircraftCount:1,type:'ATR 42-500 · MSN 633',evidence:'ELIX LINEAGE',history:'Elix delivered ATR 42-500 MSN 633 to Afrijet in Libreville.'},
    {lat:3.14,lng:101.69,title:'Malaysia — Berjaya Air',source:'https://www.avitrader.com/wp-content/uploads/2018/06/AviTrader_Weekly_Headline_News_2018-06-04.pdf',source2:'https://www.planespotters.net/airframe/atr-42-9m-jog-berjaya-air/r6v1pz',date:'2018–2022',aircraftCount:2,type:'ATR 42-500 · Elix lineage',evidence:'DOCUMENTED LINEAGE',history:'Public aircraft histories identify two Elix-linked ATR 42-500 placements with Berjaya Air across the period.'},
    {lat:51.05,lng:-114.07,title:'Canada — WestJet Encore',source:'https://aviator.aero/press/elix-aviation-capital-to-lease-two-bombardier-q400-to-westjet-encore',date:'2018',aircraftCount:2,type:'Dash 8-400',evidence:'ELIX LINEAGE',history:'Elix completed lease agreements for two Q400 aircraft with WestJet Encore.'},
    {lat:41.50,lng:-81.69,title:'United States — CommutAir',source:'https://www.commuteair.com/2018/08/30/insidemro-airlines-how-a-united-regional-carrier-is-growing/',date:'Legacy',aircraftCount:3,type:'Dash 8-200 · representative subset',evidence:'WORKING RECONSTRUCTION',history:'CommutAir publicly described a much larger Elix Q200 relationship. Three aircraft are retained here as a conservative representative subset so the proof-of-concept portfolio reconciles without pretending every historic airframe remained in Abelo.'},
    {lat:38.34,lng:-75.51,title:'United States — Piedmont Airlines',source:'https://www.scribd.com/document/689401735/aircraft-report',date:'Legacy',aircraftCount:5,type:'Dash 8-300 · representative subset',evidence:'WORKING RECONSTRUCTION',history:'Historic fleet intelligence ties Piedmont Dash 8-300 aircraft to Elix. Five are retained in the working reconstruction rather than carrying forward the full historical exposure.'},
    {lat:47.45,lng:-122.31,title:'United States — Horizon Air',source:'https://www.scribd.com/document/689401735/aircraft-report',date:'Legacy',aircraftCount:3,type:'Dash 8-200 · representative subset',evidence:'WORKING RECONSTRUCTION',history:'Historic fleet intelligence ties Horizon Dash 8-200 aircraft to Elix. Three are retained as a representative lineage subset.'},
    {lat:-23.55,lng:-46.63,title:'Brazil — VoePass / MAP lineage',source:'https://www.planespotters.net/airframe/atr-72-pr-pdw-voepass/3v49jy',source2:'https://www.planespotters.net/airframe/atr-72-pr-pdy-voepass/r75o4y',date:'2022–2026',aircraftCount:2,type:'ATR 72-500',evidence:'AIRFRAME LINEAGE',history:'Two former Elix ATR 72-500 airframes are documented in the VoePass / MAP lineage.'}
  ];

  const firstDocumentedYear = p => {
    const years = String(p.date || '').match(/\b(?:19|20)\d{2}\b/g);
    return years && years.length ? Number(years[0]) : 0;
  };

  // Order customers newest -> oldest for display, but number them oldest -> newest.
  // Pin 1 is the oldest documented relationship; the highest pin number is the newest.
  // Same-year customers keep their source order; that tie-break is display-only.
  const rankedPlacements = placements
    .map((p, sourceIndex) => ({
      ...p,
      sourceIndex,
      customerYear: firstDocumentedYear(p)
    }))
    .sort((a, b) => (b.customerYear - a.customerYear) || (a.sourceIndex - b.sourceIndex))
    .map((p, index, ordered) => ({ ...p, recencyRank: ordered.length - index }));

  // Keep the geographic anchor exact, but visually separate customers sharing a city.
  // A small proximity threshold also catches slightly different city-centre coordinates.
  const pinOffsets = (() => {
    const clusters = [];
    rankedPlacements.forEach(p => {
      let cluster = clusters.find(c =>
        Math.abs(c.lat - p.lat) <= 0.35 && Math.abs(c.lng - p.lng) <= 0.35
      );
      if (!cluster) {
        cluster = { lat: p.lat, lng: p.lng, items: [] };
        clusters.push(cluster);
      }
      cluster.items.push(p);
    });

    const offsets = new Map();
    clusters.forEach(cluster => {
      const n = cluster.items.length;
      if (n === 1) {
        offsets.set(cluster.items[0].sourceIndex, { x: 0, y: 0 });
        return;
      }
      const radius = n === 2 ? 18 : 22;
      cluster.items.forEach((p, i) => {
        const angle = -Math.PI / 2 + (2 * Math.PI * i / n);
        offsets.set(p.sourceIndex, {
          x: Math.round(Math.cos(angle) * radius),
          y: Math.round(Math.sin(angle) * radius)
        });
      });
    });
    return offsets;
  })();

  const loadLeaflet = () => new Promise((resolve, reject) => {
    if (window.L) return resolve(window.L);

    if (!document.querySelector('link[data-leaflet-css]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.crossOrigin = '';
      link.dataset.leafletCss = 'true';
      document.head.appendChild(link);
    }

    const existing = document.querySelector('script[data-leaflet-js]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.L), { once: true });
      existing.addEventListener('error', reject, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.crossOrigin = '';
    script.dataset.leafletJs = 'true';
    script.onload = () => resolve(window.L);
    script.onerror = reject;
    document.head.appendChild(script);
  });

  const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
  }[ch]));

  const customerName = p => p.title.includes('—')
    ? p.title.split('—').slice(1).join('—').trim()
    : p.title;

  const countryName = p => p.title.includes('—')
    ? p.title.split('—')[0].trim()
    : 'Other';

  const regionCountries = {
    'Europe': ['Ireland', 'Spain', 'Sweden', 'Greece'],
    'Africa': ['DR Congo', 'Madagascar', 'Kenya', 'Gabon'],
    'Asia': ['Bangladesh', 'Indonesia', 'Philippines', 'Maldives', 'India', 'Malaysia'],
    'Oceania': ['Australia'],
    'Americas': ['Colombia', 'Brazil', 'Canada', 'United States']
  };
  const regionForCountry = country => {
    const match = Object.entries(regionCountries).find(([, countries]) => countries.includes(country));
    return match ? match[0] : 'Other';
  };
  const regionOrder = ['Europe', 'Africa', 'Asia', 'Oceania', 'Americas'];

  const countries = [...new Set(rankedPlacements.map(countryName))];
  const regions = regionOrder.filter(region =>
    rankedPlacements.some(p => regionForCountry(countryName(p)) === region)
  );
  const countryHue = new Map(
    countries.map((country, index) => [country, Math.round((index * 360) / countries.length)])
  );

  const countryColor = country => `hsl(${countryHue.get(country) ?? 210} 68% 43%)`;
  const countryTint = country => `hsl(${countryHue.get(country) ?? 210} 70% 96%)`;
  const countryNumber = new Map(
    [...countries].sort((a,b) => a.localeCompare(b)).map((country, index) => [country, index + 1])
  );
  const AIRFRAME_COLOURS = new Map([
    ['ATR 42-500', '#0f766e'],
    ['ATR 42-600', '#16a34a'],
    ['ATR 72-500', '#d97706'],
    ['ATR 72-500F', '#7c3aed'],
    ['ATR 72-600', '#2563eb'],
    ['Dash 8-200', '#be123c'],
    ['Dash 8-300', '#c026d3'],
    ['Dash 8-400', '#ea580c']
  ]);
  const aircraftColor = model => AIRFRAME_COLOURS.get(String(model || '')) || '#64748b';
  const aircraftTint = model => {
    const value = String(model || '');
    const tints = {
      'ATR 42-500': '#ecfdf9',
      'ATR 42-600': '#f0fdf4',
      'ATR 72-500': '#fff7ed',
      'ATR 72-500F': '#f5f3ff',
      'ATR 72-600': '#eff6ff',
      'Dash 8-200': '#fff1f2',
      'Dash 8-300': '#fdf4ff',
      'Dash 8-400': '#fff7ed'
    };
    return tints[value] || '#f8fafc';
  };

  rankedPlacements.forEach(p => {
    p.country = countryName(p);
    p.customer = customerName(p);
    p.region = regionForCountry(p.country);
  });

  const filterHost = document.createElement('div');
  filterHost.className = 'abelo-filter-panel';
  filterHost.dataset.noGlossary = '';
  filterHost.innerHTML = `
    <div class="abelo-filter-head">
      <div>
        <strong>Filters</strong>
        <span class="abelo-filter-status" data-abelo-filter-status></span>
        <span class="abelo-filter-hint">Click to add · double-click to remove a selection</span>
      </div>
      <button type="button" class="abelo-filter-clear" data-abelo-clear>Clear filters</button>
    </div>
    <details class="abelo-filter-details">
      <summary><span>Countries</span></summary>
      <div class="abelo-filter-grid abelo-filter-grid--countries" data-abelo-country-filters></div>
    </details>
    <details class="abelo-filter-details">
      <summary><span>Aircraft type</span></summary>
      <div class="abelo-filter-grid abelo-filter-grid--models" data-abelo-model-filters></div>
    </details>
    <details class="abelo-filter-details">
      <summary><span>Lessee</span></summary>
      <div class="abelo-filter-grid abelo-filter-grid--lessees" data-abelo-lessee-filters></div>
    </details>
  `;
  mapHost.parentElement.appendChild(filterHost);

  const mobilePanel = document.createElement('section');
  mobilePanel.className = 'abelo-mobile-controls';
  mobilePanel.dataset.noGlossary = '';
  mobilePanel.innerHTML = `
    <div class="abelo-mobile-controls__head">
      <div>
        <strong>Fleet filters</strong>
        <span data-abelo-mobile-status>Tap one or more aircraft types.</span>
      </div>
      <div class="abelo-mobile-controls__actions">
        <button type="button" class="abelo-mobile-control-btn" data-abelo-mobile-toggle>Hide filters</button>
        <button type="button" class="abelo-mobile-control-btn" data-abelo-mobile-fullscreen>Full screen</button>
      </div>
    </div>
    <div class="abelo-mobile-controls__body" data-abelo-mobile-body>
      <div class="abelo-mobile-tabs" aria-label="Fleet filter">
        <label class="is-active"><input type="checkbox" data-abelo-mobile-view="aircraft" checked> <span>Airframes</span></label>
        <label><input type="checkbox" data-abelo-mobile-view="lessees"> <span>Lessees</span></label>
      </div>
      <div class="abelo-mobile-pane" data-abelo-mobile-pane="aircraft">
        <div class="abelo-filter-grid abelo-filter-grid--models" data-abelo-mobile-models></div>
      </div>
      <div class="abelo-mobile-pane" data-abelo-mobile-pane="lessees" hidden>
        <div class="abelo-filter-grid abelo-filter-grid--lessees" data-abelo-mobile-lessees></div>
      </div>
      <div class="abelo-mobile-controls__footer">
        <span>Tap several to compare. Tap again to remove.</span>
        <button type="button" class="abelo-filter-clear" data-abelo-mobile-clear>Clear selections</button>
      </div>
    </div>
  `;
  mapHost.insertAdjacentElement('afterend', mobilePanel);

  const mobileModelHost = mobilePanel.querySelector('[data-abelo-mobile-models]');
  const mobileLesseeHost = mobilePanel.querySelector('[data-abelo-mobile-lessees]');
  const mobileStatus = mobilePanel.querySelector('[data-abelo-mobile-status]');
  const mobileClear = mobilePanel.querySelector('[data-abelo-mobile-clear]');
  const mobileBody = mobilePanel.querySelector('[data-abelo-mobile-body]');
  const mobileToggle = mobilePanel.querySelector('[data-abelo-mobile-toggle]');
  const mobileFullscreen = mobilePanel.querySelector('[data-abelo-mobile-fullscreen]');
  const copyMobileFilters = (source, target) => {
    target.replaceChildren(...Array.from(source.children).map(node => node.cloneNode(true)));
  };

  const countryFilterHost = filterHost.querySelector('[data-abelo-country-filters]');
  const modelFilterHost = filterHost.querySelector('[data-abelo-model-filters]');
  const lesseeFilterHost = filterHost.querySelector('[data-abelo-lessee-filters]');
  const statusHost = filterHost.querySelector('[data-abelo-filter-status]');
  const clearButton = filterHost.querySelector('[data-abelo-clear]');

  const airframeHost = document.createElement('section');
  airframeHost.className = 'abelo-airframes';
  airframeHost.innerHTML = `
    <div class="abelo-airframes__head">
      <div>
        <span class="abelo-airframes__eyebrow">AIRFRAME DETAIL</span>
        <strong data-abelo-airframe-title>61-aircraft control table</strong>
        <small data-abelo-airframe-status>Loading aircraft-level records…</small>
      </div>
      <a href="${new URL('https://erikdownes.github.io/atr-fleet-dashboard.html', document.baseURI).href}" class="abelo-airframes__global-link">Open global ATR dashboard →</a>
    </div>
    <div class="abelo-airframes__table-wrap" data-abelo-airframe-table>
      <p class="abelo-airframes__loading">Loading the aircraft reconciliation layer…</p>
    </div>
  `;
  filterHost.insertAdjacentElement('afterend', airframeHost);

  const dataNote = document.createElement('details');
  dataNote.className = 'abelo-app-notes';
  dataNote.innerHTML = `
    <summary>About the data</summary>
    <div>
      <p><strong>61-aircraft control total:</strong> 34 ATR 72 + 8 ATR 42 + 19 Dash 8.</p>
      <p>The lessee map is the reconciliation layer. MSN and registration are attached only where public evidence supports them; unresolved airframes remain flagged rather than guessed.</p>
      <p>Sources include public Abelo / Elix announcements and aircraft-history records including Planespotters.</p>
      <p><a href="https://www.planespotters.net/aircraft/production/atr-42-72" target="_blank" rel="noopener noreferrer">ATR 42/72 production list ↗</a> · <a href="https://www.planespotters.net/aircraft/production/de-havilland-canada-dhc-8" target="_blank" rel="noopener noreferrer">Dash 8 production list ↗</a></p>
    </div>
  `;
  airframeHost.insertAdjacentElement('afterend', dataNote);

  const airframeTitle = airframeHost.querySelector('[data-abelo-airframe-title]');
  const airframeStatus = airframeHost.querySelector('[data-abelo-airframe-status]');
  const airframeTable = airframeHost.querySelector('[data-abelo-airframe-table]');
  let airframeRows = [];
  let airframeLoadError = false;

  const safeLink = (url, label) => url
    ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} ↗</a>`
    : '';

  const renderAirframes = () => {
    if (airframeLoadError) {
      airframeTable.innerHTML = '<p class="abelo-airframes__loading">Aircraft detail could not be loaded. The map remains available.</p>';
      return;
    }
    if (!airframeRows.length) return;

    const visible = filteredAirframes();

    const identified = visible.filter(r => r.msn || r.registration).length;
    const psMatched = visible.filter(r => r.planespotters).length;
    const gaps = visible.filter(r => r.mapped_or_gap === 'RECONCILIATION GAP').length;

    const scopeParts = [
      activeModels.size === 1 ? [...activeModels][0] : activeModels.size ? `${activeModels.size} aircraft types` : '',
      activeLessees.size === 1 ? [...activeLessees][0] : activeLessees.size ? `${activeLessees.size} lessees` : '',
      activeCountries.size === 1 ? [...activeCountries][0] : activeCountries.size ? `${activeCountries.size} countries` : ''
    ].filter(Boolean);
    airframeTitle.textContent = scopeParts.length ? scopeParts.join(' · ') + ' · aircraft records' : '61-aircraft control table';

    airframeStatus.textContent = hasFilters()
      ? `${visible.length} record${visible.length === 1 ? '' : 's'} · ${identified} identified by MSN/registration · ${psMatched} Planespotters match${psMatched === 1 ? '' : 'es'}`
      : `61 control records · 56 mapped to lessees · 5 reconciliation gaps · ${identified} currently identified by MSN/registration`;

    if (!visible.length) {
      airframeTable.innerHTML = '<p class="abelo-airframes__loading">No aircraft records match this filter.</p>';
      return;
    }

    const rows = visible.map(r => {
      const ps = r.planespotters;
      const identity = r.verification_status === 'AIRFRAME IDENTIFIED'
        ? '<span class="abelo-data-badge is-identified">identified</span>'
        : r.mapped_or_gap === 'RECONCILIATION GAP'
          ? '<span class="abelo-data-badge is-gap">gap</span>'
          : '<span class="abelo-data-badge">pending ID</span>';

      const psQuality = ps
        ? (ps.review_flag
            ? `<span class="abelo-data-badge is-review">review: ${escapeHtml(ps.review_flag)}</span>`
            : '<span class="abelo-data-badge is-secondary">secondary match</span>')
        : '<span class="abelo-data-badge">no captured match</span>';

      const psBlock = ps ? `
        <div class="abelo-airframe-source-card">
          <strong>Planespotters captured entry</strong>
          <dl>
            <div><dt>MSN</dt><dd>${escapeHtml(ps.msn || '—')}</dd></div>
            <div><dt>Type</dt><dd>${escapeHtml(ps.aircraft_type || '—')}</dd></div>
            <div><dt>Registration</dt><dd>${escapeHtml(ps.registration || '—')}</dd></div>
            <div><dt>Operator</dt><dd>${escapeHtml(ps.airline_company || '—')}</dd></div>
            <div><dt>Delivered</dt><dd>${escapeHtml(ps.delivered || '—')}</dd></div>
            <div><dt>Status</dt><dd>${escapeHtml(ps.status || '—')}</dd></div>
          </dl>
          <p>${psQuality} ${ps.ocr_confidence_mean ? `<span class="abelo-data-badge">OCR ${escapeHtml(ps.ocr_confidence_mean)}%</span>` : ''}</p>
          ${safeLink(ps.source_url, 'Planespotters production list')}
        </div>` : `
        <div class="abelo-airframe-source-card is-muted">
          <strong>Planespotters captured entry</strong>
          <p>No airframe-level match has been attached yet. This is deliberately left unresolved rather than guessed.</p>
        </div>`;

      return `
        <tr>
          <td><strong>${escapeHtml(r.slot_id || '—')}</strong><br>${identity}</td>
          <td>${escapeHtml(r.model || r.family || '—')}</td>
          <td>${escapeHtml(r.msn || '—')}</td>
          <td>${escapeHtml(r.registration || '—')}</td>
          <td>${escapeHtml(r.placement_date || '—')}</td>
          <td>${escapeHtml(r.evidence_level || '—')}</td>
          <td>
            <details class="abelo-airframe-detail">
              <summary>Open record</summary>
              <div class="abelo-airframe-detail__grid">
                <div class="abelo-airframe-source-card">
                  <strong>Our reconciliation record</strong>
                  <dl>
                    <div><dt>Lessee</dt><dd>${escapeHtml(r.lessee || 'Unresolved')}</dd></div>
                    <div><dt>Country</dt><dd>${escapeHtml(r.country || '—')}</dd></div>
                    <div><dt>Verification</dt><dd>${escapeHtml(r.verification_status || '—')}</dd></div>
                    <div><dt>Evidence</dt><dd>${escapeHtml(r.evidence_level || '—')}</dd></div>
                  </dl>
                  <p>${escapeHtml(r.notes || '')}</p>
                  <div class="abelo-airframe-source-links">
                    ${safeLink(r.source_url_1, 'Primary/source 1')}
                    ${safeLink(r.source_url_2, 'Source 2')}
                  </div>
                </div>
                ${psBlock}
              </div>
            </details>
          </td>
        </tr>`;
    }).join('');

    airframeTable.innerHTML = `
      <table class="abelo-airframe-table">
        <thead><tr><th>Asset record</th><th>Model</th><th>MSN</th><th>Registration</th><th>Placement</th><th>Evidence</th><th>Detail</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
  };

  fetch(new URL('abelo-airframes.json', document.baseURI))
    .then(response => {
      if (!response.ok) throw new Error('Airframe data HTTP ' + response.status);
      return response.json();
    })
    .then(rows => {
      airframeRows = Array.isArray(rows)
        ? rows.map((row, index) => ({ ...row, aircraftNumber: index + 1 }))
        : [];
      document.dispatchEvent(new CustomEvent('abeloAirframesLoaded'));

      const models = [...new Set(
        airframeRows
          .filter(r => r.mapped_or_gap === 'MAPPED' && r.model)
          .map(r => r.model)
      )].sort((a,b) => a.localeCompare(b, undefined, { numeric: true }));

      modelFilterHost.replaceChildren();
      models.forEach(model => {
        const count = airframeRows.filter(r => r.mapped_or_gap === 'MAPPED' && r.model === model).length;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'abelo-filter-chip abelo-filter-chip--model';
        button.dataset.model = model;
        button.style.setProperty('--country-color', aircraftColor(model));
        button.style.setProperty('--country-tint', aircraftTint(model));
        button.innerHTML = `<span class="abelo-filter-swatch"></span><span>${escapeHtml(model)}</span><small>${count} aircraft</small>`;
        modelFilterHost.appendChild(button);
      });

      copyMobileFilters(modelFilterHost, mobileModelHost);
      renderAirframes();
    })
    .catch(() => {
      airframeLoadError = true;
      renderAirframes();
    });

  countries.forEach(country => {
    const count = rankedPlacements.filter(p => p.country === country).length;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'abelo-filter-chip abelo-filter-chip--country';
    button.dataset.country = country;
    button.style.setProperty('--country-color', countryColor(country));
    button.style.setProperty('--country-tint', countryTint(country));
    button.innerHTML = `<span class="abelo-filter-swatch"></span><span>${escapeHtml(country)}</span><small>${count} lessee${count === 1 ? '' : 's'}</small>`;
    countryFilterHost.appendChild(button);
  });

  rankedPlacements.forEach(p => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'abelo-filter-chip abelo-filter-chip--lessee';
    button.dataset.lessee = p.customer;
    button.dataset.region = p.region;
    button.style.setProperty('--country-color', countryColor(p.country));
    button.style.setProperty('--country-tint', countryTint(p.country));
    button.innerHTML = `<span class="abelo-filter-swatch"></span><span>#${escapeHtml(p.recencyRank)} ${escapeHtml(p.customer)}</span><small>${escapeHtml(p.aircraftCount)} aircraft · ${escapeHtml(p.country)}</small>`;
    lesseeFilterHost.appendChild(button);
  });
  copyMobileFilters(lesseeFilterHost, mobileLesseeHost);

  const activeCountries = new Set();
  const activeLessees = new Set();
  const activeModels = new Set();
  const isMobileMapUi = window.matchMedia('(max-width: 720px)').matches;
  let activeModes = new Set([isMobileMapUi ? 'aircraft' : 'lessees']);
  const hasFilters = () => activeCountries.size || activeLessees.size || activeModels.size;

  const filteredAirframes = () => airframeRows.filter(r => {
    if (r.mapped_or_gap !== 'MAPPED' && hasFilters()) return false;
    if (activeLessees.size && !activeLessees.has(r.lessee)) return false;
    if (activeCountries.size && !activeCountries.has(r.country)) return false;
    if (activeModels.size && !activeModels.has(r.model)) return false;
    return true;
  });

  const popupHtml = p => {
    const firstSentence = String(p.history || '').split(/(?<=[.!?])\s+/)[0];
    const popupAircraft = airframeRows.filter(r => r.lessee === p.customer && r.mapped_or_gap === 'MAPPED');
    const miniRows = popupAircraft.length ? `
      <table class="abelo-popup-mini-table">
        <tbody>
          ${popupAircraft.map(r => `<tr>
            <td>${escapeHtml(r.model || r.family || 'Aircraft')}</td>
            <td>MSN ${escapeHtml(r.msn || '—')}</td>
            <td>${escapeHtml(r.registration || '—')}</td>
          </tr>`).join('')}
        </tbody>
      </table>` : '';
    return `
      <div class="abelo-popup-card">
        <div class="abelo-popup-date">Customer recency #${escapeHtml(p.recencyRank)} · ${escapeHtml(p.date)}</div>
        <div class="abelo-popup-customer">${escapeHtml(customerName(p))}</div>
        <div class="abelo-popup-ratio">
          <strong>${escapeHtml(p.aircraftCount)}</strong>
          <span>aircraft · ${escapeHtml(p.type || 'Turboprop')}</span>
        </div>
        ${firstSentence ? `<p class="abelo-popup-brief">${escapeHtml(firstSentence)}</p>` : ''}
        ${miniRows}
        <div class="abelo-popup-actions">
          <button type="button" class="abelo-popup-airframes" data-abelo-show-aircraft="${escapeHtml(p.customer)}">Open aircraft records ↓</button>
          <a class="abelo-popup-source" href="${escapeHtml(p.source)}" target="_blank" rel="noopener noreferrer">Primary source ↗</a>
        </div>
      </div>`;
  };

  const aircraftPopupHtml = row => {
    const ps = row.planespotters;
    const delivered = ps?.delivered || '';
    const status = ps?.status || row.aircraft_status || '';
    const registration = row.registration || ps?.registration || '';
    const msn = row.msn || ps?.msn || '';
    return `
      <div class="abelo-popup-card abelo-popup-card--aircraft">
        <div class="abelo-popup-date">Aircraft #${escapeHtml(row.aircraftNumber)}</div>
        <div class="abelo-popup-customer">${escapeHtml(row.model || row.family || 'Aircraft')}</div>
        <div class="abelo-popup-aircraft-facts">
          <div><span>Lessee</span><strong>${escapeHtml(row.lessee || '—')}</strong></div>
          <div><span>Country</span><strong>${escapeHtml(row.country || '—')}</strong></div>
          <div><span>Registration</span><strong>${escapeHtml(registration || '—')}</strong></div>
          <div><span>MSN</span><strong>${escapeHtml(msn || '—')}</strong></div>
          <div><span>Delivered</span><strong>${escapeHtml(delivered || row.placement_date || '—')}</strong></div>
          <div><span>Status</span><strong>${escapeHtml(status || '—')}</strong></div>
        </div>
      </div>`;
  };

  const countryPopupHtml = country => {
    const placementsHere = filteredPlacements().filter(p => p.country === country);
    const mapped = airframeRows.length
      ? filteredAirframes().filter(r => r.mapped_or_gap === 'MAPPED' && r.country === country)
      : [];
    const aircraftCount = mapped.length || placementsHere.reduce((sum,p) => sum + Number(p.aircraftCount || 0), 0);
    return `
      <div class="abelo-popup-card abelo-popup-card--country">
        <div class="abelo-popup-date">Country #${escapeHtml(countryNumber.get(country) || '—')}</div>
        <div class="abelo-popup-customer">${escapeHtml(country)}</div>
        <div class="abelo-popup-ratio">
          <strong>${escapeHtml(aircraftCount)}</strong>
          <span>mapped aircraft · ${escapeHtml(placementsHere.length)} lessee${placementsHere.length === 1 ? '' : 's'}</span>
        </div>
      </div>`;
  };

    loadLeaflet().then(L => {
    const map = L.map(mapHost, { scrollWheelZoom: false, worldCopyJump: true }).setView([18, 15], 2);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 7,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const markerLayer = L.layerGroup().addTo(map);

    const modeControl = L.control({ position: 'topright' });
    modeControl.onAdd = () => {
      const div = L.DomUtil.create('div', 'abelo-map-mode');
      div.dataset.noGlossary = '';
      div.innerHTML = `
        <div class="abelo-map-mode__head">
          <button type="button" class="abelo-map-layers-toggle" data-abelo-layers-toggle aria-expanded="false">
            <span>Map view</span><b data-abelo-layer-summary>Lessees</b>
          </button>
          <div class="abelo-map-mode__head-actions">
            <button type="button" class="abelo-map-filter-toggle is-active" data-abelo-map-filter aria-pressed="true">Hide filters</button>
            <button type="button" class="abelo-map-fullscreen" data-abelo-fullscreen aria-label="Toggle full screen">⛶</button>
          </div>
        </div>
        <div class="abelo-map-layer-popover" data-abelo-layer-popover hidden>
          <label><input type="checkbox" value="lessees" checked> <span>Lessees</span><b>1–26</b></label>
          <label><input type="checkbox" value="aircraft"> <span>Aircraft</span><b>1–61</b></label>
          <button type="button" class="abelo-map-layer-apply" data-abelo-layer-apply>OK</button>
        </div>
      `;
      L.DomEvent.disableClickPropagation(div);
      L.DomEvent.disableScrollPropagation(div);
      return div;
    };
    modeControl.addTo(map);

    const mobileMapControl = L.control({ position: 'topright' });
    mobileMapControl.onAdd = () => {
      const div = L.DomUtil.create('div', 'abelo-mobile-map-control');
      div.dataset.noGlossary = '';
      div.innerHTML = `
        <button type="button" data-abelo-mobile-map-fullscreen aria-label="Open map full screen">⛶ Full screen</button>
      `;
      L.DomEvent.disableClickPropagation(div);
      L.DomEvent.disableScrollPropagation(div);
      return div;
    };
    mobileMapControl.addTo(map);
    const mobileMapControlHost = mobileMapControl.getContainer();
    const mobileMapFullscreen = mobileMapControlHost.querySelector('[data-abelo-mobile-map-fullscreen]');

    const floatingFilter = document.createElement('div');
    floatingFilter.className = 'abelo-floating-filter';
    floatingFilter.dataset.noGlossary = '';
    floatingFilter.innerHTML = `
      <span class="abelo-floating-filter__drag" title="Drag" aria-hidden="true">⋮⋮</span>
      <button type="button" class="abelo-floating-filter__button" data-abelo-floating-filter aria-expanded="false">
        <strong>Fleet filters</strong>
        <span data-abelo-floating-summary>26 lessees · 19 countries · 61 aircraft</span>
      </button>
    `;
    mapHost.appendChild(floatingFilter);
    const floatingFilterButton = floatingFilter.querySelector('[data-abelo-floating-filter]');
    const floatingSummary = floatingFilter.querySelector('[data-abelo-floating-summary]');
    const floatingDrag = floatingFilter.querySelector('.abelo-floating-filter__drag');

    const modeHost = modeControl.getContainer();
    const layerPopover = modeHost.querySelector('[data-abelo-layer-popover]');
    const layerToggle = modeHost.querySelector('[data-abelo-layers-toggle]');
    const layerApply = modeHost.querySelector('[data-abelo-layer-apply]');
    const filterToggle = modeHost.querySelector('[data-abelo-map-filter]');
    const filterHome = document.createComment('abelo-filter-home');
    filterHost.parentNode.insertBefore(filterHome, filterHost);
    const mobilePanelHome = document.createComment('abelo-mobile-panel-home');
    mobilePanel.parentNode.insertBefore(mobilePanelHome, mobilePanel);
    let fullscreenFilterVisible = true;

    const setMobilePanelOverlay = active => {
      if (!isMobileMapUi) return;
      if (active) {
        if (mobilePanel.parentNode !== mapHost) mapHost.appendChild(mobilePanel);
        mobilePanel.classList.add('is-map-overlay');
        mobileBody.hidden = false;
        mobileToggle.textContent = 'Hide filters';
        floatingFilterButton.setAttribute('aria-expanded', 'true');
        L.DomEvent.disableClickPropagation(mobilePanel);
        L.DomEvent.disableScrollPropagation(mobilePanel);
      } else {
        if (mobilePanelHome.parentNode) mobilePanelHome.parentNode.insertBefore(mobilePanel, mobilePanelHome.nextSibling);
        mobilePanel.classList.remove('is-map-overlay');
        floatingFilterButton.setAttribute('aria-expanded', 'false');
      }
    };

    const setMobileFullscreenUi = active => {
      if (!isMobileMapUi) return;
      if (active) {
        setMobilePanelOverlay(true);
        mobileMapFullscreen.textContent = '× Exit';
        mobileFullscreen.textContent = 'Exit full screen';
      } else {
        setMobilePanelOverlay(false);
        mobileMapFullscreen.textContent = '⛶ Full screen';
        mobileFullscreen.textContent = 'Full screen';
      }
    };

    const setFilterOverlay = active => {
      const isFallback = mapHost.classList.contains('is-map-fullscreen-fallback');
      if (active || isFallback) {
        if (filterHost.parentNode !== mapHost) mapHost.appendChild(filterHost);
        filterHost.classList.add('is-map-overlay');
        filterHost.hidden = !fullscreenFilterVisible;
        filterToggle.hidden = false;
        filterToggle.classList.toggle('is-active', fullscreenFilterVisible);
        filterToggle.setAttribute('aria-pressed', fullscreenFilterVisible ? 'true' : 'false');
        filterToggle.textContent = fullscreenFilterVisible ? 'Hide filters' : 'Show filters';
        L.DomEvent.disableClickPropagation(filterHost);
        L.DomEvent.disableScrollPropagation(filterHost);
      } else {
        if (filterHome.parentNode) filterHome.parentNode.insertBefore(filterHost, filterHome.nextSibling);
        filterHost.classList.remove('is-map-overlay');
        filterHost.hidden = !fullscreenFilterVisible;
        filterToggle.hidden = false;
        filterToggle.classList.toggle('is-active', fullscreenFilterVisible);
        filterToggle.setAttribute('aria-pressed', fullscreenFilterVisible ? 'true' : 'false');
        filterToggle.textContent = fullscreenFilterVisible ? 'Hide filters' : 'Show filters';
      }
    };

    const unlocatedControl = L.control({ position: 'bottomleft' });
    unlocatedControl.onAdd = () => {
      const div = L.DomUtil.create('div', 'abelo-unlocated-aircraft');
      div.hidden = true;
      L.DomEvent.disableClickPropagation(div);
      return div;
    };
    unlocatedControl.addTo(map);
    const unlocatedHost = unlocatedControl.getContainer();

    const filteredPlacements = () => rankedPlacements.filter(p => {
      if (activeLessees.size && !activeLessees.has(p.customer)) return false;
      if (activeCountries.size && !activeCountries.has(p.country)) return false;
      if (activeModels.size && airframeRows.length) {
        const hasModel = airframeRows.some(r =>
          r.mapped_or_gap === 'MAPPED' &&
          r.lessee === p.customer &&
          activeModels.has(r.model)
        );
        if (!hasModel) return false;
      }
      return true;
    });

    const syncFilterUi = () => {
      filterHost.querySelectorAll('[data-country]').forEach(button => {
        button.hidden = false;
        const selected = activeCountries.has(button.dataset.country);
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });

      filterHost.querySelectorAll('[data-lessee]').forEach(button => {
        button.hidden = false;
        const selected = activeLessees.has(button.dataset.lessee);
        button.classList.toggle('is-active', selected);
        button.classList.remove('is-muted');
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });

      filterHost.querySelectorAll('[data-model]').forEach(button => {
        const selected = activeModels.has(button.dataset.model);
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });

      const visible = filteredPlacements();
      const filteredAircraft = airframeRows.length ? filteredAirframes().filter(r => r.mapped_or_gap === 'MAPPED') : [];
      const aircraft = hasFilters() && airframeRows.length
        ? filteredAircraft.length
        : visible.reduce((sum, p) => sum + Number(p.aircraftCount || 0), 0);
      const visibleCountries = new Set(visible.map(p => p.country)).size;
      const noFilter = !hasFilters();
      statusHost.textContent = noFilter
        ? '26 lessees · 19 countries · 61 aircraft control total'
        : `${visible.length} lessee${visible.length === 1 ? '' : 's'} · ${visibleCountries} countr${visibleCountries === 1 ? 'y' : 'ies'} · ${aircraft} mapped aircraft`;
      floatingSummary.textContent = noFilter
        ? '26 lessees · 19 countries · 61 aircraft'
        : `${visible.length} lessee${visible.length === 1 ? '' : 's'} · ${visibleCountries} countr${visibleCountries === 1 ? 'y' : 'ies'} · ${aircraft} mapped aircraft`;
      mobileStatus.textContent = noFilter
        ? (activeModes.has('aircraft') ? 'Tap one or more aircraft types.' : activeModes.has('lessees') ? 'Tap one or more lessees.' : 'Tap one or more countries.')
        : statusHost.textContent;
      clearButton.disabled = noFilter;
      mobileClear.disabled = noFilter;

      mobilePanel.querySelectorAll('[data-lessee]').forEach(button => {
        const selected = activeLessees.has(button.dataset.lessee);
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
      mobilePanel.querySelectorAll('[data-model]').forEach(button => {
        const selected = activeModels.has(button.dataset.model);
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
      renderAirframes();
    };

    const placementForLessee = lessee => rankedPlacements.find(p => p.customer === lessee) || null;

    const aircraftItems = () => filteredAirframes()
      .filter(row => row.mapped_or_gap === 'MAPPED' && row.lessee)
      .map(row => ({ row, placement: placementForLessee(row.lessee) }))
      .filter(item => item.placement);

    const aircraftOffsets = items => {
      const clusters = [];
      items.forEach(item => {
        const p = item.placement;
        let cluster = clusters.find(group =>
          Math.abs(group.lat - p.lat) <= 0.35 && Math.abs(group.lng - p.lng) <= 0.35
        );
        if (!cluster) {
          cluster = { lat: p.lat, lng: p.lng, items: [] };
          clusters.push(cluster);
        }
        cluster.items.push(item);
      });

      const offsets = new Map();
      clusters.forEach(cluster => {
        const n = cluster.items.length;
        cluster.items.forEach((item, index) => {
          if (n === 1) {
            offsets.set(item.row.slot_id, { x: 0, y: 0 });
            return;
          }
          const ring = Math.floor(index / 8);
          const inRing = index % 8;
          const ringCount = Math.min(8, n - ring * 8);
          const radius = 34 + ring * 26;
          const angle = -Math.PI / 2 + (2 * Math.PI * inRing / Math.max(1, ringCount));
          offsets.set(item.row.slot_id, {
            x: Math.round(Math.cos(angle) * radius),
            y: Math.round(Math.sin(angle) * radius)
          });
        });
      });
      return offsets;
    };

    const syncModeButtons = () => {
      const labels = { lessees: 'Lessees', aircraft: 'Aircraft', countries: 'Countries' };
      modeHost.querySelectorAll('[data-abelo-layer-popover] input[type="checkbox"]').forEach(input => {
        input.checked = activeModes.has(input.value);
      });
      const selected = [...activeModes].map(mode => labels[mode]).filter(Boolean);
      const summary = modeHost.querySelector('[data-abelo-layer-summary]');
      if (summary) summary.textContent = selected.join(' + ') || 'Choose';
      if (layerApply) layerApply.disabled = activeModes.size === 0;
    };

    const renderMarkers = ({ fit = true } = {}) => {
      markerLayer.clearLayers();
      syncModeButtons();

      const fitPoints = [];
      let unlocated = [];

      if (activeModes.has('lessees')) {
        const visible = filteredPlacements();
        visible.forEach(p => {
          const offset = pinOffsets.get(p.sourceIndex) || { x: 0, y: 0 };
          const color = countryColor(p.country);
          const icon = L.divIcon({
            className: 'abelo-numbered-marker',
            html: `<span class="abelo-numbered-marker__badge" style="--pin-x:${offset.x}px;--pin-y:${offset.y}px;--pin-color:${color}">${escapeHtml(p.recencyRank)}</span>`,
            iconSize: [30, 30],
            iconAnchor: [15, 15],
            popupAnchor: [offset.x, offset.y - 18]
          });

          const marker = L.marker([p.lat, p.lng], {
            icon,
            title: `Lessee #${p.recencyRank} · ${p.customer} · ${p.country}`,
            riseOnHover: true,
            zIndexOffset: 100
          })
            .addTo(markerLayer)
            .bindPopup(() => popupHtml(p), { maxWidth: 520, minWidth: 390 });

          marker.on('click', () => {
            if (!airframeRows.length) return;
            activeLessees.add(p.customer);
            renderAirframes();
          });
          fitPoints.push([p.lat,p.lng]);
        });
      }

      if (activeModes.has('countries')) {
        const visible = filteredPlacements();
        const grouped = new Map();
        visible.forEach(p => {
          if (!grouped.has(p.country)) grouped.set(p.country, []);
          grouped.get(p.country).push(p);
        });

        grouped.forEach((rows, country) => {
          const lat = rows.reduce((sum,p) => sum + p.lat, 0) / rows.length;
          const lng = rows.reduce((sum,p) => sum + p.lng, 0) / rows.length;
          const color = countryColor(country);
          const icon = L.divIcon({
            className: 'abelo-country-marker',
            html: `<span class="abelo-country-marker__badge" style="--pin-color:${color}">${escapeHtml(countryNumber.get(country) || '—')}</span>`,
            iconSize: [32, 32],
            iconAnchor: [16, 16],
            popupAnchor: [0, -18]
          });
          L.marker([lat,lng], {
            icon,
            title: `Country #${countryNumber.get(country) || ''} · ${country}`,
            riseOnHover: true,
            zIndexOffset: 200
          })
            .addTo(markerLayer)
            .bindPopup(() => countryPopupHtml(country), { maxWidth: 420, minWidth: 320 });
          fitPoints.push([lat,lng]);
        });
      }

      if (activeModes.has('aircraft') && airframeRows.length) {
        const items = aircraftItems();
        const offsets = aircraftOffsets(items);

        items.forEach(({ row, placement }) => {
          const offset = offsets.get(row.slot_id) || { x: 0, y: 0 };
          const icon = L.divIcon({
            className: 'abelo-aircraft-marker',
            html: `<span class="abelo-aircraft-marker__badge" style="--pin-x:${offset.x}px;--pin-y:${offset.y}px;--aircraft-color:${aircraftColor(row.model)}"><span class="abelo-aircraft-marker__wing">✈</span><b>${escapeHtml(row.aircraftNumber)}</b></span>`,
            iconSize: [52, 38],
            iconAnchor: [26, 19],
            popupAnchor: [offset.x, offset.y - 22]
          });
          const aircraftMarker = L.marker([placement.lat, placement.lng], {
            icon,
            title: `Aircraft #${row.aircraftNumber} · ${row.model || row.family || ''} · ${row.lessee || ''}`,
            riseOnHover: true,
            zIndexOffset: 300
          })
            .addTo(markerLayer)
            .bindPopup(() => aircraftPopupHtml(row), { maxWidth: 520, minWidth: 300 });

          // Make aircraft popups easy to dismiss on touch devices.
          // Record whether the popup was already open before a marker tap so a
          // second tap closes it instead of Leaflet immediately reopening it.
          const markerEl = aircraftMarker.getElement();
          let popupWasOpenAtTapStart = false;
          if (markerEl) {
            const rememberPopupState = () => {
              popupWasOpenAtTapStart = aircraftMarker.isPopupOpen();
            };
            markerEl.addEventListener('pointerdown', rememberPopupState, true);
            markerEl.addEventListener('touchstart', rememberPopupState, { capture: true, passive: true });
            markerEl.addEventListener('click', markerEvent => {
              if (!popupWasOpenAtTapStart) return;
              markerEvent.preventDefault();
              markerEvent.stopPropagation();
              markerEvent.stopImmediatePropagation();
              aircraftMarker.closePopup();
              popupWasOpenAtTapStart = false;
            }, true);
          }

          aircraftMarker.on('popupopen', event => {
            const popupEl = event.popup.getElement();
            const card = popupEl?.querySelector('.abelo-popup-card--aircraft');
            if (!popupEl || !card) return;
            L.DomEvent.disableClickPropagation(popupEl);
            card.style.cursor = 'pointer';
            card.setAttribute('title', 'Tap to close');

            const closeCard = closeEvent => {
              closeEvent.preventDefault();
              closeEvent.stopPropagation();
              map.closePopup(event.popup);
            };
            card.addEventListener('pointerup', closeCard, { once: true });
            card.addEventListener('click', closeCard, { once: true });
          });

          fitPoints.push([placement.lat, placement.lng]);
        });

        unlocated = filteredAirframes().filter(row =>
          row.mapped_or_gap === 'RECONCILIATION GAP' || !row.lessee || !placementForLessee(row.lessee)
        );
      }

      unlocatedHost.hidden = !activeModes.has('aircraft') || !unlocated.length;
      unlocatedHost.innerHTML = (!unlocatedHost.hidden && unlocated.length) ? `
        <strong>Unlocated / reconciliation</strong>
        <div>${unlocated.map(row => `<span class="abelo-aircraft-marker__badge is-unlocated" style="--aircraft-color:${aircraftColor(row.model)}"><span class="abelo-aircraft-marker__wing">✈</span><b>${escapeHtml(row.aircraftNumber)}</b></span>`).join('')}</div>
      ` : '';

      syncFilterUi();

      if (fit && fitPoints.length) {
        const group = L.featureGroup(fitPoints.map(([lat,lng]) => L.marker([lat,lng])));
        map.fitBounds(group.getBounds().pad(0.18), { maxZoom: fitPoints.length === 1 ? 5 : 3 });
      }
    };

    modeHost.addEventListener('click', event => {
      const toggleButton = event.target.closest('[data-abelo-layers-toggle]');
      if (toggleButton) {
        const opening = layerPopover.hidden;
        layerPopover.hidden = !opening;
        layerToggle.setAttribute('aria-expanded', opening ? 'true' : 'false');
        if (opening) syncModeButtons();
        return;
      }

      const applyButton = event.target.closest('[data-abelo-layer-apply]');
      if (applyButton) {
        const selected = new Set(
          Array.from(layerPopover.querySelectorAll('input[type="checkbox"]:checked')).map(input => input.value)
        );
        if (!selected.size) return;
        activeModes = selected;
        layerPopover.hidden = true;
        layerToggle.setAttribute('aria-expanded', 'false');
        renderMarkers();
        return;
      }

      const filterButton = event.target.closest('[data-abelo-map-filter]');
      if (filterButton) {
        fullscreenFilterVisible = !fullscreenFilterVisible;
        filterHost.hidden = !fullscreenFilterVisible;
        filterButton.classList.toggle('is-active', fullscreenFilterVisible);
        filterButton.setAttribute('aria-pressed', fullscreenFilterVisible ? 'true' : 'false');
        filterButton.textContent = fullscreenFilterVisible ? 'Hide filters' : 'Show filters';
        window.setTimeout(() => map.invalidateSize(), 40);
        return;
      }

      const fullButton = event.target.closest('[data-abelo-fullscreen]');
      if (!fullButton) return;

      if (document.fullscreenElement === mapHost) {
        document.exitFullscreen?.();
      } else if (mapHost.requestFullscreen) {
        mapHost.requestFullscreen();
      } else {
        const entering = !mapHost.classList.contains('is-map-fullscreen-fallback');
        mapHost.classList.toggle('is-map-fullscreen-fallback', entering);
        fullButton.textContent = entering ? '×' : '⛶';
        setFilterOverlay(entering);
        window.setTimeout(() => map.invalidateSize(), 80);
      }
    });

    layerPopover.addEventListener('change', () => {
      const checked = layerPopover.querySelectorAll('input[type="checkbox"]:checked').length;
      layerApply.disabled = checked === 0;
    });

    document.addEventListener('fullscreenchange', () => {
      const isFullscreen = document.fullscreenElement === mapHost;
      const fullButton = modeHost.querySelector('[data-abelo-fullscreen]');
      if (fullButton) fullButton.textContent = isFullscreen ? '×' : '⛶';
      setFilterOverlay(isFullscreen);
      window.setTimeout(() => map.invalidateSize(), 80);
    });

    document.addEventListener('abeloAirframesLoaded', () => {
      if (activeModes.has('aircraft')) renderMarkers({ fit: false });
    });

    const bindMultiFilter = (host, key, selections) => {
      host.addEventListener('click', event => {
        const button = event.target.closest(`[data-${key}]`);
        if (!button || !host.contains(button)) return;
        const value = button.dataset[key];
        // Keyboard activation has detail 0: allow a second Enter/Space to remove it.
        if (event.detail === 0 && selections.has(value)) selections.delete(value);
        else selections.add(value);
        renderMarkers();
      });
      host.addEventListener('dblclick', event => {
        const button = event.target.closest(`[data-${key}]`);
        if (!button || !host.contains(button)) return;
        selections.delete(button.dataset[key]);
        renderMarkers();
      });
    };
    bindMultiFilter(countryFilterHost, 'country', activeCountries);
    bindMultiFilter(lesseeFilterHost, 'lessee', activeLessees);
    bindMultiFilter(modelFilterHost, 'model', activeModels);

    const bindMobileFilter = (host, key, selections) => {
      host.addEventListener('click', event => {
        const button = event.target.closest(`[data-${key}]`);
        if (!button || !host.contains(button)) return;
        const value = button.dataset[key];
        if (selections.has(value)) selections.delete(value);
        else selections.add(value);
        renderMarkers();
      });
    };
    bindMobileFilter(mobileLesseeHost, 'lessee', activeLessees);
    bindMobileFilter(mobileModelHost, 'model', activeModels);

    const syncMobileTabs = mode => {
      mobilePanel.querySelectorAll('[data-abelo-mobile-view]').forEach(input => {
        const selected = input.dataset.abeloMobileView === mode;
        input.checked = selected;
        input.closest('label')?.classList.toggle('is-active', selected);
      });
      mobilePanel.querySelectorAll('[data-abelo-mobile-pane]').forEach(pane => {
        pane.hidden = pane.dataset.abeloMobilePane !== mode;
      });
    };
    mobilePanel.addEventListener('change', event => {
      const viewInput = event.target.closest('[data-abelo-mobile-view]');
      if (!viewInput) return;
      const mode = viewInput.dataset.abeloMobileView;
      activeModes = new Set([mode]);
      syncMobileTabs(mode);
      renderMarkers();
    });

    floatingFilterButton.addEventListener('click', () => {
      if (isMobileMapUi) {
        setMobilePanelOverlay(!mobilePanel.classList.contains('is-map-overlay'));
      } else {
        const open = filterHost.classList.contains('is-map-overlay') && !filterHost.hidden;
        fullscreenFilterVisible = !open;
        setFilterOverlay(!open);
        floatingFilterButton.setAttribute('aria-expanded', open ? 'false' : 'true');
      }
      window.setTimeout(() => map.invalidateSize(), 40);
    });

    let dragState = null;
    floatingDrag.addEventListener('pointerdown', event => {
      event.preventDefault();
      const mapRect = mapHost.getBoundingClientRect();
      const rect = floatingFilter.getBoundingClientRect();
      dragState = {
        dx: event.clientX - rect.left,
        dy: event.clientY - rect.top,
        mapLeft: mapRect.left,
        mapTop: mapRect.top
      };
      floatingDrag.setPointerCapture?.(event.pointerId);
    });
    floatingDrag.addEventListener('pointermove', event => {
      if (!dragState) return;
      const maxX = Math.max(0, mapHost.clientWidth - floatingFilter.offsetWidth - 8);
      const maxY = Math.max(0, mapHost.clientHeight - floatingFilter.offsetHeight - 8);
      const left = Math.max(8, Math.min(maxX, event.clientX - dragState.mapLeft - dragState.dx));
      const top = Math.max(8, Math.min(maxY, event.clientY - dragState.mapTop - dragState.dy));
      floatingFilter.style.left = left + 'px';
      floatingFilter.style.top = top + 'px';
      floatingFilter.style.right = 'auto';
      floatingFilter.style.bottom = 'auto';
    });
    const endFloatingDrag = event => {
      if (!dragState) return;
      dragState = null;
      floatingDrag.releasePointerCapture?.(event.pointerId);
    };
    floatingDrag.addEventListener('pointerup', endFloatingDrag);
    floatingDrag.addEventListener('pointercancel', endFloatingDrag);

    mobileToggle.addEventListener('click', () => {
      const hiding = !mobileBody.hidden;
      mobileBody.hidden = hiding;
      mobileToggle.textContent = hiding ? 'Show filters' : 'Hide filters';
    });

    const toggleMobileFullscreen = () => {
      const nativeActive = document.fullscreenElement === mapHost;
      const fallbackActive = mapHost.classList.contains('is-map-fullscreen-fallback');
      if (nativeActive) {
        document.exitFullscreen?.();
        return;
      }
      if (fallbackActive) {
        mapHost.classList.remove('is-map-fullscreen-fallback');
        setMobileFullscreenUi(false);
        window.setTimeout(() => map.invalidateSize(), 80);
        return;
      }
      if (mapHost.requestFullscreen) {
        const result = mapHost.requestFullscreen();
        if (result?.catch) {
          result.catch(() => {
            mapHost.classList.add('is-map-fullscreen-fallback');
            setMobileFullscreenUi(true);
            window.setTimeout(() => map.invalidateSize(), 80);
          });
        }
      } else {
        mapHost.classList.add('is-map-fullscreen-fallback');
        setMobileFullscreenUi(true);
        window.setTimeout(() => map.invalidateSize(), 80);
      }
    };

    mobileFullscreen.addEventListener('click', toggleMobileFullscreen);
    mobileMapFullscreen.addEventListener('click', toggleMobileFullscreen);

    document.addEventListener('fullscreenchange', () => {
      if (!isMobileMapUi) return;
      const isFullscreen = document.fullscreenElement === mapHost;
      setMobileFullscreenUi(isFullscreen);
      window.setTimeout(() => map.invalidateSize(), 80);
    });

    mobileClear.addEventListener('click', () => {
      activeCountries.clear();
      activeLessees.clear();
      activeModels.clear();
      renderMarkers();
    });
    syncMobileTabs('aircraft');

    mapHost.addEventListener('click', event => {
      const button = event.target.closest('[data-abelo-show-aircraft]');
      if (!button) return;
      activeLessees.add(button.dataset.abeloShowAircraft);
      renderMarkers();
      window.setTimeout(() => airframeHost.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
    });

    clearButton.addEventListener('click', () => {
      activeCountries.clear();
      activeLessees.clear();
      activeModels.clear();
      renderMarkers();
    });

    renderMarkers();
  }).catch(() => {
    mapHost.innerHTML = '<p style="padding:1rem">Interactive map unavailable. The placement list below remains available.</p>';
  });
  };

  initAbeloMap();
  document.addEventListener('abeloResearchRendered', initAbeloMap);
})()