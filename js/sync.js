/* Sync between devices through a secret gist on the grown-up's GitHub account. Each device keeps its own progress and,
   after changes, when the app opens and when it comes back on screen, merges it with the gist (LB.absorb in core.js).
   The token stays in this browser and is only ever sent to api.github.com. Settings are not synced. */
(function (LB) {
  const { esc } = LB, KEY = 'little-bao-sync', FILE = 'little-bao.json', API = 'https://api.github.com/';
  const TOKEN = /^[A-Za-z0-9_]{20,255}$/, GIST = /^[0-9a-f]{20,40}$/;
  let cfg = {};
  try { cfg = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cfg = {}; }
  if (!TOKEN.test(cfg.token) || !GIST.test(cfg.gist)) cfg = {};
  const store = () => { try { if (cfg.gist) localStorage.setItem(KEY, JSON.stringify(cfg)); else localStorage.removeItem(KEY); } catch (e) { /* private window: sync until the page closes */ } };

  /* `stuck` means a grown-up has to fix something (the token or the gist), so sync stops trying by itself. */
  const status = { busy: false, at: Number(cfg.at) || 0, error: '', stuck: false };
  let running = null, again = false, timer = null, tried = 0, last = '';

  class Trouble extends Error { constructor(msg, code, stuck) { super(msg); this.code = code; this.stuck = stuck; } }
  const call = async (method, path, body) => {
    const ctl = new AbortController(), id = setTimeout(() => ctl.abort(), 20000); let r;
    try {
      r = await fetch(API + path, {
        method, cache: 'no-store', signal: ctl.signal, body: body ? JSON.stringify(body) : undefined,
        headers: Object.assign({ Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + cfg.token }, body ? { 'Content-Type': 'application/json' } : {})
      });
    } catch (e) { throw new Trouble('Could not reach GitHub. Sync will try again when the internet is back.', 0, false); } finally { clearTimeout(id); }
    if (r.ok) return r.json();
    if (r.status === 401) throw new Trouble('GitHub did not accept the token. It may have expired or been deleted. Turn sync off, then on again with a new token.', 401, true);
    if ((r.status === 403 || r.status === 429) && r.headers.get('x-ratelimit-remaining') === '0') throw new Trouble('GitHub asked Little Bao to slow down. Sync will try again later.', 429, false);
    if (r.status === 403 || r.status === 404) throw new Trouble('The sync gist was deleted, or this token cannot use it. Turn sync off, then on again.', r.status, true);
    throw new Trouble(`GitHub had a problem (error ${r.status}). Sync will try again later.`, r.status, false);
  };
  const file = (profiles) => JSON.stringify({ app: 'little-bao', about: 'Progress synced by Little Bao. This file can also be opened as a backup.', saved: new Date().toISOString(), profiles });
  const pull = async () => {
    const g = await call('GET', 'gists/' + cfg.gist), f = g && g.files && g.files[FILE];
    if (!f) return null;
    if (f.truncated) throw new Trouble('The sync gist has grown too big to read.', 0, true);
    let x; try { x = JSON.parse(f.content); } catch (e) { x = null; }
    return x && x.app === 'little-bao' && x.profiles && typeof x.profiles === 'object' ? x : null;
  };
  const show = () => { const el = document.querySelector('[data-syncnote]'); if (el) el.textContent = LB.sync.text(); };

  /* Fetches the gist, merges it into this device, and writes the result back if the gist is behind. */
  const now = () => {
    if (!cfg.gist) return Promise.resolve();
    if (running) { again = true; return running; }
    clearTimeout(timer); timer = null; tried = Date.now(); status.busy = true; show();
    running = (async () => {
      try {
        const remote = await pull(), r = LB.absorb(remote && remote.profiles), text = JSON.stringify(r.profiles);
        if (!remote || text !== JSON.stringify(remote.profiles)) await call('PATCH', 'gists/' + cfg.gist, { files: { [FILE]: { content: file(r.profiles) } } });
        last = text; status.error = ''; status.stuck = false; status.at = cfg.at = Date.now(); store();
        if (r.changed && LB.onSynced) LB.onSynced();
      } catch (e) { status.error = e instanceof Trouble ? e.message : 'Sync did not work this time. It will try again later.'; status.stuck = !!e.stuck; }
      status.busy = false; running = null; show();
      if (again) { again = false; return now(); }
    })();
    return running;
  };
  /* After a save, waits a little (a game saves after every word), then syncs if anything that syncs has changed. */
  LB.saved = () => {
    if (!cfg.gist || status.stuck) return;
    clearTimeout(timer); timer = setTimeout(() => { timer = null; if (JSON.stringify(LB.parts()) !== last) now(); }, LB.sync.wait);
  };
  const ago = (t) => {
    const m = Math.round((Date.now() - t) / 60000);
    return m < 1 ? 'just now' : m < 60 ? `${m} minute${m === 1 ? '' : 's'} ago` : m < 1440 ? `${Math.round(m / 60)} hour${Math.round(m / 60) === 1 ? '' : 's'} ago` : 'on ' + new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };

  LB.sync = {
    wait: 8000,
    on: () => !!cfg.gist,
    now,
    text: () => (status.busy ? 'Syncing…' : status.error || (status.at ? `Last synced ${ago(status.at)}.` : 'Not synced yet.')),
    /* Starts sync with a pasted token: uses the Little Bao gist on that account if there is one, or makes one. */
    connect: async (token) => {
      token = String(token || '').trim();
      if (!TOKEN.test(token)) return 'That does not look like a GitHub token. A token starts with ghp_ or github_pat_.';
      cfg = { token, gist: '' };
      try {
        let list = [];
        for (let page = 1; page <= 10; page++) { const got = await call('GET', `gists?per_page=100&page=${page}`); if (!Array.isArray(got)) break; list = list.concat(got); if (got.length < 100) break; }
        /* The oldest, so that every device picks the same one even if two made a gist at the same moment. */
        const found = list.filter((g) => g && g.files && g.files[FILE] && GIST.test(g.id)).sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))[0];
        const id = found ? found.id : (await call('POST', 'gists', { description: 'Little Bao progress (made by the Little Bao app)', public: false, files: { [FILE]: { content: file(LB.parts()) } } })).id;
        if (!GIST.test(id)) throw new Trouble('GitHub sent back something unexpected. Try again.', 0, false);
        cfg.gist = id;
      } catch (e) {
        cfg = {};
        return e.code === 401 ? 'GitHub did not accept that token. Check that you copied all of it.' : e.code === 403 || e.code === 404 ? 'That token cannot make gists. Make a new one with the gist box ticked.' : e instanceof Trouble ? e.message : 'Sync could not be turned on. Try again.';
      }
      store(); status.error = ''; status.stuck = false; await now(); return '';
    },
    off: () => { cfg = {}; store(); clearTimeout(timer); timer = null; last = ''; Object.assign(status, { at: 0, error: '', stuck: false }); },
    /* A note on the home page when sync needs a grown-up. Being offline is not a problem: it catches up later. */
    warn: () => (cfg.gist && status.stuck ? '<a class="sync-warn" href="#/grownups">⚠️ Sync stopped</a>' : ''),
    start: () => {
      now();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { if (timer) now(); } /* send what is waiting before the page sleeps */
        else if (!status.stuck && Date.now() - tried > 30000) now(); /* see what the other devices did */
      });
      window.addEventListener('online', () => { if (!status.stuck) now(); });
    }
  };

  /* Heron Trail and Otter Cove, on the same site, keep their gist token here. Little Bao only reads it. */
  const shared = () => { try { const t = localStorage.getItem('kids-gist-key'); return TOKEN.test(t) ? t : ''; } catch (e) { return ''; } };

  /* The section on the grown-ups page. */
  LB.syncPanel = () => (cfg.gist
    ? `<h2>Sync between devices</h2><p>Sync is on for this device. <span data-syncnote role="status">${esc(LB.sync.text())}</span></p>
      <div class="row"><button type="button" class="small" data-syncnow>Sync now</button><button type="button" class="small" data-syncoff>Turn off sync here</button></div>
      <p class="note">Progress and weekly words are kept in a secret gist on your GitHub account, <a href="https://gist.github.com/${cfg.gist}" target="_blank" rel="noopener">Little Bao progress</a>. Secret gists are not listed anywhere, but anyone with the link can read one. Settings stay on each device.</p>`
    : `<h2>Sync between devices</h2><p>Sync keeps every child’s progress and the weekly words the same on all your devices. It is free: it saves them in a secret gist (a small file) on your GitHub account. Settings stay on each device.</p>
      <ol class="steps"><li><a href="https://github.com/settings/tokens/new?scopes=gist&amp;description=Little%20Bao%20sync" target="_blank" rel="noopener">Make a GitHub token</a>. The link ticks <b>gist</b> for you, which is the only permission it needs. Choose when it expires, then press <b>Generate token</b> and copy it.</li>
      <li>Paste it here and turn on sync. Do the same on each device, with the same token or another one.</li></ol>
      ${shared() ? '<p><button type="button" class="go" data-shared>Use the token from Heron Trail or Otter Cove</button></p><p>Or paste a token:</p>' : ''}
      <div class="row token"><input type="password" data-token autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ghp_…" aria-label="GitHub token"><button type="button" class="go" data-syncon>Turn on sync</button></div>
      <p class="note" data-syncnote role="status"></p><p class="note">The token is saved in this browser only. It can read and change your gists, but nothing else on your GitHub account.</p>`);
  LB.syncBind = (root, redraw) => {
    const $ = (q) => root.querySelector(q);
    const turnOn = (token) => async (e) => {
      const b = e.currentTarget, note = $('[data-syncnote]'); b.disabled = true; note.textContent = 'Connecting to GitHub…';
      const problem = await LB.sync.connect(token());
      if (!root.contains(b)) return;
      if (problem) { b.disabled = false; note.textContent = problem; } else redraw();
    };
    if ($('[data-syncon]')) $('[data-syncon]').onclick = turnOn(() => $('[data-token]').value);
    if ($('[data-shared]')) $('[data-shared]').onclick = turnOn(shared);
    if ($('[data-syncnow]')) $('[data-syncnow]').onclick = () => now();
    if ($('[data-syncoff]')) $('[data-syncoff]').onclick = () => { if (confirm('Turn off sync on this device? Progress stays here, and the gist stays on GitHub.')) { LB.sync.off(); redraw(); } };
  };
})(window.LB);
