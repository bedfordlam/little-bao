/* Weekly True Light Exam (每週默書). A grown-up types in the week's homework words; the child practises them with
   Look, Listen, Say and Write, then takes a practice test: Bao says a word and the child writes it from memory.
   Only profiles with `exam: true` (see core.js) have it. Weeks are saved in that profile's progress. */
(function (LB) {
  const { esc } = LB, st = () => LB.state(), { head, dots, baoSays, tell } = LB.ui;

  /* Stroke order for characters that are not in js/strokes.js comes from the same data on jsdelivr,
     and is kept in this browser so it works offline afterwards. */
  const CACHE = 'little-bao-strokes', CDN = 'https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/';
  const fine = (d) => d && Array.isArray(d.strokes) && Array.isArray(d.medians) && d.strokes.length > 0 && d.strokes.length === d.medians.length &&
    d.strokes.every((x) => typeof x === 'string' && /^[MLQCZ\d .-]+$/.test(x)) && d.medians.every((m) => Array.isArray(m) && m.length > 0 && m.every((q) => Array.isArray(q) && q.length === 2 && q.every(Number.isFinite)));
  let cache = {};
  try { cache = JSON.parse(localStorage.getItem(CACHE)) || {}; } catch (e) { cache = {}; }
  Object.keys(cache).forEach((c) => { if (LB.isHan(c) && fine(cache[c])) { if (!LB.strokes[c]) LB.strokes[c] = cache[c]; } else delete cache[c]; });
  const none = new Set(), failed = new Set(); /* not in the data at all; could not download this time */
  const saveCache = () => {
    const used = new Set(); Object.values(LB.everyone()).forEach((x) => x.weeks.forEach((wk) => wk.words.forEach((w) => LB.hanOf(w.c).forEach((c) => used.add(c)))));
    Object.keys(cache).forEach((c) => { if (!used.has(c)) delete cache[c]; });
    try { localStorage.setItem(CACHE, JSON.stringify(cache)); } catch (e) { /* full or private: it still works until the page closes */ }
  };
  const grab = (url) => {
    const ctl = window.AbortController ? new AbortController() : null, id = setTimeout(() => { if (ctl) ctl.abort(); }, 10000);
    return fetch(url, ctl ? { signal: ctl.signal } : {}).finally(() => clearTimeout(id));
  };
  LB.missing = (words) => [...new Set(words.flatMap((w) => LB.hanOf(w.c)))].filter((c) => !LB.strokes[c]);
  /* Downloads what is missing. `retry` tries again characters that failed earlier. */
  LB.getStrokes = async (words, retry) => {
    const need = LB.missing(words).filter((c) => !none.has(c) && (retry || !failed.has(c)));
    await Promise.all(need.map(async (c) => {
      try {
        const r = await grab(CDN + encodeURIComponent(c) + '.json');
        if (r.status === 404) { none.add(c); return; }
        const d = r.ok ? await r.json() : null; if (!d) throw new Error('HTTP ' + r.status);
        if (!fine(d)) { none.add(c); return; }
        LB.strokes[c] = cache[c] = { strokes: d.strokes, medians: d.medians, radStrokes: Array.isArray(d.radStrokes) ? d.radStrokes.filter(Number.isInteger) : [] };
        failed.delete(c);
      } catch (e) { failed.add(c); }
    }));
    if (need.length) saveCache();
  };
  /* A line for grown-ups about stroke order. */
  const strokeNote = (words) => {
    const miss = LB.missing(words), no = miss.filter((c) => none.has(c)), off = miss.filter((c) => !none.has(c));
    if (off.length) return `Could not download the stroke order for <span lang="zh-HK">${off.join(' ')}</span>. Check the internet connection, then <button type="button" data-retry>try again</button>.`;
    if (no.length) return `There is no stroke order for <span lang="zh-HK">${no.join(' ')}</span>, so words with ${no.length > 1 ? 'these' : 'it'} are left out of Write and the test.`;
    const n = new Set(words.flatMap((w) => LB.hanOf(w.c))).size;
    return n ? `Stroke order is ready for all ${n} characters.` : '';
  };
  const showNote = (root, words, again) => {
    const el = root.querySelector('[data-strokes]'); if (!el) return;
    el.innerHTML = strokeNote(words); const b = el.querySelector('[data-retry]'); if (b) b.onclick = again;
  };

  /* Fills in jyutping, English and a picture for words Little Bao already knows. For new words it guesses the
     jyutping from characters it knows, but only when each has a single reading in its word lists. */
  let index = null;
  const build = () => {
    const words = new Map(), sounds = new Map();
    LB.topics().forEach((t) => t.words.forEach((w) => {
      if (!words.has(w.c)) words.set(w.c, w);
      const cs = [...w.c], js = w.j.split(' ');
      if (cs.length === js.length) cs.forEach((c, i) => { if (!sounds.has(c)) sounds.set(c, new Set()); sounds.get(c).add(js[i]); });
    }));
    return { words, sounds };
  };
  LB.lookup = (c) => {
    index = index || build();
    const w = index.words.get(c); if (w) return { c, j: w.j, e: w.e, p: w.p };
    const js = [...c].map((x) => { const v = index.sounds.get(x); return v && v.size === 1 ? [...v][0] : null; });
    return { c, j: js.every(Boolean) ? js.join(' ') : '', e: '', p: '' };
  };
  /* Splits pasted homework into words: one per line, or separated by spaces or commas. */
  LB.parseWords = (text) => String(text).split(/[\s,，、;；/|]+/).map((x) => LB.cleanWord({ c: x })).filter(Boolean).map((x) => x.c);

  const weeks = () => st().weeks, findWeek = (id) => weeks().find((w) => w.id === id), topicOf = (wk) => LB.weekTopic('wk-' + wk.id);
  const monday = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
  const newWeek = () => {
    if (weeks()[0] && !weeks()[0].words.length) return weeks()[0]; /* reuse an empty week rather than making another */
    let id = 'w' + Date.now().toString(36); while (findWeek(id)) id += 'x';
    const wk = { id, name: 'Week of ' + monday().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), made: LB.today(), edited: Date.now(), words: [] };
    weeks().unshift(wk); weeks().splice(60); LB.save(); return wk;
  };
  const count = (n) => `${n} ${n === 1 ? 'word' : 'words'}`;
  const top = `<div class="bar-top"><a class="round" href="#/" aria-label="Home">⌂</a><h1><span lang="zh-HK">每週默書</span> <small>Weekly True Light Exam</small></h1></div>`;

  /* The card on the home page. */
  LB.examShelf = () => {
    if (!LB.profile().exam) return '';
    const wk = weeks()[0], t = wk && topicOf(wk), p = t ? Math.round(LB.progress(t) * 100) : 0;
    return `<section class="shelf exam"><h2><span aria-hidden="true">📝</span> <span lang="zh-HK">每週默書</span> <small>Weekly True Light Exam</small></h2>
      <a class="exam-card" href="#/exam"><span class="pic" aria-hidden="true">📝</span><span class="txt"><b>${wk ? esc(wk.name) : 'Add this week’s words'}</b>
      <small>${wk ? count(wk.words.length) + (LB.total(t, 'test') ? ` · test best ${LB.got(t.id, 'test')}/${LB.total(t, 'test')}` : '') : 'For the weekly homework'}</small>
      ${wk && wk.words.length ? `<span class="meter" role="img" aria-label="${p}% done"><i style="width:${p}%"></i></span>` : ''}</span></a></section>`;
  };

  /* A week: its activities and words, plus the other weeks. Without an id, this week (the newest). */
  LB.examPage = (root, id) => {
    const wk = (id && findWeek(id)) || weeks()[0];
    if (!wk) {
      root.innerHTML = top + `<section class="empty">${LB.bao()}<p>Type in the words from this week’s homework. Then practise them with Look, Listen, Say and Write, and try a practice test where Bao says each word and you write it.</p><a class="go" href="#/exam-edit/new">＋ Add this week’s words</a></section>`;
      return;
    }
    const t = topicOf(wk), others = weeks().filter((x) => x !== wk), h = location.hash;
    root.innerHTML = top + `<div class="week-head"><h2>${esc(wk.name)}${wk === weeks()[0] ? ' <small>This week</small>' : ''}</h2><a class="small" href="#/exam-edit/${wk.id}">✏️ Edit words</a></div>
      ${wk.words.length ? `<div class="acts">${LB.acts(t).map(([a, icon, en, zh]) => `<a class="act ${a}" href="#/${a}/${t.id}"><span class="pic" aria-hidden="true">${icon}</span><b>${en}</b><span lang="zh-HK">${zh}</span><small>${LB.got(t.id, a)}/${LB.total(t, a)}</small></a>`).join('')}</div>
      <h2>Words <small>${wk.words.length}</small></h2><div class="chips">${wk.words.map((w, i) => `<button type="button" data-w="${i}">${w.p ? `<span aria-hidden="true">${LB.pic(w.p)}</span>` : ''}<span lang="zh-HK">${w.c}</span></button>`).join('')}</div>`
        : `<p class="center">No words yet. <a href="#/exam-edit/${wk.id}">Add this week’s words</a></p>`}
      <p class="note" data-strokes role="status"></p>
      ${others.length ? `<h2>Other weeks</h2><ul class="weeks">${others.map((x) => { const o = topicOf(x); return `<li><a href="#/exam/${x.id}"><span>${esc(x.name)}${x === weeks()[0] ? ' (this week)' : ''}</span><small>${count(x.words.length)}${LB.total(o, 'test') ? ` · test ${LB.got(o.id, 'test')}/${LB.total(o, 'test')}` : ''}</small></a></li>`; }).join('')}</ul>` : ''}
      <div class="row week-foot"><a class="small" href="#/exam-edit/new">＋ Start a new week</a></div>`;
    root.querySelectorAll('[data-w]').forEach((b) => { b.onclick = () => LB.speak(wk.words[b.dataset.w].c); });
    const again = async () => { await LB.getStrokes(wk.words, true); if (location.hash === h) LB.examPage(root, id); };
    showNote(root, wk.words, again);
    /* After a backup is opened on a new device the stroke order is not here yet: fetch it, then redraw once. */
    if (LB.missing(wk.words).some((c) => !none.has(c) && !failed.has(c))) LB.getStrokes(wk.words).then(() => { if (location.hash === h) LB.examPage(root, id); });
  };

  /* Editing a week's words. Every change is saved straight away. */
  LB.examEdit = (root, id) => {
    const wk = findWeek(id), h = location.hash;
    if (!wk) { location.replace('#/exam-edit/' + newWeek().id); return; }
    const fetchStrokes = async (retry) => {
      const el = root.querySelector('[data-strokes]'); if (el && LB.missing(wk.words).length) el.textContent = 'Getting the stroke order…';
      await LB.getStrokes(wk.words, retry); if (location.hash === h) showNote(root, wk.words, () => fetchStrokes(true));
    };
    const draw = (note) => {
      root.innerHTML = `<div class="bar-top"><a class="round" href="#/exam/${wk.id}" aria-label="Back to the week">‹</a><h1>Edit words <small>Weekly True Light Exam</small></h1></div><section class="edit">
        <label class="field"><span>Name of this week</span><input data-name maxlength="40" value="${esc(wk.name)}"></label>
        <h2>Add words</h2><p>Type or paste the words from the homework. Put each word on its own line, or separate them with spaces or commas.</p>
        <textarea data-add rows="3" lang="zh-HK" aria-label="Words to add" placeholder="例如：學校 老師 同學"></textarea>
        <div class="row"><button type="button" class="go" data-addgo>＋ Add</button><p class="note" data-note role="status">${note || ''}</p></div>
        <h2>Words <small>${wk.words.length} of 40</small></h2>
        ${wk.words.length ? '<p class="note">Jyutping, English and a picture (an emoji) are optional. Little Bao fills them in for words it already knows. Please check the jyutping, because some characters have more than one reading.</p>' : ''}
        <ol class="edit-list">${wk.words.map((w, i) => `<li data-i="${i}"><input data-f="c" lang="zh-HK" value="${w.c}" aria-label="Word ${i + 1}"><input data-f="j" value="${esc(w.j)}" placeholder="jyutping" aria-label="Jyutping for ${w.c}" autocapitalize="off" autocomplete="off" spellcheck="false"><input data-f="e" value="${esc(w.e)}" placeholder="English" aria-label="English for ${w.c}"><input data-f="p" value="${esc(w.p)}" placeholder="🙂" aria-label="Picture for ${w.c}"><button type="button" class="del" data-del aria-label="Remove ${w.c}">✕</button></li>`).join('')}</ol>
        <p class="note" data-strokes role="status"></p>
        <div class="row"><a class="go" href="#/exam/${wk.id}">✓ Done</a><button type="button" class="small" data-drop>Delete this week</button></div></section>`;
      const $ = (q) => root.querySelector(q);
      $('[data-name]').onchange = (e) => { const v = e.target.value.replace(/\s+/g, ' ').trim().slice(0, 40); if (v && v !== wk.name) { wk.name = v; LB.edited(wk); } e.target.value = wk.name; };
      $('[data-addgo]').onclick = () => {
        const list = LB.parseWords($('[data-add]').value); let added = 0, same = 0, full = 0;
        list.forEach((c) => {
          if (wk.words.some((w) => w.c === c)) same++;
          else if (wk.words.length >= 40) full++;
          else { wk.words.push(LB.cleanWord(LB.lookup(c))); added++; }
        });
        if (added) LB.edited(wk);
        draw(!list.length ? 'Type some Chinese characters first.' : [added && `Added ${count(added)}.`, same && `${count(same)} already on the list.`, full && `${count(full)} left out: a week holds 40.`].filter(Boolean).join(' '));
        if (added) fetchStrokes(true);
      };
      root.querySelectorAll('.edit-list input').forEach((input) => {
        input.onchange = () => {
          const i = +input.closest('li').dataset.i, f = input.dataset.f, w = wk.words[i], y = LB.cleanWord(Object.assign({}, w, { [f]: input.value }));
          if (!y || (f === 'c' && wk.words.some((o, k) => k !== i && o.c === y.c))) { input.value = w[f]; $('[data-note]').textContent = y ? 'That word is already on the list.' : 'A word needs at least one Chinese character.'; return; }
          if (f === 'c' && y.c !== w.c && !w.j) y.j = LB.lookup(y.c).j;
          wk.words[i] = y; input.value = y[f]; LB.edited(wk);
          if (f === 'c') { draw(); fetchStrokes(); }
        };
      });
      root.querySelectorAll('[data-del]').forEach((b) => { b.onclick = () => { wk.words.splice(+b.closest('li').dataset.i, 1); LB.edited(wk); draw(); showNote(root, wk.words, () => fetchStrokes(true)); }; });
      $('[data-drop]').onclick = () => {
        if (!confirm(`Delete “${wk.name}” and its words?`)) return;
        LB.dropWeek(wk); location.hash = '#/exam';
      };
    };
    draw(); fetchStrokes();
  };

  /* Practice test: Bao says each word (in a mixed-up order) and the child writes it with no outline to follow.
     After 3 misses on a stroke, or with 🙋, Bao helps, and that word is marked to practise again. */
  LB.test = (root, t) => {
    const list = LB.shuffle(LB.writeList(t)), help = []; let i = 0, good = 0;
    if (!list.length) { root.innerHTML = head(t, 'test') + '<p class="center">There is nothing to write in this week yet.</p>'; return; }
    const talk = () => !!(st().voice && LB.voice());
    const show = () => {
      const w = list[i], all = [...w.c], idx = all.map((c, x) => (LB.isHan(c) ? x : -1)).filter((x) => x >= 0); let k = 0, helped = false, finished = false;
      const size = Math.max(200, Math.min(300, root.clientWidth - 48));
      const clue = (w.p ? `<span class="pic" aria-hidden="true">${LB.pic(w.p)}</span>` : '') + (w.j ? `<span class="jp">${LB.jp(w.j)}</span>` : '') + (w.e ? `<span class="en">${esc(w.e)}</span>` : '');
      const box = () => {
        const c = all[idx[k]];
        root.innerHTML = head(t, 'test') + `<div class="blanks" aria-label="Character ${k + 1} of ${idx.length}">${all.map((ch, x) => (!LB.isHan(ch) ? `<span class="mark">${ch}</span>` : x < idx[k] ? `<span class="got" lang="zh-HK">${ch}</span>` : `<span class="${x === idx[k] ? 'now' : ''}"></span>`)).join('')}</div>
          <div class="clue" ${clue && !talk() ? '' : 'hidden'}>${clue}</div>
          <div class="grid" data-mode="quiz" data-char="${c}" style="width:${size}px;height:${size}px"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0L100 100M100 0L0 100M50 0V100M0 50H100" stroke="#EBD9C2" stroke-width=".6" stroke-dasharray="2 2" fill="none"/></svg><div data-hw></div></div>
          <div class="controls"><button type="button" class="round hear" data-say aria-label="Hear it again">🔊</button>${clue ? '<button type="button" class="round" data-clue aria-label="Show a clue">💡</button>' : ''}<button type="button" class="round" data-show aria-label="Show me how to write it">🙋</button></div>
          <div class="foot-row">${baoSays('', '')}<button type="button" class="go alt" data-next>Skip ▶</button></div>${dots(list.length, i)}`;
        const $ = (q) => root.querySelector(q), grid = $('.grid'), alive = () => root.contains(grid);
        const writer = LB.writer = window.HanziWriter.create($('[data-hw]'), c, {
          width: size, height: size, padding: Math.round(size * .06), showCharacter: false, showOutline: false, strokeColor: '#3B2A20', drawingColor: '#E0663A', highlightColor: '#F2A541',
          drawingWidth: Math.round(size / 14), showHintAfterMisses: 3, highlightOnComplete: true, strokeAnimationSpeed: 2, delayBetweenStrokes: 180, charDataLoader: (x, ok) => ok(LB.strokes[x])
        });
        const quiz = () => {
          grid.dataset.mode = 'quiz';
          if (!talk() && !clue) tell(root, '請大人讀', 'Ask a grown-up to read the word, then write it.');
          else tell(root, k ? '下一個字' : talk() ? '聽吓，寫出嚟' : '睇提示，寫出嚟', k ? 'Now write the next character.' : talk() ? 'Listen, then write the word.' : 'Look at the clue, then write the word.');
          writer.quiz({
            onCorrectStroke: () => LB.sound('pop'),
            onMistake: (d) => { if (d.mistakesOnStroke === 3) { helped = true; tell(root, '睇吓提示', 'Here is a hint. Follow it, then keep going.'); } },
            onComplete: () => {
              LB.sound('good'); grid.dataset.mode = 'done'; k++;
              LB.after(600, () => { if (alive()) { if (k < idx.length) box(); else end(); } });
            }
          });
        };
        const end = () => {
          finished = true; if (helped) help.push(w); else good++;
          $('.blanks').outerHTML = `<div class="flash">${LB.card(w)}</div>`; $('.clue').hidden = true; [$('[data-clue]'), $('[data-show]')].forEach((b) => { if (b) b.hidden = true; });
          const p = LB.pick(LB.PRAISE);
          if (helped) tell(root, '再練吓', 'Bao helped with this one. Practise it again.'); else tell(root, p[0], p[1] + ' No help needed.');
          LB.speak(w.c, { done: () => { if (!helped) LB.speak(p[0]); } });
          const b = $('[data-next]'); b.textContent = 'Next ▶'; b.classList.remove('alt');
        };
        $('[data-say]').onclick = () => LB.speak(w.c);
        if ($('[data-clue]')) $('[data-clue]').onclick = () => { $('.clue').hidden = false; };
        $('[data-show]').onclick = () => {
          helped = true; writer.cancelQuiz(); grid.dataset.mode = 'demo'; tell(root, '睇包仔寫', 'Watch Bao, then write it yourself.');
          writer.animateCharacter({ onComplete: () => LB.after(500, () => { if (alive() && grid.dataset.mode === 'demo') quiz(); }) });
        };
        $('[data-next]').onclick = () => { LB.stopAll(); if (!finished) help.push(w); next(); };
        quiz();
      };
      LB.speak(w.c); box();
    };
    const next = () => {
      i++; if (i < list.length) return show();
      LB.mark(t.id, 'test', good);
      LB.finish(root, t, 'test', `You wrote ${good} of ${list.length} words without help.${help.length ? `<br>Practise again: <span lang="zh-HK">${help.map((w) => w.c).join('、')}</span>` : ''}`);
    };
    show();
  };
})(window.LB);
