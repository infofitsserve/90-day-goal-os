/* 90-Day Goal OS cloud sync (optional). Offline-first: localStorage stays the source of truth
   while offline; when signed in, changes are pushed to Supabase and pulled on sign-in. */
(function () {
  const cfg = window.GOAL_OS_CONFIG || {};
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.supabase) return; // stay offline-only
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
  let user = null, timer = null, busy = false;
  const $$ = id => document.getElementById(id);
  const stamp = () => (data.updatedAt = new Date().toISOString());
  const hasContent = d => !!(d.setup?.goal || d.kpis?.length || d.tasks?.length || d.milestones?.length || d.habits?.length || d.reviews?.length || d.journal?.length);

  // UI
  const bar = document.createElement('div');
  bar.className = 'notice';
  bar.id = 'syncBar';
  bar.innerHTML = '<span id="syncStatus">Cloud sync: signed out</span> ' +
    '<input id="syncEmail" type="email" placeholder="you@example.com" style="max-width:220px;display:inline-block"> ' +
    '<button id="syncSignIn" class="small">Email me a sign-in link</button> ' +
    '<button id="syncGoogle" class="secondary small">Sign in with Google</button>' +
    '<button id="syncSignOut" class="secondary small" style="display:none">Sign out</button>';
  const anchor = document.querySelector('.notice');
  anchor.parentNode.insertBefore(bar, anchor.nextSibling);
  const status = t => { $$('syncStatus').textContent = 'Cloud sync: ' + t; };

  async function push() {
    if (!user || busy) return; busy = true;
    try {
      stamp();
      localStorage.setItem(KEY, JSON.stringify(data));
      const { error } = await sb.from('planner_state').upsert({ user_id: user.id, data, version: data.version || 2 });
      status(error ? 'save failed (will retry)' : 'synced ' + new Date().toLocaleTimeString());
    } catch (e) { status('offline (saved locally)'); }
    busy = false;
  }
  const schedulePush = () => { if (!user) return; clearTimeout(timer); timer = setTimeout(push, 1500); };

  async function pull() {
    const { data: row, error } = await sb.from('planner_state').select('data').eq('user_id', user.id).maybeSingle();
    if (error) return status('pull failed');
    const remote = row?.data;
    if (remote && (!hasContent(data) || (remote.updatedAt || '') > (data.updatedAt || ''))) {
      data = migrate(remote); localStorage.setItem(KEY, JSON.stringify(data)); renderAll(); status('loaded from cloud');
    } else { await push(); }
  }

  async function logEvent(type, detail) {
    if (!user) return;
    try { await sb.from('planner_events').insert({ user_id: user.id, type, detail, online: navigator.onLine }); } catch (e) {}
  }

  async function showAdmin() {
    const { data: s, error } = await sb.rpc('admin_usage_summary');
    if (error || !s) return;
    const el = document.createElement('div'); el.className = 'card span-12';
    el.innerHTML = '<h2>Cloud usage (admin)</h2><div class="row3">' +
      [['Users', s.total_users], ['Active 24h', s.active_24h], ['Active 7d', s.active_7d], ['Sessions 7d', s.sessions_7d]]
        .map(([k, v]) => '<div><div class="metric">' + v + '</div><div class="metric-label">' + k + '</div></div>').join('') + '</div>';
    document.querySelector('#admin .grid').appendChild(el);
  }

  // Wrap the app's save() so every change is pushed (debounced)
  const origSave = window.save;
  window.save = function (reason) { origSave(reason); schedulePush(); };
  window.addEventListener('online', schedulePush);

  $$('syncSignIn').onclick = async () => {
    const email = $$('syncEmail').value.trim(); if (!email) return alert('Enter your email.');
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.href.split('#')[0] } });
    status(error ? 'sign-in failed: ' + error.message : 'check your email for the sign-in link');
  };
  $$('syncGoogle').onclick = async () => {
    const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0] } });
    if (error) status('Google sign-in failed: ' + error.message);
  };
  $$('syncSignOut').onclick = async () => { await sb.auth.signOut(); };

  sb.auth.onAuthStateChange(async (_evt, session) => {
    user = session?.user || null;
    $$('syncSignOut').style.display = user ? '' : 'none';
    $$('syncSignIn').style.display = user ? 'none' : '';
    $$('syncGoogle').style.display = user ? 'none' : '';
    $$('syncEmail').style.display = user ? 'none' : 'inline-block';
    if (user) { status('signed in as ' + user.email); await pull(); logEvent('session', 'app opened'); showAdmin(); }
    else status('signed out');
  });
})();
