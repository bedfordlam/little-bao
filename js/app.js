/* Screens. The part of the address after # picks which one. */
(function (LB) {
  const { esc } = LB, root = document.getElementById('app'), st = () => LB.state();
  LB.load();

  const noVoice = () => (LB.voice() || !st().voice ? '' : `<p class="notice">This device has no Cantonese voice yet, so words will not be read aloud. <a href="#/grownups">How to add one</a></p>`);
  /* Goes to an address, or redraws if already there. */
  const goTo = (h) => { if (location.hash === h || (h === '#/' && !location.hash)) route(); else location.hash = h; };

  /* Who is learning: each child has their own progress. */
  const who = () => {
    const all = LB.everyone();
    root.innerHTML = `<section class="who">${LB.bao()}<h1><span lang="zh-HK">邊個學？</span> <small>Who is learning today?</small></h1>
      <div class="kids">${LB.PROFILES.map((p) => { const n = all[p.id].days.length; return `<button type="button" class="kid" data-who="${p.id}" style="--kid:${p.colour}" aria-pressed="${LB.who() === p.id}"><span class="face">${p.id}</span><small>${n} ${n === 1 ? 'day' : 'days'} played</small></button>`; }).join('')}</div></section>`;
    root.querySelectorAll('[data-who]').forEach((b) => { b.onclick = () => { LB.use(b.dataset.who); LB.sound('pop'); goTo('#/'); }; });
  };

  const home = () => {
    const p = LB.profile();
    root.innerHTML = `<header class="top"><button type="button" class="hello" aria-label="Say hello to Little Bao">${LB.bao()}</button><div><h1 lang="zh-HK">包仔學廣東話</h1><p>Little Bao · Cantonese for kids</p></div>
      <div class="top-side"><a class="kid-badge" href="#/who" style="--kid:${p.colour}" aria-label="Learning now: ${p.id}. Change who is learning">${p.id}</a><a class="small-link" href="#/grownups">For grown-ups</a>${LB.sync.warn()}</div></header>${noVoice()}
      ${LB.examShelf()}
      ${LB.shelves.map((s) => `<section class="shelf"><h2><span aria-hidden="true">${s.icon}</span> <span lang="zh-HK">${s.zh}</span> <small>${esc(s.en)}</small></h2>
        <div class="row-scroll">${s.topics.map((t) => { const n = Math.round(LB.progress(t) * 100); return `<a class="topic-card" href="#/topic/${t.id}"><span class="pic" aria-hidden="true">${t.icon}</span><b lang="zh-HK">${t.zh}</b><small>${esc(t.en)}</small><span class="meter" role="img" aria-label="${n}% done"><i style="width:${n}%"></i></span></a>`; }).join('')}</div></section>`).join('')}
      <section class="shelf classroom"><h2><span aria-hidden="true">🏫</span> <span lang="zh-HK">課室</span> <small>Classroom</small></h2>
        <div class="row-scroll">${LB.LESSONS.map((l) => { const n = Math.round(LB.lessonBest(l.id) / LB.ROUNDS * 100); return `<a class="topic-card lesson" href="#/class/${l.id}"><span class="pic" aria-hidden="true">${l.icon}</span><b lang="zh-HK">${l.zh}</b><small>${esc(l.en)}</small><span class="meter" role="img" aria-label="Best ${LB.lessonBest(l.id)} of ${LB.ROUNDS}"><i style="width:${n}%"></i></span></a>`; }).join('')}</div></section>`;
    root.querySelector('.hello').onclick = (e) => {
      const b = e.currentTarget.querySelector('.bao'); b.classList.remove('hop'); void b.getBoundingClientRect(); b.classList.add('hop');
      LB.speak(LB.pick(['你好！我係包仔。', '一齊學廣東話啦！', '我好鍾意食點心！']));
    };
  };

  const topic = (id) => {
    const t = LB.byId(id); if (!t) return home();
    if (t.week) return goTo(LB.backTo(t));
    root.innerHTML = `<div class="bar-top"><a class="round" href="#/" aria-label="Home">⌂</a><h1><span lang="zh-HK">${t.zh}</span> <small>${esc(t.en)}</small></h1></div>${noVoice()}
      <div class="acts">${LB.ACTS.map(([a, icon, en, zh]) => `<a class="act ${a}" href="#/${a}/${t.id}"><span class="pic" aria-hidden="true">${icon}</span><b>${en}</b><span lang="zh-HK">${zh}</span><small>${LB.got(t.id, a)}/${LB.total(t, a)}</small></a>`).join('')}</div>
      <h2>Words</h2><div class="chips">${t.words.map((w, i) => `<button type="button" data-w="${i}"><span aria-hidden="true">${LB.pic(w.p)}</span><span lang="zh-HK">${w.c}</span></button>`).join('')}</div>`;
    root.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => LB.speak(t.words[b.dataset.w].c); });
  };

  const lesson = (id) => { if (!LB.classroom(root, id)) home(); };
  const activity = (act) => async (id) => {
    const t = LB.byId(id); if (!t || (act === 'test' && !t.week)) return home();
    /* Homework words may need their stroke order downloaded first. */
    if (t.week && (act === 'write' || act === 'test') && LB.missing(t.words).length) {
      const h = location.hash; root.innerHTML = `<p class="center loading">${LB.bao('tiny')} Getting the strokes ready…</p>`;
      await LB.getStrokes(t.words); if (location.hash !== h) return;
    }
    LB[act](root, t);
  };
  const exam = (page) => (id) => { if (!LB.profile().exam) return home(); page(root, id); };

  const grownups = () => {
    const s = st(), v = LB.voice(), rows = LB.topics(), me = LB.profile(), acts = [...LB.ACTS, LB.TEST];
    root.innerHTML = `<div class="bar-top"><a class="round" href="#/" aria-label="Home">⌂</a><h1>For grown-ups</h1></div><section class="grown">
      <div class="toggles kidpick"><span>Child:</span>${LB.PROFILES.map((p) => `<button type="button" data-kid="${p.id}" aria-pressed="${p.id === me.id}">${p.id}</button>`).join('')}</div>
      <p>Each child has their own progress and settings. The child picked here is the one learning now. ${me.id}: ${s.days.length} ${s.days.length === 1 ? 'day' : 'days'} played.</p>
      <h2>Voice</h2><p>${v ? `Cantonese voice: <b>${esc(v.name)}</b>.` : '<b>No Cantonese voice was found on this device.</b>'} <button type="button" class="small" data-test>Test: 你好</button></p>
      <details ${v ? '' : 'open'}><summary>How to add a Cantonese voice</summary><ul>
        <li><b>Android:</b> Settings › Accessibility › Text-to-speech › Speech Recognition &amp; Synthesis from Google › Install voice data › Cantonese (Hong Kong). The menu names differ a little between phones. Then reopen this page.</li>
        <li><b>iPad or iPhone:</b> Settings › Accessibility › Spoken Content › Voices › Chinese (Hong Kong). Download a voice, then reopen this page.</li>
        <li><b>Mac:</b> System Settings › Accessibility › Spoken Content › System voice › Manage Voices › Chinese (Hong Kong).</li></ul></details>
      <h2>Settings for ${me.id}</h2>${[['voice', 'Read words aloud'], ['slow', 'Speak slowly'], ['sound', 'Sound effects'], ['jyutping', 'Show jyutping'], ['english', 'Show English']].map(([k, label]) => `<label><input type="checkbox" data-set="${k}" ${s[k] ? 'checked' : ''}> ${label}</label>`).join('')}
      ${me.exam ? `<h2>Weekly True Light Exam</h2>${s.weeks.length ? `<div class="scroll"><table><thead><tr><th>Week</th><th>Words</th>${acts.map((a) => `<th>${a[2]}</th>`).join('')}</tr></thead><tbody>${s.weeks.map((wk) => { const t = LB.weekTopic('wk-' + wk.id); return `<tr><td><a href="#/exam/${wk.id}">${esc(wk.name)}</a></td><td>${wk.words.length}</td>${acts.map(([a]) => `<td>${LB.got(t.id, a)}/${LB.total(t, a)}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>` : '<p>No weeks yet.</p>'}
        <p>Add each week’s homework words on the <a href="#/exam">Weekly True Light Exam</a> page. The practice test shows the best number of words written without help.</p>` : ''}
      <h2>Progress for ${me.id}</h2><div class="scroll"><table><thead><tr><th>Topic</th>${LB.ACTS.map((a) => `<th>${a[2]}</th>`).join('')}</tr></thead><tbody>${rows.map((t) => `<tr><td><span lang="zh-HK">${t.zh}</span> ${esc(t.en)}</td>${LB.ACTS.map(([a]) => `<td>${LB.got(t.id, a)}/${LB.total(t, a)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <h2>Classroom</h2><div class="scroll"><table><thead><tr><th>Lesson</th><th>Best score</th></tr></thead><tbody>${LB.LESSONS.map((l) => `<tr><td><span lang="zh-HK">${l.zh}</span> ${esc(l.en)}</td><td>${LB.lessonBest(l.id)}/${LB.ROUNDS}</td></tr>`).join('')}</tbody></table></div>
      <p>Look counts cards seen. Listen and the Classroom games show the best score on the first try. Say and Write count words finished.</p>
      <h2>Recording</h2><p>Say records your child for a few seconds and plays it straight back. Nothing is saved or sent. Browsers only allow the microphone on a secure page, so it works from the web address or on this computer, but not from <code>serve.py</code> on a tablet. There, children press “I said it” instead.</p>
      ${LB.syncPanel()}
      <h2>Back up</h2><p>Progress is saved in this browser${LB.sync.on() ? ' and in the sync gist' : ''}. A backup file holds every child’s progress and the weekly words. Opening one adds its progress to this device: the best scores are kept, so nothing here is lost.</p>
      <div class="row"><button type="button" class="small" data-save>Save a backup</button><label class="small">Open a backup<input type="file" accept=".json,application/json" data-open hidden></label><button type="button" class="small" data-reset>Erase ${me.id}’s progress</button></div><p data-note role="status"></p>
      <h2>Where it comes from</h2><p>Words, pictures and the Little Bao character were made for this app. Stroke order comes from Hanzi Writer (MIT licence) and hanzi-writer-data, which is based on Make Me a Hanzi and Arphic fonts (Arphic Public License). For weekly words, the stroke order of new characters is downloaded once from cdn.jsdelivr.net, then kept on this device. Pictures are your device’s emoji, and the voice is your device’s own.</p></section>`;
    const $ = (q) => root.querySelector(q);
    root.querySelectorAll('[data-kid]').forEach((b) => { b.onclick = () => { LB.use(b.dataset.kid); grownups(); }; });
    LB.syncBind(root, grownups);
    $('[data-test]').onclick = () => LB.speak('你好！', { slow: false });
    root.querySelectorAll('[data-set]').forEach((b) => { b.onchange = () => { s[b.dataset.set] = b.checked; LB.save(); if (b.dataset.set === 'voice' && !b.checked && window.speechSynthesis) speechSynthesis.cancel(); }; });
    $('[data-save]').onclick = () => { const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'little-bao', profiles: LB.everyone() })], { type: 'application/json' })); a.href = url; a.download = `little-bao-backup-${LB.today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); };
    $('[data-open]').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return; let x; try { x = JSON.parse(await f.text()); } catch (err) { x = null; }
      if (!x || x.app !== 'little-bao') { $('[data-note]').textContent = 'That is not a Little Bao backup file. Nothing was changed.'; return; }
      /* Backups from before profiles hold one child's progress. */
      if (x.profiles && typeof x.profiles === 'object') { if (!confirm('Add the progress in this backup to this device?')) return; LB.absorb(x.profiles, true); }
      else { if (!confirm(`This backup is from before there were profiles. Add it to ${me.id}’s progress?`)) return; LB.absorb({ [me.id]: x }, true); }
      grownups(); $('[data-note]').textContent = 'Backup opened.';
    };
    $('[data-reset]').onclick = () => { if (confirm(`Erase ${me.id}’s progress${me.exam ? ' and weekly words' : ''} ${LB.sync.on() ? 'on every synced device' : 'on this device'}? This cannot be undone.`)) { LB.erase(); location.hash = '#/'; } };
  };

  const route = () => {
    LB.stopAll();
    const [page, arg] = location.hash.replace(/^#\/?/, '').split('/');
    if (!LB.who() && page !== 'grownups') { who(); window.scrollTo(0, 0); return; }
    ({ who, topic, class: lesson, look: activity('look'), listen: activity('listen'), say: activity('say'), write: activity('write'), test: activity('test'), exam: exam(LB.examPage), 'exam-edit': exam(LB.examEdit), grownups }[page] || home)(decodeURIComponent(arg || ''));
    window.scrollTo(0, 0);
  };
  /* iPads only allow speech after a tap, so the first tap switches it on. */
  window.addEventListener('click', () => { if (window.speechSynthesis && st().voice && !speechSynthesis.speaking) speechSynthesis.speak(new SpeechSynthesisUtterance('')); }, { once: true });
  /* Voices often arrive a moment after the page loads. */
  if (window.speechSynthesis) speechSynthesis.addEventListener('voiceschanged', () => { const p = location.hash.replace(/^#\/?/, '').split('/')[0]; if (['', 'topic', 'grownups'].includes(p)) route(); });
  /* When progress arrives from another device, redraw the pages that show it, but not a game in the middle of play. */
  LB.onSynced = () => {
    const [page, arg] = location.hash.replace(/^#\/?/, '').split('/'), a = document.activeElement;
    if (page === 'exam-edit') {
      if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) return; /* do not lose what is being typed */
      if (!st().weeks.some((w) => w.id === decodeURIComponent(arg || ''))) { location.hash = '#/exam'; return; } /* deleted on another device */
    }
    if (!['', 'who', 'topic', 'exam', 'exam-edit', 'grownups'].includes(page || '')) return;
    const y = window.scrollY; route(); window.scrollTo(0, y);
  };
  window.addEventListener('hashchange', route); route();
  LB.sync.start();
})(window.LB);
