/* Shared helpers and saved progress. Everything hangs off window.LB; there is no build step. */
window.LB = { shelves: [], strokes: {} };
(function (LB) {
  LB.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  LB.pick = (l) => l[LB.rnd(0, l.length - 1)];
  LB.shuffle = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = LB.rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  LB.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  LB.topics = () => LB.shelves.flatMap((s) => s.topics);
  let s, who = null;
  /* A week of homework words acts like a topic whose id is 'wk-' and the week's id. */
  LB.weekTopic = (id, weeks) => { const m = /^wk-(.+)$/.exec(id || ''), wk = m && (weeks || (s && s.weeks) || []).find((x) => x.id === m[1]); return wk ? { id, zh: '每週默書', en: wk.name, icon: '📝', words: wk.words, week: wk } : undefined; };
  LB.byId = (id) => LB.topics().find((t) => t.id === id) || LB.weekTopic(id);
  LB.backTo = (t) => (t.week ? '#/exam/' + t.week.id : '#/topic/' + t.id);
  LB.isHan = (c) => /[㐀-鿿豈-﫿\u{20000}-\u{2ffff}]/u.test(c);
  LB.hanOf = (text) => [...text].filter(LB.isHan);

  /* The four things to do with a topic: [id, picture, English, Cantonese]. Weeks of homework also have a test. */
  LB.ACTS = [['look', '👀', 'Look', '認字'], ['listen', '👂', 'Listen', '聽吓'], ['say', '🎤', 'Say', '講吓'], ['write', '✏️', 'Write', '寫吓']];
  LB.TEST = ['test', '📝', 'Practice test', '默書'];
  LB.acts = (t) => (t.week ? [...LB.ACTS, LB.TEST] : LB.ACTS);
  /* Words that can be written: every character has stroke data. In a topic, the 5 shortest; in a week, all of them in order. */
  const writeable = (w) => { const h = LB.hanOf(w.c); return h.length > 0 && h.every((c) => LB.strokes[c]); };
  LB.writeList = (t) => (t.week ? t.words.filter(writeable) : t.words.filter(writeable).map((w, i) => [w, i]).sort((a, b) => [...a[0].c].length - [...b[0].c].length || a[1] - b[1]).slice(0, 5).map((x) => x[0]));
  LB.total = (t, act) => {
    const n = t.words.length, wk = !!t.week;
    return { look: n, listen: wk ? (n >= 2 ? Math.min(n, 20) : 0) : 6, say: wk ? Math.min(n, 20) : Math.min(6, n), write: LB.writeList(t).length, test: wk ? LB.writeList(t).length : 0 }[act];
  };

  /* Words a grown-up types in: characters (and Chinese punctuation) only, so they are safe to show as they are. */
  const PUNCT = '，。、！？：；「」『』《》（）…〇';
  LB.cleanWord = (x) => {
    if (!x || typeof x !== 'object') return null;
    const c = [...String(x.c || '')].filter((ch) => LB.isHan(ch) || PUNCT.includes(ch)).slice(0, 20).join('');
    if (!LB.hanOf(c).length) return null;
    return {
      c, j: String(x.j || '').toLowerCase().replace(/[^a-z1-6]+/g, ' ').trim().slice(0, 120),
      e: String(x.e || '').replace(/[<>\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60), p: String(x.p || '').replace(/[<>&"'`\\\s]/g, '').slice(0, 16)
    };
  };
  const cleanWeeks = (list) => (Array.isArray(list) ? list : []).filter((w) => w && typeof w === 'object' && /^w[0-9a-z]{1,16}$/.test(w.id)).filter((w, i, a) => a.findIndex((v) => v.id === w.id) === i).slice(0, 60).map((w) => {
    const words = []; (Array.isArray(w.words) ? w.words : []).forEach((x) => { const y = LB.cleanWord(x); if (y && words.length < 40 && !words.some((z) => z.c === y.c)) words.push(y); });
    return { id: w.id, name: String(w.name || '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'This week', made: /^\d{4}-\d\d-\d\d$/.test(w.made) ? w.made : LB.today(), edited: when(w.edited), words };
  });
  /* A time in milliseconds, or 0. */
  const when = (x) => { const n = Math.floor(Number(x)); return Number.isFinite(n) && n > 0 ? n : 0; };

  /* Each child has a profile with its own progress. Only profiles with `exam` have the Weekly True Light Exam. */
  LB.PROFILES = [{ id: 'A', exam: false, colour: '#2E6DB4' }, { id: 'H', exam: true, colour: '#D9463B' }];
  const KEY = 'little-bao-v1', WHO = 'little-bao-who', keyOf = (id) => KEY + ':' + id;
  /* `gone` holds when each deleted week was deleted, and `reset` when the progress was last erased, so that syncing
     with other devices does not bring them back. */
  const fresh = () => ({ voice: true, sound: true, slow: false, jyutping: true, english: true, listenMode: 'pic', done: {}, lessons: {}, days: [], weeks: [], gone: {}, reset: 0 });
  const clean = (x, id) => {
    const s = Object.assign(fresh(), x && typeof x === 'object' ? x : {}), p = LB.PROFILES.find((q) => q.id === id);
    ['voice', 'sound', 'slow', 'jyutping', 'english'].forEach((k) => { s[k] = !!s[k]; });
    if (!['pic', 'char'].includes(s.listenMode)) s.listenMode = 'pic';
    s.weeks = p && p.exam ? cleanWeeks(s.weeks) : [];
    const done = {};
    Object.keys(s.done && typeof s.done === 'object' ? s.done : {}).forEach((k) => {
      const t = LB.topics().find((x) => x.id === k) || LB.weekTopic(k, s.weeks), v = s.done[k]; if (!t || !v || typeof v !== 'object') return;
      done[k] = {}; LB.acts(t).forEach(([a]) => { const n = Math.floor(Number(v[a])) || 0; if (n > 0) done[k][a] = Math.min(n, t.week ? t.words.length : LB.total(t, a)); });
    });
    const lessons = {}; Object.keys(s.lessons && typeof s.lessons === 'object' ? s.lessons : {}).forEach((k) => { const n = Math.floor(Number(s.lessons[k])) || 0; if (LB.lesson && LB.lesson(k) && n > 0) lessons[k] = Math.min(n, LB.ROUNDS); });
    s.done = done; s.lessons = lessons; s.days = (Array.isArray(s.days) ? s.days : []).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d)).slice(-400);
    const g = s.gone && typeof s.gone === 'object' ? s.gone : {}, gone = {};
    if (p && p.exam) Object.keys(g).filter((k) => /^w[0-9a-z]{1,16}$/.test(k) && when(g[k])).sort((a, b) => when(g[b]) - when(g[a])).slice(0, 100).forEach((k) => { gone[k] = when(g[k]); });
    s.gone = gone; s.reset = when(s.reset);
    return s;
  };
  /* The part of a profile that syncs between devices. Settings stay on each device. */
  const SYNCED = ['done', 'lessons', 'days', 'weeks', 'gone', 'reset'];
  const part = (x) => Object.fromEntries(SYNCED.map((k) => [k, x[k]]));
  const newestFirst = (a, b) => (b.made > a.made) - (b.made < a.made) || b.id.length - a.id.length || (b.id > a.id) - (b.id < a.id);
  const sameWeek = (a, b) => a.name === b.name && a.made === b.made && a.edited === b.edited && JSON.stringify(a.words) === JSON.stringify(b.words);
  /* Merges two copies of one profile: best scores, every day played, the newest edit of each week, and deleted weeks
     stay deleted. If one copy was erased more recently, it wins outright. */
  const merge = (a, b) => {
    if (a.reset !== b.reset) return part(a.reset > b.reset ? a : b);
    const most = (x, y) => { const o = {}; [x, y].forEach((m) => Object.keys(m).forEach((k) => { o[k] = Math.max(o[k] || 0, m[k]); })); return o; };
    const gone = most(a.gone, b.gone), weeks = [], done = {};
    new Set([...a.weeks, ...b.weeks].map((w) => w.id)).forEach((id) => {
      const x = a.weeks.find((w) => w.id === id), y = b.weeks.find((w) => w.id === id);
      const w = !x ? y : !y ? x : x.edited !== y.edited ? (y.edited > x.edited ? y : x) : JSON.stringify(y) > JSON.stringify(x) ? y : x;
      if (!(gone[id] >= w.edited)) weeks.push(w);
    });
    [a.done, b.done].forEach((d) => Object.keys(d).forEach((k) => { done[k] = most(done[k] || {}, d[k]); }));
    return { done, lessons: most(a.lessons, b.lessons), days: [...new Set([...a.days, ...b.days])].sort(), weeks: weeks.sort(newestFirst), gone, reset: a.reset };
  };
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private window: play without saving */ } };
  const read = (id) => { try { return clean(JSON.parse(get(keyOf(id))), id); } catch (e) { return clean(null, id); } };
  LB.load = () => {
    const old = get(KEY); if (old != null && get(keyOf('A')) == null) put(keyOf('A'), old); /* progress from before there were profiles goes to A */
    who = LB.PROFILES.some((p) => p.id === get(WHO)) ? get(WHO) : null;
    s = read(LB.profile().id);
  };
  LB.who = () => who;
  LB.profile = () => LB.PROFILES.find((p) => p.id === who) || LB.PROFILES[0];
  LB.use = (id) => { who = id; put(WHO, id); s = read(id); };
  LB.state = () => s;
  /* `LB.saved` (set by sync.js) hears about every save. */
  LB.save = () => { put(keyOf(LB.profile().id), JSON.stringify(s)); if (LB.saved) LB.saved(); };
  LB.replace = (x) => { const r = s ? s.reset : 0; s = clean(x, LB.profile().id); s.reset = Math.max(s.reset, r); LB.save(); };
  /* Erases the progress and weekly words of the child learning now (and, with sync on, on every device). Settings stay. */
  LB.erase = () => { s = clean(Object.assign({}, s, { done: {}, lessons: {}, days: [], weeks: [], gone: {}, reset: Date.now() }), LB.profile().id); LB.save(); };
  LB.everyone = () => Object.fromEntries(LB.PROFILES.map((p) => [p.id, p.id === LB.profile().id ? s : read(p.id)]));
  LB.parts = () => Object.fromEntries(LB.PROFILES.map((p) => [p.id, part(clean(p.id === LB.profile().id ? s : read(p.id), p.id))]));
  /* Merges progress from the sync gist, or from a backup file (`opened`), into this device. A backup is added even if
     this device was erased after it was made. Returns what every profile holds now, and whether anything here changed. */
  LB.absorb = (other, opened) => {
    const out = {}; let changed = false;
    LB.PROFILES.forEach((p) => {
      const here = p.id === LB.profile().id, a = clean(here ? s : read(p.id), p.id), b = clean(other && other[p.id], p.id);
      if (opened) b.reset = a.reset;
      const m = clean(Object.assign({}, a, merge(a, b)), p.id);
      out[p.id] = part(m);
      if (JSON.stringify(out[p.id]) === JSON.stringify(part(a))) return;
      changed = true;
      if (!here) { put(keyOf(p.id), JSON.stringify(m)); return; }
      /* Keep the same week objects where nothing changed, so a week being edited on this screen stays the one saved. */
      m.weeks = m.weeks.map((w) => s.weeks.find((o) => o.id === w.id && sameWeek(o, w)) || w);
      SYNCED.forEach((k) => { s[k] = m[k]; }); put(keyOf(p.id), JSON.stringify(s));
    });
    if (changed && opened && LB.saved) LB.saved();
    return { profiles: out, changed };
  };
  LB.today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
  /* Keeps the best result for each activity. */
  LB.mark = (id, act, n) => {
    const t = LB.byId(id); if (!t) return; /* a week deleted on another device while playing */
    const d = s.done[id] = s.done[id] || {}; d[act] = Math.max(d[act] || 0, Math.min(n, LB.total(t, act)));
    if (!s.days.includes(LB.today())) s.days.push(LB.today()); LB.save();
  };
  LB.markLesson = (id, n) => { s.lessons[id] = Math.max(s.lessons[id] || 0, Math.min(n, LB.ROUNDS)); if (!s.days.includes(LB.today())) s.days.push(LB.today()); LB.save(); };
  LB.lessonBest = (id) => s.lessons[id] || 0;
  /* Saves a change to a week's name or words, noting when, so the newest edit wins when syncing. */
  LB.edited = (wk) => { wk.edited = Date.now(); LB.save(); };
  LB.dropWeek = (wk) => { const i = s.weeks.findIndex((x) => x.id === wk.id); if (i >= 0) s.weeks.splice(i, 1); delete s.done['wk-' + wk.id]; s.gone[wk.id] = Date.now(); LB.save(); };
  LB.got = (id, act) => (s.done[id] && s.done[id][act]) || 0;
  LB.progress = (t) => { let got = 0, all = 0; LB.acts(t).forEach(([a]) => { const n = LB.total(t, a); all += n; got += Math.min(LB.got(t.id, a), n); }); return all ? got / all : 0; };

  /* Timers that stop when the screen changes. */
  let timers = [];
  LB.after = (ms, fn) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  LB.stopAll = () => { timers.forEach(clearTimeout); timers = []; if (window.speechSynthesis) speechSynthesis.cancel(); LB.mic.stop(); if (LB.playing) { LB.playing.pause(); LB.playing = null; } };

  /* The Cantonese voice built into the device. */
  LB.voice = () => { if (!window.speechSynthesis) return null; const v = speechSynthesis.getVoices(), hk = (x) => /^(yue|zh[-_]hk)/i.test(x.lang); return v.find((x) => hk(x) && x.localService) || v.find(hk) || null; };
  let speechId = 0;
  /* Says Cantonese text. `done` runs when it finishes, or after a pause if there is no voice. */
  LB.speak = (text, opt) => {
    const o = opt || {}, my = ++speechId, finish = () => { if (my === speechId && o.done) o.done(); };
    if (!s.voice || !window.speechSynthesis || !LB.voice()) { if (o.done) LB.after(1200, finish); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-HK'; u.voice = LB.voice(); u.rate = (o.slow != null ? o.slow : s.slow) ? .55 : .85;
    u.onend = u.onerror = finish; speechSynthesis.speak(u);
  };
  LB.PRAISE = [['好叻呀！', 'Well done!'], ['做得好！', 'Good job!'], ['好嘢！', 'Yay!'], ['正呀！', 'Great!']];
  LB.cheer = () => { const p = LB.pick(LB.PRAISE); LB.speak(p[0]); return p; };

  /* Recording for Say. Browsers only allow the microphone on https pages or on this computer. */
  let rec = null;
  LB.mic = {
    can: () => !!(window.isSecureContext && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder),
    record: async (ms) => {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), chunks = [];
      const r = rec = new MediaRecorder(stream);
      return new Promise((resolve) => {
        r.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        r.onstop = () => { stream.getTracks().forEach((x) => x.stop()); if (rec === r) rec = null; resolve(new Blob(chunks, { type: r.mimeType || 'audio/webm' })); };
        r.start(); setTimeout(() => { if (r.state === 'recording') r.stop(); }, ms);
      });
    },
    stop: () => { if (rec && rec.state === 'recording') rec.stop(); },
    busy: () => !!(rec && rec.state === 'recording'),
    play: (blob) => new Promise((resolve) => {
      const url = URL.createObjectURL(blob), a = LB.playing = new Audio(url), end = () => { URL.revokeObjectURL(url); resolve(); };
      a.onended = a.onerror = end; a.play().catch(end);
    })
  };

  /* Little tones made by the browser. */
  const TUNES = { good: [[660, 0], [880, .09]], oops: [[300, 0]], pop: [[740, 0]], win: [[523, 0], [659, .11], [784, .22], [1047, .33]] };
  let audio;
  LB.sound = (n) => {
    if (!s.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume();
      TUNES[n].forEach(([hz, at]) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at; o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(.1, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .24); });
    } catch (e) { /* no sound here */ }
  };
  LB.confetti = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = document.createElement('div'); b.className = 'confetti'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = Array.from({ length: 24 }, () => `<i style="left:${LB.rnd(0, 100)}%;animation-delay:${LB.rnd(0, 60) / 100}s">${LB.pick(['🥟', '⭐', '🏮', '🧧', '🌟'])}</i>`).join('');
    document.body.appendChild(b); setTimeout(() => b.remove(), 3400);
  };

  /* Jyutping with the tone numbers coloured. */
  LB.jp = (j) => j.split(' ').map((x) => (/^[a-z]+[1-6]$/.test(x) ? `${x.slice(0, -1)}<b class="t${x.slice(-1)}">${x.slice(-1)}</b>` : LB.esc(x))).join(' ');
  /* A word's picture: an emoji, digits shown as text, or 'bao' for Little Bao himself. */
  LB.pic = (p) => (p === 'bao' ? LB.bao('as-pic') : /^[\d:]+$/.test(p) ? `<b class="digits">${p}</b>` : LB.esc(p || ''));
  /* A word card. `at` underlines one character (used while writing). Homework words may have no picture, jyutping or English. */
  LB.card = (w, at) => `<div class="word">${w.p ? `<span class="pic" aria-hidden="true">${LB.pic(w.p)}</span>` : ''}<span class="han" lang="zh-HK">${[...w.c].map((c, i) => `<span class="${i === at ? 'now' : ''}">${c}</span>`).join('')}</span>${s.jyutping && w.j ? `<span class="jp">${LB.jp(w.j)}</span>` : ''}${s.english && w.e ? `<span class="en">${LB.esc(w.e)}</span>` : ''}</div>`;

  /* Little Bao, a steamed bun. */
  LB.bao = (cls) => `<svg class="bao ${cls || ''}" viewBox="0 0 120 112" aria-hidden="true"><ellipse cx="60" cy="104" rx="42" ry="6" fill="#3B2A20" opacity=".1"/><path d="M12 84C8 52 30 22 60 18c30 4 52 34 48 66-1 12-18 16-48 16S13 96 12 84z" fill="#FFFBF3" stroke="#E2CCAA" stroke-width="3"/><path d="M60 18l-12 15M60 18l12 15M60 18L37 27M60 18l23 9M60 18v14" stroke="#E2CCAA" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="60" cy="42" r="3.5" fill="#D9463B"/><circle cx="43" cy="64" r="6.5" fill="#3B2A20"/><circle cx="77" cy="64" r="6.5" fill="#3B2A20"/><circle cx="45.5" cy="61.5" r="2.2" fill="#fff"/><circle cx="79.5" cy="61.5" r="2.2" fill="#fff"/><ellipse cx="31" cy="77" rx="7.5" ry="4.5" fill="#F6A49C" opacity=".85"/><ellipse cx="89" cy="77" rx="7.5" ry="4.5" fill="#F6A49C" opacity=".85"/><path d="M52 76q8 8 16 0" stroke="#3B2A20" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
})(window.LB);
