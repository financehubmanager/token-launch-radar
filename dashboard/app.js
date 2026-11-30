// Token Launch Radar — the dashboard.
//
// Renders window.RADAR (written by main.ts from the sealed snapshot) as a
// sortable, filterable board with a detail view per protocol. The value model
// lives here too, so the sandbox sliders re-rank the board from the same
// figures the entry program used — and the farm plans are generated in the
// page from each protocol's own record, exactly as board.json's were.
//
// No network: every byte the page needs is in data.js. No external links.

(function () {
  'use strict';
  var R = window.RADAR;
  if (!R || !Array.isArray(R.rows)) {
    document.getElementById('rows').innerHTML =
      '<tr><td colspan="8">No radar data loaded. Run main.ts first so data.js exists beside this page.</td></tr>';
    return;
  }

  var WATCH = {};
  (R.watchlist || []).forEach(function (s) { WATCH[s] = true; });

  /* ---------- formatting ---------- */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function money(n) {
    if (n == null || !isFinite(n)) return '—';
    if (n >= 1e12) return '$' + (n / 1e12).toFixed(2).replace(/\.?0+$/, '') + 'T';
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1e3) return '$' + (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return '$' + Math.round(n);
  }
  function pct(n, signed) {
    if (n == null || !isFinite(n)) return '—';
    var v = (Math.round(n * 10) / 10).toFixed(1);
    return (signed && n > 0 ? '+' : '') + v + '%';
  }
  function ageStr(days) {
    if (days == null) return '—';
    if (days >= 365) return (days / 365).toFixed(1) + 'y';
    return days + 'd';
  }

  /* ---------- the model (radar-2), same as the entry program ---------- */

  function tuning() {
    return {
      base: parseFloat(document.getElementById('sBase').value),
      growthW: parseFloat(document.getElementById('sGrowth').value),
      horizon: parseInt(document.getElementById('sMaturity').value, 10),
    };
  }
  function score(row, t) {
    var m = R.model;
    var raw = typeof row.change_7d === 'number' && isFinite(row.change_7d) ? row.change_7d : 0;
    var growthPct = Math.min(m.growthHigh, Math.max(m.growthLow, raw));
    var growth = 1 + (growthPct / 100) * t.growthW;
    var age = row.age_days == null ? m.unknownAgeDays : row.age_days;
    var maturity = m.maturityBase + (Math.min(Math.max(age, 0), t.horizon) / t.horizon) * m.maturitySpan;
    var extra = Math.min(Math.max(row.chains.length - 1, 0), m.breadthMaxChains);
    var breadth = 1 + m.breadthPerChain * extra;
    var base = row.tvl_usd * t.base;
    return {
      base: Math.round(base), growthPct: growthPct, growth: growth,
      maturity: maturity, breadth: breadth, age: row.age_days,
      implied: Math.max(1, Math.round(base * growth * maturity * breadth)),
    };
  }

  /* ---------- farm plans, same rules as board.json ---------- */

  function capitalTier(p) {
    if (p.tvl_usd >= 5e9) return 250;
    if (p.tvl_usd >= 1e9) return 150;
    if (p.tvl_usd >= 1e8) return 100;
    return 50;
  }
  function holdWindow(age) {
    if (age == null) return 45;
    if (age < 180) return 60;
    if (age < 365) return 45;
    return 30;
  }
  function categoryAction(p, capital, chain) {
    var c = (p.category || '').toLowerCase();
    var name = p.name;
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0)
      return 'Lend $' + capital + ' of USDC on ' + name + ' (' + chain + ') and leave the supply position open.';
    if (c.indexOf('dex') >= 0 || c.indexOf('yield') >= 0 || c.indexOf('leveraged farm') >= 0 || c.indexOf('farm') >= 0)
      return 'Add $' + capital + ' of liquidity to ' + name + '\'s main pool on ' + chain + ' and hold the LP position.';
    if (c.indexOf('bridge') >= 0)
      return 'Bridge $' + capital + ' of USDC into ' + chain + ' through ' + name + ', then use the bridged funds inside its app.';
    if (c.indexOf('stak') >= 0 || c.indexOf('restak') >= 0)
      return 'Stake $' + capital + ' of the chain\'s staking asset through ' + name + ' on ' + chain + ' and keep the receipt token.';
    if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0 || c.indexOf('options') >= 0)
      return 'Post $' + capital + ' of USDC as margin on ' + name + ' (' + chain + ') and open one small hedged trade.';
    if (c.indexOf('prediction') >= 0)
      return 'Fund ' + name + ' with $' + capital + ' on ' + chain + ' and take one small market position.';
    if (c.indexOf('curator') >= 0 || c.indexOf('allocator') >= 0 || c.indexOf('vault') >= 0)
      return 'Deposit $' + capital + ' into a ' + name + ' vault on ' + chain + ' and hold the vault shares.';
    if (c.indexOf('stable') >= 0 || c.indexOf('algo-stables') >= 0)
      return 'Mint or hold $' + capital + ' of the stable asset through ' + name + ' on ' + chain + '.';
    if (c.indexOf('rwa') >= 0)
      return 'Mint $' + capital + ' of the yield-bearing asset ' + name + ' issues on ' + chain + ' and hold it.';
    if (c.indexOf('insurance') >= 0)
      return 'Buy $' + capital + ' of cover from ' + name + ' on ' + chain + ' and keep the policy active.';
    if (c.indexOf('launchpad') >= 0)
      return 'Join one ' + name + ' launch on ' + chain + ' with $' + capital + ' and hold the allocation.';
    return 'Deposit $' + capital + ' of USDC into ' + name + ' on ' + chain + ' and keep the position open.';
  }
  function weeklyAction(p, chain) {
    var c = (p.category || '').toLowerCase();
    var name = p.name;
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0)
      return 'Once a week, check ' + name + '\'s borrow rate on ' + chain + '; top up or repay a little to show repeat use.';
    if (c.indexOf('dex') >= 0 || c.indexOf('yield') >= 0 || c.indexOf('leveraged farm') >= 0 || c.indexOf('farm') >= 0)
      return 'Once a week, claim or compound the fees from the ' + name + ' pool on ' + chain + '; re-add a little liquidity.';
    if (c.indexOf('bridge') >= 0)
      return 'Once a week, use ' + name + ' for one small transfer on ' + chain + ' so the wallet shows repeat use.';
    if (c.indexOf('stak') >= 0 || c.indexOf('restak') >= 0)
      return 'Once a week, check the rewards on the staked position through ' + name + '; restake what is claimable.';
    if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0 || c.indexOf('options') >= 0)
      return 'Once a week, adjust or close the small hedged trade on ' + name + ' so the position stays active.';
    if (c.indexOf('prediction') >= 0)
      return 'Once a week, settle or open one small position on ' + name + ' so the wallet stays active.';
    if (c.indexOf('curator') >= 0 || c.indexOf('allocator') >= 0 || c.indexOf('vault') >= 0)
      return 'Once a week, check the ' + name + ' vault\'s allocation on ' + chain + '; top up if the strategy changed.';
    if (c.indexOf('stable') >= 0 || c.indexOf('algo-stables') >= 0)
      return 'Once a week, check the peg and the yield on the stable asset held through ' + name + '.';
    if (c.indexOf('rwa') >= 0)
      return 'Once a week, check the yield on the ' + name + ' asset and confirm it is still earning.';
    if (c.indexOf('insurance') >= 0)
      return 'Once a week, confirm the ' + name + ' cover on ' + chain + ' is still active and the premium is paid.';
    if (c.indexOf('launchpad') >= 0)
      return 'Once a week, check ' + name + ' for a new launch window and keep the allocation wallet ready.';
    if (c.indexOf('basis') >= 0)
      return 'Once a week, check the ' + name + ' basis spread on ' + chain + ' and note whether funding stayed positive.';
    if (c === 'chain')
      return 'Once a week, send one small transaction on ' + name + ' and confirm it lands on the block explorer.';
    if (c.indexOf('payment') >= 0)
      return 'Once a week, pay one small real bill through ' + name + ' on ' + chain + ' and keep the receipt.';
    if (c.indexOf('cedefi') >= 0)
      return 'Once a week, check the ' + name + ' yield on ' + chain + '; move only if the rate fell below the stated range.';
    if (c.indexOf('liquidity manager') >= 0)
      return 'Once a week, check the ' + name + ' ranges on ' + chain + '; rebalance only if the price left the active band.';
    if (c.indexOf('governance') >= 0)
      return 'Once a week, vote on one live ' + name + ' proposal on ' + chain + ' and record how the vote went.';
    if (c.indexOf('anchor') >= 0)
      return 'Once a week, check the ' + name + ' BTC backing on ' + chain + ' and confirm the peg is still holding.';
    if (c.indexOf('card') >= 0)
      return 'Once a week, spend a small amount with the ' + name + ' card on ' + chain + ' and keep the statement.';
    if (c.indexOf('decentralized btc') >= 0)
      return 'Once a week, check the ' + name + ' BTC peg on ' + chain + ' and confirm redemptions are still open.';
    return 'Do one qualifying action every week — a deposit, a borrow, a swap or a vote — so the wallet shows repeat use.';
  }
  function farmPlan(p) {
    var chain = p.chains.length > 0 ? p.chains[0] : 'its main chain';
    var capital = capitalTier(p);
    var hold = holdWindow(p.age_days);
    var gas = capital >= 150 ? 8 : 4;
    var holdAction = p.age_days == null
      ? 'Hold for at least ' + hold + ' days so activity lands in more than one snapshot.'
      : 'Hold for at least ' + hold + ' days — ' + p.name + ' has run ' + p.age_days + ' days with no token, so activity spans snapshots.';
    var pointsAction = p.age_days == null
      ? 'Open the protocol\'s points page and check whether this wallet qualifies.'
      : 'Open ' + p.name + '\'s points page and check whether ' + p.age_days + ' days of activity on this wallet qualifies.';
    return [
      { action: 'Open a fresh wallet on ' + chain + ' with only the $' + capital + ' for ' + p.name + '; keep the seed phrase offline.', cost: 'under $3 gas', time: '5 minutes' },
      { action: categoryAction(p, capital, chain), cost: '$' + capital + ' capital + ~$' + gas + ' gas', time: '15 min to set up' },
      { action: weeklyAction(p, chain), cost: '~$2 gas/week', time: '10 min/week' },
      { action: holdAction, cost: '$' + capital + ' locked', time: hold + ' days' },
      { action: pointsAction, cost: 'free to check', time: '10 minutes' },
      { action: 'Plan the exit first: pick the price or date to unwind the $' + capital + ' position on ' + chain + ', and the gas it takes.', cost: '~$4 gas to unwind', time: '10 min to plan' },
      { action: 'Log the wallet, hashes and dates for ' + p.name + ' against the ' + R.as_of + ' snapshot.', cost: 'free', time: '5 minutes' },
    ];
  }

  /* ---------- state ---------- */

  var state = {
    q: '', cat: '', chain: '', sort: 'implied',
    watchOnly: false, earlyOnly: false, view: 'board',
    shown: 60, selected: null,
  };
  var PAGE = 60;
  var errors = [];
  window.addEventListener('error', function (e) { errors.push(String(e.message || e.error)); });

  var $ = function (id) { return document.getElementById(id); };

  /* ---------- header, stats, filters ---------- */

  function renderMeta() {
    $('meta').innerHTML =
      'Snapshot <b>' + esc(R.as_of) + '</b> · DefiLlama · ' +
      '<b>' + R.board_size + '</b> rows · watchlist <b>' + R.watchlist_size + '/40</b>';
    $('footmeta').textContent =
      'Snapshot: ' + R.source + ' · Floor $' + R.floor_usd.toLocaleString('en-US') +
      ' · Model ' + R.model_version + ': implied = TVL × ' + R.model.baseMultiple +
      ' × (1 + growth × ' + R.model.growthWeight + ') × maturity × breadth · ' +
      R.board_size + ' board rows (' + R.early_size + ' early) · ' + R.live_size + ' launched for reference.';
  }

  function renderStats(rows) {
    var top10 = rows.slice(0, 10).reduce(function (a, r) { return a + r.scored.implied; }, 0);
    var growths = rows.map(function (r) { return r.change_7d; }).filter(function (g) { return g != null; }).sort(function (a, b) { return a - b; });
    var median = growths.length ? growths[Math.floor(growths.length / 2)] : null;
    var cats = {};
    rows.forEach(function (r) { cats[r.category || 'Uncategorised'] = (cats[r.category || 'Uncategorised'] || 0) + 1; });
    var topCat = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; })[0];
    $('stats').innerHTML =
      stat('Board rows', '<em>' + rows.length + '</em>', R.early_size + ' early · ' + R.watchlist_size + ' watchlist') +
      stat('Top-10 implied', money(top10), 'combined implied value') +
      stat('Median 7d change', pct(median, true), 'across ' + growths.length + ' reporting rows') +
      stat('Largest category', esc(topCat || '—'), (cats[topCat] || 0) + ' protocols on the board');
    function stat(k, v, s) {
      return '<div class="stat"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="s">' + s + '</div></div>';
    }
  }

  function fillSelects() {
    var cats = {}, chains = {};
    R.rows.forEach(function (r) {
      cats[r.category || 'Uncategorised'] = true;
      r.chains.forEach(function (c) { chains[c] = true; });
    });
    Object.keys(cats).sort().forEach(function (c) {
      var o = document.createElement('option'); o.value = c; o.textContent = c + ' (' + R.rows.filter(function (r) { return (r.category || 'Uncategorised') === c; }).length + ')';
      $('cat').appendChild(o);
    });
    Object.keys(chains).sort().forEach(function (c) {
      var o = document.createElement('option'); o.value = c; o.textContent = c;
      $('chain').appendChild(o);
    });
  }

  /* ---------- board ---------- */

  function scoredRows() {
    var t = tuning();
    return R.rows.map(function (r) { return Object.assign({}, r, { scored: score(r, t) }); });
  }

  function filteredRows() {
    var q = state.q.trim().toLowerCase();
    var rows = scoredRows().filter(function (r) {
      if (state.watchOnly && !WATCH[r.slug]) return false;
      if (state.earlyOnly && WATCH[r.slug]) return false;
      if (state.cat && (r.category || 'Uncategorised') !== state.cat) return false;
      if (state.chain && r.chains.indexOf(state.chain) < 0) return false;
      if (q && (r.name + ' ' + r.slug + ' ' + (r.category || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var by = {
      implied: function (a, b) { return b.scored.implied - a.scored.implied; },
      tvl: function (a, b) { return b.tvl_usd - a.tvl_usd; },
      growth: function (a, b) { return (b.change_7d == null ? -1e9 : b.change_7d) - (a.change_7d == null ? -1e9 : a.change_7d); },
      age: function (a, b) { return (b.age_days == null ? -1 : b.age_days) - (a.age_days == null ? -1 : a.age_days); },
      name: function (a, b) { return a.name < b.name ? -1 : a.name > b.name ? 1 : 0; },
    }[state.sort] || function (a, b) { return b.scored.implied - a.scored.implied; };
    rows.sort(by);
    return rows;
  }

  function chainCell(r) {
    if (!r.chains.length) return '<span class="muted">—</span>';
    // Dense watchlist shot: one chain only, so all 40 rows fit one frame.
    if (document.body.classList.contains('shot-watchlist')) {
      var rest1 = r.chains.length > 1 ? ' <span class="muted">+' + (r.chains.length - 1) + '</span>' : '';
      return '<b>' + esc(r.chains[0]) + '</b>' + rest1;
    }
    var first = r.chains.slice(0, 2).map(esc).join(', ');
    var rest = r.chains.length > 2 ? ' <span class="muted">+' + (r.chains.length - 2) + '</span>' : '';
    return '<b>' + first + '</b>' + rest;
  }

  function renderBoard() {
    var rows = filteredRows();
    // Board rank: position in the FULL board ordered by implied value under
    // the current model tuning — not the position in this filtered/sorted
    // view. A filtered view that renumbered 1..N would read as a new ranking.
    var full = scoredRows().slice().sort(function (a, b) { return b.scored.implied - a.scored.implied; });
    var rankOf = {};
    full.forEach(function (r, i) { rankOf[r.slug] = i + 1; });
    var maxImp = rows.length ? rows[0].scored.implied : 1;
    var shown = rows.slice(0, state.shown);
    var html = shown.map(function (r, i) {
      var g = r.change_7d;
      var gCls = g == null ? 'muted' : (g >= 0 ? 'up' : 'down');
      var badge = WATCH[r.slug]
        ? '<span class="chip watch">WATCHLIST</span>'
        : '<span class="chip early">EARLY</span>';
      // Square-root scale: implied values span 100x, so a linear bar would
      // leave every row but the first invisible.
      var w = Math.max(3, Math.round(Math.sqrt(r.scored.implied / maxImp) * 100));
      return '<tr' + (i < 3 ? ' class="top3"' : '') + '>' +
        '<td class="rank">' + rankOf[r.slug] + '</td>' +
        '<td><span class="pname">' + esc(r.name) + '<span class="slug">' + esc(r.slug) + '</span></span>' +
        '<span class="chip">' + esc(r.category || 'Uncategorised') + '</span>' + badge + '</td>' +
        '<td class="chains">' + chainCell(r) + '</td>' +
        '<td class="num">' + money(r.tvl_usd) + '</td>' +
        '<td class="num ' + gCls + '">' + pct(g, true) + '</td>' +
        '<td class="num">' + ageStr(r.age_days) + '</td>' +
        '<td class="num"><span class="imp">' + money(r.scored.implied) + '</span><span class="bar"><i style="width:' + w + '%"></i></span></td>' +
        '<td><button type="button" class="farmbtn" data-slug="' + esc(r.slug) + '">Farm plan</button></td>' +
        '</tr>';
    }).join('');
    $('rows').innerHTML = html || '<tr><td colspan="8" class="muted">No protocols match these filters.</td></tr>';
    $('showMore').style.display = rows.length > state.shown ? '' : 'none';
    $('shown').textContent = 'Showing ' + Math.min(state.shown, rows.length) + ' of ' + rows.length + ' rows';
    renderStats(rows);
    return rows;
  }

  function renderLive() {
    $('liverows').innerHTML = R.live.map(function (p) {
      var ratio = p.mcap_usd != null && p.tvl_usd > 0 ? (p.mcap_usd / p.tvl_usd).toFixed(2) + '×' : '—';
      var g = p.change_7d;
      var gCls = g == null ? 'muted' : (g >= 0 ? 'up' : 'down');
      return '<tr><td><span class="pname">' + esc(p.name) + '<span class="slug">' + esc(p.slug) + '</span></span>' +
        '<span class="chip">' + esc(p.category || 'Uncategorised') + '</span></td>' +
        '<td class="chains">' + chainCell(p) + '</td>' +
        '<td class="num">' + money(p.tvl_usd) + '</td>' +
        '<td class="num">' + money(p.mcap_usd) + '</td>' +
        '<td class="num">' + ratio + '</td>' +
        '<td class="num ' + gCls + '">' + pct(g, true) + '</td></tr>';
    }).join('');
  }

  /* ---------- detail drawer ---------- */

  function openDetail(slug) {
    var row = null;
    scoredRows().forEach(function (r) { if (r.slug === slug) row = r; });
    if (!row) return;
    state.selected = slug;
    var s = row.scored;
    var plan = farmPlan(row);
    // Plan totals, from the same step costs/times the plan itself states:
    // gas = first tx + setup gas + $2/week over the hold + unwind; hands-on
    // minutes exclude the calendar hold days.
    var capital = capitalTier(row);
    var hold = holdWindow(row.age_days);
    var gas = capital >= 150 ? 8 : 4;
    var weeks = Math.ceil(hold / 7);
    var gasTotal = 3 + gas + 2 * weeks + 4;
    var handsOn = 5 + 15 + 10 * weeks + 10 + 10 + 5;
    var steps = plan.map(function (st) {
      return '<li>' + esc(st.action) + '<span class="cost"><b>Cost:</b> ' + esc(st.cost) + ' · <b>Time:</b> ' + esc(st.time) + '</span></li>';
    }).join('');
    $('detail').innerHTML =
      '<h2>' + esc(row.name) + '</h2>' +
      '<p class="dsub">' + esc(row.slug) + ' · ' + esc(row.category || 'Uncategorised') + ' · ' +
      (WATCH[row.slug] ? 'Watchlist' : 'Early find') + ' · No token</p>' +
      '<div class="kv">' +
      kv('Implied', money(s.implied)) + kv('TVL', money(row.tvl_usd)) +
      kv('7d change', pct(row.change_7d, true)) + kv('Age', (row.age_days == null ? 'unknown' : row.age_days + ' days')) +
      kv('Chains', row.chains.length > 1 ? esc(row.chains[0]) + ' +' + (row.chains.length - 1) : esc(row.chains[0] || '—')) +
      kv('Listed', esc(row.listed_at || 'unknown')) +
      '</div>' +
      '<h3>How the value is built</h3>' +
      '<div class="math">' +
      'TVL ' + money(row.tvl_usd) + ' × ' + tuning().base.toFixed(2) + ' = <b>' + money(s.base) + '</b><br>' +
      'growth ' + pct(s.growthPct, true) + ' → × <b>' + s.growth.toFixed(4) + '</b><br>' +
      'maturity (' + (row.age_days == null ? 'age unknown, 365d assumed' : ageStr(row.age_days)) + ') → × <b>' + s.maturity.toFixed(4) + '</b><br>' +
      'breadth (' + row.chains.length + ' chain' + (row.chains.length === 1 ? '' : 's') + ') → × <b>' + s.breadth.toFixed(4) + '</b><br>' +
      '<span class="eq">= implied value ' + money(s.implied) + '</span>' +
      '</div>' +
      '<h3>Farm plan — 7 steps</h3>' +
      '<p class="plansum">7 steps · <b>$' + capital + ' capital</b> · ≈$' + gasTotal + ' gas · ' + hold + '-day hold · ~' + handsOn + ' min hands-on</p>' +
      '<ol class="steps">' + steps + '</ol>' +
      '<div class="warn">No token is confirmed for this protocol. The implied value is a model ' +
      'claim from snapshot figures, not a promise of a launch or a price. Verify every step on ' +
      'the protocol\'s own site and never pay anyone to claim.</div>';
    function kv(k, v) { return '<div><div class="k">' + k + '</div><div class="v">' + v + '</div></div>'; }
    $('drawer').hidden = false;
    $('backdrop').hidden = false;
  }
  function closeDetail() {
    state.selected = null;
    $('drawer').hidden = true;
    $('backdrop').hidden = true;
  }

  /* ---------- view switching ---------- */

  function setView(view) {
    state.view = view;
    $('tabBoard').classList.toggle('active', view === 'board');
    $('tabLive').classList.toggle('active', view === 'live');
    $('tabBoard').setAttribute('aria-selected', view === 'board' ? 'true' : 'false');
    $('tabLive').setAttribute('aria-selected', view === 'live' ? 'true' : 'false');
    $('board').style.display = view === 'board' ? '' : 'none';
    document.querySelector('.more').style.display = view === 'board' ? '' : 'none';
    $('liveview').hidden = view !== 'live';
    if (view === 'live') renderLive();
  }

  function rerender() {
    if (state.view === 'board') renderBoard();
    $('fBase').textContent = tuning().base.toFixed(2);
    $('fGrowth').textContent = tuning().growthW.toFixed(2);
    $('oBase').textContent = tuning().base.toFixed(2);
    $('oGrowth').textContent = tuning().growthW.toFixed(2);
    $('oMaturity').textContent = Math.round(tuning().horizon / 365) + 'y';
  }

  /* ---------- events ---------- */

  $('q').addEventListener('input', function () { state.q = this.value; state.shown = PAGE; renderBoard(); });
  $('cat').addEventListener('change', function () { state.cat = this.value; state.shown = PAGE; renderBoard(); });
  $('chain').addEventListener('change', function () { state.chain = this.value; state.shown = PAGE; renderBoard(); });
  $('sort').addEventListener('change', function () { state.sort = this.value; state.shown = PAGE; renderBoard(); });
  $('watchOnly').addEventListener('change', function () { state.watchOnly = this.checked; if (this.checked) { state.earlyOnly = false; $('earlyOnly').checked = false; } state.shown = PAGE; renderBoard(); });
  $('earlyOnly').addEventListener('change', function () { state.earlyOnly = this.checked; if (this.checked) { state.watchOnly = false; $('watchOnly').checked = false; } state.shown = PAGE; renderBoard(); });
  $('showMore').addEventListener('click', function () { state.shown += PAGE; renderBoard(); });
  $('tabBoard').addEventListener('click', function () { setView('board'); });
  $('tabLive').addEventListener('click', function () { setView('live'); });
  $('rows').addEventListener('click', function (e) {
    var b = e.target.closest('button.farmbtn');
    if (b) openDetail(b.getAttribute('data-slug'));
  });
  $('closeDrawer').addEventListener('click', closeDetail);
  $('backdrop').addEventListener('click', closeDetail);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDetail(); });
  ['sBase', 'sGrowth', 'sMaturity'].forEach(function (id) {
    $(id).addEventListener('input', function () { state.shown = PAGE; rerender(); if (state.selected) openDetail(state.selected); });
  });
  $('resetModel').addEventListener('click', function () {
    $('sBase').value = R.model.baseMultiple;
    $('sGrowth').value = R.model.growthWeight;
    $('sMaturity').value = R.model.maturityHorizonDays;
    state.shown = PAGE; rerender(); if (state.selected) openDetail(state.selected);
  });

  /* ---------- boot ---------- */

  renderMeta();
  fillSelects();
  renderBoard();

  // Deterministic screenshot states: ?shot=board | detail | filtered | watchlist
  var shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'detail') {
    var first = filteredRows()[0];
    if (first) openDetail(first.slug);
  } else if (shot === 'filtered') {
    state.cat = 'Lending';
    $('cat').value = 'Lending';
    state.sort = 'growth';
    $('sort').value = 'growth';
    renderBoard();
  } else if (shot === 'watchlist') {
    // The whole 40/40 watchlist in one dense frame: board ranks shown,
    // sorted by implied value. Body class strips the page chrome so all
    // 40 rows fit in 900 px.
    state.watchOnly = true;
    $('watchOnly').checked = true;
    state.sort = 'implied';
    $('sort').value = 'implied';
    state.shown = 40;
    document.body.classList.add('shot-watchlist');
    var cap = $('shotcap');
    renderBoard();
    var wrows = filteredRows();
    var wImplied = wrows.reduce(function (a, r) { return a + r.scored.implied; }, 0);
    var wAges = wrows.map(function (r) { return r.age_days; }).filter(function (a) { return a != null; }).sort(function (a, b) { return a - b; });
    var wMedianAge = wAges.length ? wAges[Math.floor(wAges.length / 2)] : null;
    cap.textContent = 'WATCHLIST ONLY — 40/40 covered · ranked by implied value · ranks shown are board ranks #1–#226 · combined implied ' + money(wImplied) + (wMedianAge == null ? '' : ' · median age ' + wMedianAge + ' days');
    cap.hidden = false;
  }

  window.__radar = {
    state: function () {
      var rows = filteredRows();
      return {
        rows: rows.length, shown: Math.min(state.shown, rows.length),
        selected: state.selected, view: state.view,
        topImplied: rows.length ? rows[0].scored.implied : 0,
        errors: errors,
      };
    },
  };
})();
