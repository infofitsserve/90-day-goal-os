/* 90-Day Goal OS Pro layer: role templates, KRA/KPI cards, process & SLA, roadmap, performance, per-section AI assistant.
   Offline and rule-based: no personal data leaves the browser. */
(function () {
  const L = window.LIB; if (!L) return;
  const $ = id => document.getElementById(id), e = esc;
  const LV = { IC: 'Individual', MGR: 'Manager', HEAD: 'Head', EXEC: 'Executive' };
  const HZ = { 90: 'Quarterly · 90-day sprint', 180: 'Half-yearly · 2 sprints (180 days)', 365: 'Yearly · 4 sprints (365 days)' };
  const SECT = { dashboard: 'Dashboard', role: 'Role Setup', settings: 'Goal Settings', kpi: 'KRA & KPI', process: 'Process & SLA', plan: 'Roadmap', milestones: 'Milestones', tasks: 'Actions', habits: 'Habits', reviews: 'Reviews', journal: 'Journal', perf: 'Performance', coach: 'AI Coach', admin: 'Admin' };

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    '.aibox{margin-bottom:14px;padding:13px 16px}.aibox b{color:#0b3b8c}.aibox ul{margin:6px 0 0;padding-left:18px}.aibox li{margin:3px 0}' +
    '.kra-card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;box-shadow:0 3px 14px #14213d0a;grid-column:span 6}@media(max-width:900px){.kra-card{grid-column:span 12}}' +
    '.kra-head{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:12px}.kra-head h3{margin:4px 0 2px;font-size:17px}' +
    '.ring{--p:0;--c:#2563eb;width:62px;height:62px;border-radius:50%;background:conic-gradient(var(--c) calc(var(--p)*1%),#e9eef5 0);display:grid;place-items:center;position:relative;flex:none}.ring:before{content:"";position:absolute;inset:7px;background:#fff;border-radius:50%}.ring span{position:relative;font-weight:800;font-size:13px}' +
    '.kpi{border-top:1px solid var(--line);padding:12px 0}.kpi-top{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}.kpi-nums{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}.kpi-nums label{font-size:11px;margin:0 0 3px;color:var(--muted)}.kpi-nums input{padding:6px 8px;font-size:13px}.sla{display:flex;gap:6px;align-items:center;font-size:12px;color:var(--muted);margin:6px 0}.sla input{padding:5px 8px;font-size:12px}' +
    '.chip{display:inline-block;border-radius:99px;padding:3px 9px;font-size:11px;font-weight:800;white-space:nowrap}.chip.ok{background:#e7f6ec;color:#15803d}.chip.warn{background:#fdf1dc;color:#9a6208}.chip.bad{background:#fdebea;color:#b42318}.chip.info{background:#eef4ff;color:#244a91}' +
    '.kstrip{grid-column:span 12;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}@media(max-width:760px){.kstrip{grid-template-columns:repeat(2,1fr)}.kpi-nums{grid-template-columns:repeat(2,1fr)}}' +
    '#kpi .span-5{grid-column:span 12;order:9}#kpi .kdel{display:none}' +
    '.flow{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.flow span.step{background:#eef4ff;color:#244a91;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:700}.flow span.arr{color:#98a2b3}' +
    '.stp{display:grid;grid-template-columns:34px 1fr auto;gap:10px;align-items:center}.num{width:30px;height:30px;border-radius:50%;background:var(--navy);color:#fff;display:grid;place-items:center;font-weight:800;font-size:13px}' +
    '.bar{display:flex;align-items:center;gap:10px;margin:7px 0}.bar b{min-width:200px;font-size:13px}.bar .progress{flex:1}.bar em{min-width:42px;text-align:right;font-style:normal;font-weight:800;font-size:13px}' +
    '.now{outline:2px solid var(--blue)}.span-7{grid-column:span 7}.span-5{grid-column:span 5}@media(max-width:760px){.span-7,.span-5{grid-column:span 12}}</style>');

  /* ---------- helpers ---------- */
  const H = () => +(data.setup.horizon || 90);
  const dayNo = () => { const s = data.setup.startDate || today(); return Math.max(1, Math.min(H(), Math.floor((Date.now() - new Date(s + 'T12:00:00')) / 864e5) + 1)); };
  const expected = () => dayNo() / H() * 100;
  const stat = (p, x) => { const g = p - x; return g >= 0 ? ['Ahead of pace', 'ok'] : g >= -10 ? ['On pace', 'ok'] : g >= -25 ? ['Behind pace', 'warn'] : ['At risk', 'bad']; };
  const colour = c => c === 'ok' ? '#15803d' : c === 'warn' ? '#d48a17' : '#b42318';
  const kw = ks => ks.reduce((a, k) => a + (+k.weight || 0), 0);
  const kscore = ks => { const w = kw(ks); return w ? ks.reduce((a, k) => a + kpiAttain(k) * (+k.weight || 0), 0) / w : 0; };
  const groups = () => { const m = {}; data.kpis.forEach(k => (m[k.kra || 'General'] = m[k.kra || 'General'] || []).push(k)); return m; };
  const slaAvg = () => { const a = data.process.filter(p => p.slaMet !== '' && p.slaMet != null); return a.length ? a.reduce((x, p) => x + (+p.slaMet), 0) / a.length : null; };
  const forecast = () => { const d = dayNo(); return d < 7 || !data.kpis.length ? null : Math.min(100, perf() / d * H()); };
  const sprintIdx = () => Math.min(3, Math.floor((dayNo() - 1) / 90));
  const ensure = () => {
    data.roadmap = data.roadmap || { year: '', h1: '', h2: '', q: ['', '', '', ''] };
    data.process = data.process || [];
    data.setup.horizon = data.setup.horizon || '90';
  };
  const val = id => ($(id) || {}).value || '';

  /* ---------- template builder ---------- */
  function tpl(dk, des, sec) {
    const d = L.depts[dk], lv = (d.des.find(x => x[0] === des) || [0, 'IC'])[1];
    let ks = d.kras.map(k => ({ n: k.n, w: k.w, p: k.p }));
    if (lv === 'MGR') ks.push(L.mgr); if (lv === 'HEAD') ks.push(L.head);
    if (sec && L.sect[sec]) ks.push({ n: 'Industry Excellence · ' + sec, w: 10, p: L.sect[sec] });
    ks.push(L.common);
    const T = ks.reduce((a, k) => a + k.w, 0);
    ks = ks.map(k => ({ n: k.n, w: k.w * 100 / T, p: k.p }));
    return { ks, lv, d };
  }
  function weights(ks) {
    const out = []; ks.forEach(k => k.p.forEach(() => out.push(Math.round(k.w / k.p.length * 100) / 100)));
    const diff = Math.round((100 - out.reduce((a, b) => a + b, 0)) * 100) / 100; out[out.length - 1] = Math.round((out[out.length - 1] + diff) * 100) / 100; return out;
  }
  function apply() {
    const dk = val('rDept'), des = val('rDes'), sec = val('rSect'), hz = val('rHz') || '90';
    if (!dk || !des) return alert('Select a department and designation.');
    if ((data.kpis.length || data.process.length) && !confirm('This replaces your current KRAs/KPIs, process flow, milestones and starter actions. Continue?')) return;
    const { ks, lv, d } = tpl(dk, des, sec), start = val('rStart') || today(), h = +hz, end = dateAdd(start, h - 1), w = weights(ks);
    let i = 0; data.kpis = [];
    ks.forEach(k => k.p.forEach(p => data.kpis.push({ id: uid(), kra: k.n, name: p[0], unit: p[1], baseline: p[2], target: p[3], current: p[2], weight: w[i++], cadence: p[4], sla: p[5] || '', updated: today() })));
    data.process = d.flow.map(f => ({ id: uid(), name: f[0], sla: f[1], status: 'Planned', slaMet: '' }));
    const s = data.setup; s.dept = dk; s.des = des; s.sector = sec; s.horizon = hz; s.startDate = start; s.endDate = end;
    s.goal = val('rGoal').trim() || des + ' · ' + d.name + ': achieve 100% of KRA/KPI targets and SLA by ' + end;
    s.category = s.category || 'Business';
    s.why = s.why || 'Deliver measurable results, protect service quality and grow my career/business.';
    s.success = 'Weighted KPI index at 100%, SLA compliance at 95% or higher, all milestones closed by ' + end + '.';
    s.baseline = 'All KPI baselines captured on day 1–3.'; s.target = '100% weighted KPI index and 95%+ SLA compliance.';
    s.minimum = s.minimum || '15 minutes: update KPIs and write the top-3 priorities.';
    s.ifthen = s.ifthen || 'If I miss the daily plan, then I will do the minimum action first thing next morning.';
    const n = Math.max(1, Math.round(h / 90));
    data.phases = { 0: 'Foundation: capture baselines, publish process and SLA, start the daily and weekly rhythm.', 1: 'Build: close gaps on the lowest KRA, tighten SLA, review weekly, remove blockers.', 2: 'Deliver: push every KPI to target, document results, plan the next sprint.' };
    data.roadmap = { year: h === 365 ? s.goal : '', h1: h >= 180 ? 'First half: reach 50% of annual KPI targets with SLA at 90%+.' : '', h2: h >= 180 ? 'Second half: reach 100% of annual KPI targets with SLA at 95%+.' : '', q: ['Sprint 1 · Foundation: baselines, process and SLA live; reach 100% of sprint targets.', n > 1 ? 'Sprint 2 · Scale what worked; fix the weakest KRA.' : '', n > 2 ? 'Sprint 3 · Optimise efficiency and cost; strengthen team and clients.' : '', n > 3 ? 'Sprint 4 · Deliver the year: close gaps, document, plan next year.' : ''] };
    data.milestones = []; for (let k = 0; k < n; k++) [['Days 1–30', 29, 'Baselines locked, process and SLA live'], ['Days 31–60', 59, '50% weighted KPI attainment; weakest KRA fixed'], ['Days 61–90', 89, '100% of sprint targets; review and close-out']].forEach(m => data.milestones.push({ id: uid(), name: (n > 1 ? 'Sprint ' + (k + 1) + ' · ' : '') + m[2], date: dateAdd(start, k * 90 + m[1]), phase: m[0], measure: m[2], done: false }));
    data.tasks = [['Capture baseline for every KPI', 2, 'High', 'All KPIs', 60], ['Publish process flow and SLA to team / clients', 4, 'High', 'Process & SLA', 45], ['Hold the first weekly review', 6, 'High', 'Weekly review', 30]];
    ks.forEach((k, j) => data.tasks.push(['Weekly KPI push: ' + k.n, 7 + (j % 6), 'Medium', k.n, 45]));
    data.tasks.push(['Day-30 checkpoint: review KRA scores', 29, 'High', 'Milestone', 60], ['Day-60 checkpoint: fix weakest KRA', 59, 'High', 'Milestone', 60], ['Close-out review and next plan', h - 1, 'High', 'Milestone', 90]);
    data.tasks = data.tasks.map(t => ({ id: uid(), name: t[0], date: dateAdd(start, t[1]), priority: t[2], link: t[3], time: t[4], notes: '', done: false }));
    data.habits = d.hab.map(x => ({ id: uid(), name: x[0], freq: 'Daily', cue: x[1], min: x[2] })).concat([{ id: uid(), name: 'Update KPIs and SLA log', freq: 'Weekdays', cue: 'End of day', min: '10 min' }]);
    log('role', des + ' / ' + d.name); save('role template applied');
    $('rMsg').innerHTML = '<span class="chip ok">Plan created</span> ' + data.kpis.length + ' KPIs across ' + ks.length + ' KRAs, ' + data.process.length + ' process steps, ' + data.milestones.length + ' milestones, ' + data.tasks.length + ' actions. Next: review targets in KRA &amp; KPI.';
  }

  /* ---------- panels ---------- */
  const panels = `
<section id="role" class="panel"><div class="grid"><div class="card span-8"><h2>Role Setup · 100% plan generator</h2>
<p class="muted">Choose who you are and how long you are planning. The Goal OS builds your goal, KRAs, KPIs with SLA, process flow, milestones, actions and habits. Template targets are starting points: tune them to your reality.</p>
<div class="row"><div><label>Department / function</label><select id="rDept"></select></div><div><label>Designation</label><select id="rDes"></select></div></div>
<div class="row"><div><label>Industry / sector</label><select id="rSect"></select></div><div><label>Planning horizon</label><select id="rHz"><option value="90">${HZ[90]}</option><option value="180">${HZ[180]}</option><option value="365">${HZ[365]}</option></select></div></div>
<div class="row"><div><label>Start date</label><input id="rStart" type="date"></div><div><label>Custom goal statement (optional)</label><input id="rGoal" placeholder="Auto-written if left blank"></div></div>
<p><button onclick="PRO.apply()">Generate my 100% plan</button> <span id="rMsg"></span></p></div>
<div class="card span-4"><h3>What you will get</h3><div id="rPreview"></div></div></div></section>
<section id="process" class="panel"><div class="grid"><div class="card span-12"><h2>Process flow &amp; SLA</h2><p class="muted">The end-to-end workflow for your role. Each step has a service-level agreement (SLA). Record the % of cases that met the SLA to see your compliance.</p><div id="flowChips" class="flow"></div></div>
<div class="card span-8"><h3>Steps</h3><div id="procList"></div></div>
<div class="card span-4"><h3>SLA compliance</h3><div class="metric" id="slaVal">—</div><div class="metric-label">Average of steps with data</div><hr><h3>Add step</h3><label>Step name</label><input id="psName" placeholder="Quality check"><label>SLA</label><input id="psSla" placeholder="≤24h"><p><button onclick="PRO.padd()">Add step</button></p></div></div></section>
<section id="plan" class="panel"><div class="grid"><div class="card span-8"><h2>Roadmap · quarterly, half-yearly &amp; yearly</h2><p class="muted">Every 90 days is one sprint. Four sprints make a year; two make a half-year.</p>
<label>Yearly objective</label><textarea id="rdYear"></textarea><div class="row"><div><label>First half (H1) outcome</label><textarea id="rdH1"></textarea></div><div><label>Second half (H2) outcome</label><textarea id="rdH2"></textarea></div></div>
<div class="row"><div><label>Q1 · Sprint 1 objective</label><textarea id="rdQ0"></textarea></div><div><label>Q2 · Sprint 2 objective</label><textarea id="rdQ1"></textarea></div></div>
<div class="row"><div><label>Q3 · Sprint 3 objective</label><textarea id="rdQ2"></textarea></div><div><label>Q4 · Sprint 4 objective</label><textarea id="rdQ3"></textarea></div></div><button onclick="PRO.saveRoad()">Save roadmap</button></div>
<div class="card span-4"><h3>Sprint calendar</h3><div id="sprintTable"></div></div></div></section>
<section id="perf" class="panel"><div class="grid"><div class="card span-12"><h2>Performance dashboard</h2><div class="toolbar"><button onclick="window.print()">Print / Save PDF</button><button class="secondary" onclick="PRO.exportKPI()">Export KPI report CSV</button></div><div id="perfTop" class="kstrip"></div></div>
<div class="card span-7"><h3>KRA scorecard</h3><div id="perfKra"></div></div><div class="card span-5"><h3>Attention list</h3><div id="perfRisk"></div></div></div></section>`;
  document.querySelector('footer').insertAdjacentHTML('beforebegin', panels);

  /* AI coach tab: ask box */
  $('coach').querySelector('.grid').insertAdjacentHTML('afterbegin', '<div class="card span-12"><h2>Ask the assistant</h2><div class="row" style="grid-template-columns:1fr auto"><input id="askQ" placeholder="Try: how am I doing? what is my forecast? which KRA is weakest? SLA? overdue?"><button onclick="PRO.ask()">Ask</button></div><div class="flow" style="margin:8px 0">' +
    ['How am I doing?', 'Forecast', 'Weakest KRA', 'SLA status', 'Overdue actions', 'Roadmap'].map(q => '<button class="secondary small" onclick="$(\'askQ\').value=\'' + q + '\';PRO.ask()">' + q + '</button>').join('') + '</div><div id="askOut" class="item"><span class="muted">Answers use only the data saved in this browser.</span></div></div><div class="card span-12"><h2>Full review · every section</h2><div id="fullReview"></div></div>');

  /* ---------- AI assistant ---------- */
  function tips(tab) {
    const t = [], s = data.setup, open = data.tasks.filter(x => !x.done), over = open.filter(x => x.date && x.date < today()), g = groups(), p = perf(), x = expected();
    const none = !data.kpis.length;
    switch (tab) {
      case 'dashboard':
        if (none) t.push('Start in <b>Role Setup</b>: pick your department and designation to auto-build KRAs, KPIs, SLA, process and actions.');
        else { const st = stat(p, x); t.push('Performance index <b>' + Math.round(p) + '%</b> vs expected pace <b>' + Math.round(x) + '%</b>: <b>' + st[0] + '</b>.'); const w = Object.entries(g).sort((a, b) => kscore(a[1]) - kscore(b[1]))[0]; if (w && kscore(w[1]) < 100) t.push('Weakest KRA: <b>' + e(w[0]) + '</b> (' + Math.round(kscore(w[1])) + '%). Put your next focus block there.'); }
        if (over.length) t.push(over.length + ' overdue action(s). Start with “' + e(over[0].name) + '”.'); break;
      case 'role':
        if (!s.dept) t.push('Select department, designation, sector and horizon, then click <b>Generate my 100% plan</b>.');
        else { t.push('Active plan: <b>' + e(s.des) + '</b> · ' + e(L.depts[s.dept].name) + ' · ' + HZ[s.horizon] + '.'); t.push('Next: open <b>KRA &amp; KPI</b> and replace template baselines and targets with your real numbers.'); } break;
      case 'settings': {
        const miss = [['goal', 'goal'], ['why', 'reason'], ['success', 'success evidence'], ['baseline', 'baseline'], ['target', 'target'], ['ifthen', 'if-then plan'], ['minimum', 'minimum action']].filter(k => !(s[k[0]] || '').toString().trim()).map(k => k[1]);
        if (miss.length) t.push('Complete: ' + miss.join(', ') + '. A goal needs a clear outcome, measure and obstacle plan.'); if ((+s.confidence || 7) < 6) t.push('Confidence is ' + s.confidence + '/10. Shrink the first milestone until confidence reaches 7+.');
        if (s.goal && !/\d/.test(s.goal)) t.push('Make the goal measurable: add a number or date to “' + e(s.goal.slice(0, 50)) + '”.'); break; }
      case 'kpi': {
        if (none) { t.push('No KPIs yet. Use <b>Role Setup</b> or add your own below.'); break; }
        const W = Math.round(kw(data.kpis) * 100) / 100; if (Math.abs(W - 100) > 0.5) t.push('KPI weights total <b>' + W + '%</b>, not 100%. Click “Normalize weights to 100%”.');
        const flat = data.kpis.filter(k => k.target === k.baseline); if (flat.length) t.push(flat.length + ' KPI(s) have target equal to baseline (e.g. ' + e(flat[0].name) + '). Set a real target.');
        const stale = data.kpis.filter(k => k.updated < dateAdd(today(), -7)); if (stale.length) t.push(stale.length + ' KPI(s) not updated for 7+ days. Refresh “' + e(stale[0].name) + '”.');
        const w = Object.entries(g).sort((a, b) => kscore(a[1]) - kscore(b[1]))[0]; if (w) t.push('Lowest KRA: <b>' + e(w[0]) + '</b> at ' + Math.round(kscore(w[1])) + '%.'); break; }
      case 'process': {
        if (!data.process.length) { t.push('No process steps. Run <b>Role Setup</b> to load the standard flow with SLAs.'); break; }
        const w = data.process.filter(q => q.slaMet !== '' && +q.slaMet < 90).sort((a, b) => a.slaMet - b.slaMet)[0]; if (w) t.push('SLA gap: <b>' + e(w.name) + '</b> met only ' + w.slaMet + '% (' + e(w.sla) + '). Find the delay cause and fix this first.');
        const nd = data.process.filter(q => q.slaMet === '').length; if (nd) t.push(nd + ' step(s) have no SLA data yet. Record the % met each week.'); if (!w && !nd) t.push('All steps measured and above 90%. Raise the SLA target by 5% next sprint.'); break; }
      case 'plan': {
        const i = sprintIdx(); if (!data.roadmap.q[i]) t.push('Write the objective for the current sprint (Q' + (i + 1) + ').'); if (H() > 90 && !data.roadmap.year) t.push('Add a yearly objective so each sprint links to the larger outcome.');
        t.push('Current position: sprint ' + (i + 1) + ', day ' + dayNo() + ' of ' + H() + '.'); break; }
      case 'milestones': {
        const od = data.milestones.filter(m => !m.done && m.date && m.date < today()); if (od.length) t.push(od.length + ' milestone(s) overdue. Re-plan or close “' + e(od[0].name) + '”.');
        const nx = data.milestones.filter(m => !m.done && m.date >= today()).sort((a, b) => a.date.localeCompare(b.date))[0]; if (nx) t.push('Next milestone: <b>' + e(nx.name) + '</b> on ' + e(nx.date) + '.'); if (!data.milestones.length) t.push('Add three milestones: day 30, day 60 and day 90.'); break; }
      case 'tasks': {
        if (over.length) t.push(over.length + ' overdue. Finish “' + e(over[0].name) + '” or reschedule it today.'); const nd = open.filter(q => !q.date).length; if (nd) t.push(nd + ' open action(s) have no due date.');
        if (open.filter(q => q.priority === 'High').length > 5) t.push('More than 5 high-priority actions. Keep only the top 3 as High.'); if (!open.length) t.push('No open actions. Add the next step for your weakest KRA.'); break; }
      case 'habits': {
        if (!data.habits.length) { t.push('Add one repeatable habit tied to a cue.'); break; } const days = Array.from({ length: 7 }, (_, i) => dateAdd(today(), i - 6)); let d = 0, n = 0; days.forEach(dd => data.habits.forEach(h => { n++; if (data.habitLog[dd] && data.habitLog[dd][h.id]) d++; }));
        const r = Math.round(d / n * 100); t.push('7-day consistency: <b>' + r + '%</b>.'); if (r < 50) t.push('Shrink each habit to its minimum version and attach it to a fixed cue.'); break; }
      case 'reviews': {
        const r = data.reviews[0]; if (!r) t.push('No weekly review yet. Do one this week: win, miss, learning, next priority.'); else { const dd = Math.floor((Date.now() - new Date(r.date + 'T12:00:00')) / 864e5); t.push(dd > 6 ? 'Last review was ' + dd + ' days ago. Schedule one today.' : 'Review rhythm is healthy.'); } break; }
      case 'journal': if (!data.journal.some(j => j.date === today())) t.push('No reflection today. Capture the most important action and tomorrow’s first step.'); else t.push('Today’s reflection is saved.'); break;
      case 'perf': {
        if (none) { t.push('No data yet. Generate a plan in Role Setup.'); break; } const f = forecast(), sl = slaAvg();
        t.push(f === null ? 'Forecast appears after 7 days of data.' : 'Linear forecast at current pace: <b>' + Math.round(f) + '%</b> by day ' + H() + (f < 90 ? '. Raise weekly output on the weakest KRA.' : '. Keep the pace.'));
        if (sl !== null && sl < 95) t.push('SLA compliance is ' + Math.round(sl) + '%. Target is 95%+.'); break; }
      case 'coach': t.push(coach()); break;
      case 'admin': t.push('Data is stored in this browser. Export a backup weekly' + (window.supabase ? ', or sign in to sync to the cloud.' : '.')); break;
    }
    return t.slice(0, 4);
  }
  function aiBoxes() {
    Object.keys(SECT).forEach(tab => {
      const pn = $(tab); if (!pn) return; let b = pn.querySelector('.aibox');
      if (!b) { b = document.createElement('div'); b.className = 'card coach aibox'; pn.insertBefore(b, pn.firstChild); }
      const t = tips(tab); b.innerHTML = '<b>AI Assistant · ' + SECT[tab] + '</b><ul>' + (t.length ? t : ['Everything in this section looks good. Keep going.']).map(x => '<li>' + x + '</li>').join('') + '</ul>';
    });
    $('fullReview').innerHTML = Object.keys(SECT).filter(k => k !== 'coach').map(k => '<div class="item"><b>' + SECT[k] + '</b><ul>' + (tips(k).map(x => '<li>' + x + '</li>').join('') || '<li>No issues.</li>') + '</ul></div>').join('');
  }
  function ask() {
    const q = val('askQ').toLowerCase(); let a;
    if (/forecast|finish|project|predict/.test(q)) a = tips('perf').join('<br>');
    else if (/weak|lowest|behind|risk/.test(q)) a = tips('kpi').join('<br>') + '<br>' + tips('dashboard').join('<br>');
    else if (/sla|process|flow/.test(q)) a = tips('process').join('<br>');
    else if (/overdue|task|action/.test(q)) a = tips('tasks').join('<br>');
    else if (/roadmap|plan|quarter|year|half/.test(q)) a = tips('plan').join('<br>');
    else if (/review|reflect/.test(q)) a = tips('reviews').join('<br>');
    else if (/how|status|summary|doing/.test(q)) a = tips('dashboard').concat(tips('perf')).join('<br>');
    else a = coach() + '<br><span class="hint">Ask about: status, forecast, weakest KRA, SLA, overdue actions, roadmap, review.</span>';
    $('askOut').innerHTML = a || 'Nothing to report yet.'; log('ask', q.slice(0, 40)); localStorage.setItem(KEY, JSON.stringify(data));
  }

  /* ---------- renderers ---------- */
  function renderKRA() {
    const old = $('kpiList'); if (old) { const c = old.closest('.card'); if (c) c.style.display = 'none'; }
    const grid = $('kpi').querySelector('.grid'); let box = $('kraCards');
    if (!box) { box = document.createElement('div'); box.id = 'kraCards'; box.style.display = 'contents'; grid.insertBefore(box, grid.firstChild); }
    const g = groups(), x = expected(), p = perf(), W = Math.round(kw(data.kpis) * 100) / 100, st = stat(p, x);
    let h = '<div class="kstrip"><div class="card"><div class="metric">' + Math.round(p) + '%</div><div class="metric-label">Weighted performance index</div></div><div class="card"><div class="metric">' + Object.keys(g).length + '</div><div class="metric-label">KRAs</div></div><div class="card"><div class="metric">' + data.kpis.length + '</div><div class="metric-label">KPIs</div></div><div class="card"><div class="metric" style="color:' + (Math.abs(W - 100) < .5 ? '#15803d' : '#b42318') + '">' + W + '%</div><div class="metric-label">Total weight (target 100%) <button class="secondary small" onclick="PRO.norm()">Normalize</button></div></div></div>';
    if (!data.kpis.length) h += '<div class="card span-12"><div class="empty">No KRAs yet. Use Role Setup to generate a complete set, or add a KPI below.</div></div>';
    Object.entries(g).forEach(([n, ks]) => {
      const sc = kscore(ks), s2 = stat(sc, x);
      h += '<div class="kra-card"><div class="kra-head"><div><span class="pill">KRA · weight ' + Math.round(kw(ks) * 10) / 10 + '%</span><h3>' + e(n) + '</h3><span class="chip ' + s2[1] + '">' + s2[0] + '</span> <span class="hint">' + ks.length + ' KPIs</span></div><div class="ring" style="--p:' + Math.round(sc) + ';--c:' + colour(s2[1]) + '"><span>' + Math.round(sc) + '%</span></div></div>';
      ks.forEach(k => { const a = kpiAttain(k), s3 = stat(a, x), id = k.id;
        h += '<div class="kpi"><div class="kpi-top"><div><b>' + e(k.name) + '</b><div class="hint">' + e(k.cadence) + ' · unit: ' + e(k.unit) + '</div></div><span class="chip ' + s3[1] + '">' + Math.round(a) + '%</span></div>' +
          '<div class="kpi-nums"><div><label>Baseline</label><input type="number" step="any" value="' + k.baseline + '" onchange="PRO.kf(\'' + id + '\',\'baseline\',this.value)"></div><div><label>Current</label><input type="number" step="any" value="' + k.current + '" onchange="PRO.kf(\'' + id + '\',\'current\',this.value)"></div><div><label>Target</label><input type="number" step="any" value="' + k.target + '" onchange="PRO.kf(\'' + id + '\',\'target\',this.value)"></div><div><label>Weight %</label><input type="number" step="any" value="' + k.weight + '" onchange="PRO.kf(\'' + id + '\',\'weight\',this.value)"></div></div>' +
          '<div class="progress"><i style="width:' + a + '%"></i></div><div class="sla"><b>SLA</b><input value="' + e(k.sla || '') + '" placeholder="Add SLA" onchange="PRO.kf(\'' + id + '\',\'sla\',this.value)"><button class="danger small" onclick="del(\'kpis\',\'' + id + '\')">Delete</button></div></div>'; });
      h += '</div>'; });
    box.innerHTML = h;
  }
  function renderRole() {
    const D = $('rDept'); if (!D.options.length) {
      D.innerHTML = Object.entries(L.depts).map(([k, d]) => '<option value="' + k + '">' + e(d.name) + '</option>').join('');
      $('rSect').innerHTML = '<option value="">General (no sector add-on)</option>' + Object.keys(L.sect).map(s => '<option>' + e(s) + '</option>').join('');
      D.onchange = () => { fillDes(); prev(); }; ['rDes', 'rSect', 'rHz'].forEach(i => $(i).onchange = prev); fillDes();
    }
    if (data.setup.dept && !$('role').contains(document.activeElement)) { D.value = data.setup.dept; fillDes(); $('rDes').value = data.setup.des; $('rSect').value = data.setup.sector || ''; $('rHz').value = data.setup.horizon; }
    if (!$('rStart').value) $('rStart').value = data.setup.startDate || today(); prev();
  }
  function fillDes() { const d = L.depts[$('rDept').value]; $('rDes').innerHTML = d.des.map(x => '<option value="' + e(x[0]) + '">' + e(x[0]) + ' · ' + LV[x[1]] + '</option>').join(''); }
  function prev() {
    const dk = val('rDept'); if (!dk) return; const { ks, lv, d } = tpl(dk, val('rDes'), val('rSect'));
    $('rPreview').innerHTML = '<p><span class="chip info">' + LV[lv] + ' level</span></p><p><b>' + ks.length + ' KRAs · ' + ks.reduce((a, k) => a + k.p.length, 0) + ' KPIs with SLA</b><br>' + d.flow.length + '-step process flow<br>Milestones, actions, habits, roadmap</p>' + ks.map(k => '<div class="hint">' + Math.round(k.w) + '% · ' + e(k.n) + '</div>').join('');
  }
  function renderProcess() {
    $('flowChips').innerHTML = data.process.length ? data.process.map((p, i) => (i ? '<span class="arr">→</span>' : '') + '<span class="step">' + e(p.name) + (p.sla ? ' · ' + e(p.sla) : '') + '</span>').join('') : '<span class="muted">No steps yet.</span>';
    $('procList').innerHTML = data.process.length ? data.process.map((p, i) => '<div class="item"><div class="stp"><div class="num">' + (i + 1) + '</div><div><b>' + e(p.name) + '</b><div class="sla"><b>SLA</b><input value="' + e(p.sla) + '" onchange="PRO.ps(\'' + p.id + '\',\'sla\',this.value)"></div></div><button class="danger small" onclick="PRO.pdel(\'' + p.id + '\')">Delete</button></div>' +
      '<div class="row" style="margin-top:8px"><div><label>Status</label><select onchange="PRO.ps(\'' + p.id + '\',\'status\',this.value)">' + ['Planned', 'Running', 'Done'].map(s => '<option' + (p.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div><div><label>% of cases within SLA</label><input type="number" min="0" max="100" value="' + e(p.slaMet) + '" onchange="PRO.ps(\'' + p.id + '\',\'slaMet\',this.value)"></div></div></div>').join('') : '<div class="empty">No process steps. Generate a plan in Role Setup or add a step.</div>';
    const a = slaAvg(); $('slaVal').textContent = a === null ? '—' : Math.round(a) + '%';
  }
  function renderPlan() {
    const r = data.roadmap; if (!$('plan').contains(document.activeElement)) { $('rdYear').value = r.year; $('rdH1').value = r.h1; $('rdH2').value = r.h2; for (let i = 0; i < 4; i++) $('rdQ' + i).value = r.q[i] || ''; }
    const s = data.setup.startDate || today(), cur = sprintIdx(), n = H() / 90;
    $('sprintTable').innerHTML = '<table><tr><th>Sprint</th><th>Dates</th></tr>' + [0, 1, 2, 3].map(i => '<tr class="' + (i === cur ? 'now' : '') + '" style="' + (i >= n ? 'opacity:.45' : '') + '"><td><b>Q' + (i + 1) + '</b><br><span class="hint">' + (i < 2 ? 'H1' : 'H2') + '</span></td><td>' + dateAdd(s, i * 90) + '<br>→ ' + dateAdd(s, i * 90 + 89) + '</td></tr>').join('') + '</table><p class="hint">Highlighted = current sprint. Faded sprints are outside your chosen horizon.</p>';
  }
  function renderPerf() {
    const p = perf(), x = expected(), st = stat(p, x), f = forecast(), sl = slaAvg(), tr = data.tasks.length ? Math.round(data.tasks.filter(t => t.done).length / data.tasks.length * 100) : 0, mr = data.milestones.length ? Math.round(data.milestones.filter(m => m.done).length / data.milestones.length * 100) : 0;
    const c = (v, l, extra) => '<div class="card"><div class="metric">' + v + '</div><div class="metric-label">' + l + '</div>' + (extra || '') + '</div>';
    $('perfTop').innerHTML = c(Math.round(p) + '%', 'Performance index', '<span class="chip ' + st[1] + '">' + st[0] + '</span>') + c(Math.round(x) + '%', 'Expected pace (day ' + dayNo() + '/' + H() + ')') + c(f === null ? '—' : Math.round(f) + '%', 'Forecast at current pace') + c(sl === null ? '—' : Math.round(sl) + '%', 'SLA compliance') + c(tr + '%', 'Actions completed') + c(mr + '%', 'Milestones closed') + c(Object.keys(groups()).length, 'KRAs tracked') + c(data.kpis.length, 'KPIs tracked');
    $('perfKra').innerHTML = data.kpis.length ? Object.entries(groups()).map(([n, ks]) => { const sc = kscore(ks), s2 = stat(sc, x); return '<div class="bar"><b>' + e(n) + '</b><div class="progress"><i style="width:' + sc + '%;background:' + colour(s2[1]) + '"></i></div><em>' + Math.round(sc) + '%</em></div>'; }).join('') : '<div class="empty">No KRAs yet.</div>';
    const risk = data.kpis.filter(k => kpiAttain(k) < x - 10).sort((a, b) => kpiAttain(a) - kpiAttain(b)).slice(0, 6);
    $('perfRisk').innerHTML = risk.length ? risk.map(k => '<div class="item"><b>' + e(k.name) + '</b><div class="hint">' + e(k.kra) + ' · ' + Math.round(kpiAttain(k)) + '% vs pace ' + Math.round(x) + '%</div></div>').join('') : '<div class="empty">No KPI is more than 10 points behind pace.</div>';
  }
  function header() {
    const h = H(), d = dayNo(), sp = Math.ceil(d / 90), ph = (d - 1) % 90 + 1;
    $('daysLeft').textContent = Math.max(0, h - d + 1); $('dayNumber').textContent = 'Day ' + d + (h > 90 ? ' / ' + h : '');
    $('phase').textContent = (h > 90 ? 'Sprint ' + sp + ' · ' : '') + (ph <= 30 ? 'Foundation' : ph <= 60 ? 'Build' : 'Deliver'); $('timeBar').style.width = d / h * 100 + '%';
    const q = document.querySelector('header p'); if (q && data.setup.des) q.textContent = data.setup.des + ' · ' + L.depts[data.setup.dept].name + (data.setup.sector ? ' · ' + data.setup.sector : '');
  }

  const base = window.renderAll;
  window.renderAll = function () { ensure(); base(); try { header(); renderKRA(); renderRole(); renderProcess(); renderPlan(); renderPerf(); aiBoxes(); } catch (err) { console.error('GoalOS render', err); } };

  window.PRO = {
    apply, ask,
    kf(id, f, v) { const k = data.kpis.find(z => z.id === id); if (!k) return; k[f] = f === 'sla' ? v : (+v || 0); if (f === 'current') k.updated = today(); save('KPI edited'); },
    norm() { const W = kw(data.kpis); if (!W) return; data.kpis.forEach(k => k.weight = Math.round(k.weight * 10000 / W) / 100); const d = Math.round((100 - kw(data.kpis)) * 100) / 100; data.kpis[data.kpis.length - 1].weight = Math.round((data.kpis[data.kpis.length - 1].weight + d) * 100) / 100; save('weights normalized'); },
    ps(id, f, v) { const p = data.process.find(z => z.id === id); if (p) { p[f] = f === 'slaMet' ? (v === '' ? '' : Math.max(0, Math.min(100, +v))) : v; save('process updated'); } },
    pdel(id) { if (confirm('Delete this step?')) { data.process = data.process.filter(z => z.id !== id); save('step deleted'); } },
    padd() { const n = val('psName').trim(); if (!n) return alert('Enter a step name.'); data.process.push({ id: uid(), name: n, sla: val('psSla'), status: 'Planned', slaMet: '' }); $('psName').value = ''; $('psSla').value = ''; save('step added'); },
    saveRoad() { data.roadmap = { year: val('rdYear'), h1: val('rdH1'), h2: val('rdH2'), q: [0, 1, 2, 3].map(i => val('rdQ' + i)) }; save('roadmap saved'); alert('Roadmap saved.'); },
    exportKPI() { const rows = [['KRA', 'KPI', 'Unit', 'Baseline', 'Current', 'Target', 'Weight %', 'Attainment %', 'Cadence', 'SLA']].concat(data.kpis.map(k => [k.kra, k.name, k.unit, k.baseline, k.current, k.target, k.weight, Math.round(kpiAttain(k)), k.cadence, k.sla])); download(new Blob([rows.map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' }), '90-day-kpi-report.csv'); }
  };
  window.ask = ask;
  const ex = document.querySelector('.toolbar'); if (ex) ex.insertAdjacentHTML('beforeend', '<button class="secondary" onclick="PRO.exportKPI()">Export KPI report</button>');
  renderAll();
})();
