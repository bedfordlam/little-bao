/* Look, Listen, Say and Write. Each one draws into `root` and saves the best result with LB.mark. */
(function (LB) {
  const { esc } = LB, st = () => LB.state();
  const head = (t, act) => { const a = LB.acts(t).find((x) => x[0] === act); return `<div class="bar-top"><a class="round" href="${LB.backTo(t)}" aria-label="Back to ${esc(t.en)}">‹</a><h1><span lang="zh-HK">${t.zh}</span> <small>${a[1]} ${a[2]}</small></h1></div>`; };
  const dots = (n, at) => `<ol class="dots" aria-label="${at + 1} of ${n}">${Array.from({ length: n }, (_, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"></li>`).join('')}</ol>`;
  const baoSays = (zh, en) => `<p class="says">${LB.bao('tiny')}<span><b lang="zh-HK" data-zh>${zh}</b><span data-text>${en}</span></span></p>`;
  const tell = (root, zh, en) => { const z = root.querySelector('[data-zh]'), e = root.querySelector('[data-text]'); if (z) z.textContent = zh; if (e) e.textContent = en; };

  LB.ui = { head, dots, baoSays, tell };

  /* The end of a round. `again` plays it again; `back` is [address, label]. */
  LB.done = (root, line, again, back) => {
    const p = LB.cheer(); LB.sound('win'); LB.confetti();
    root.innerHTML = `<section class="end">${LB.bao('hop')}<h1><span lang="zh-HK">${p[0]}</span> ${p[1]}</h1>${line ? `<p>${line}</p>` : ''}
      <div class="row center"><a class="go" href="${esc(location.hash || '#/')}" data-again>↻ Again</a><a class="go alt" href="${back[0]}">${esc(back[1])}</a></div></section>`;
    root.querySelector('[data-again]').onclick = (e) => { e.preventDefault(); LB.stopAll(); again(); };
  };
  LB.finish = (root, t, act, line) => LB.done(root, line, () => LB[act](root, t), [LB.backTo(t), 'Back to ' + t.en]);

  /* Look: flashcards. */
  LB.look = (root, t) => {
    let i = 0, auto = false;
    const show = () => {
      const w = t.words[i];
      root.innerHTML = head(t, 'look') + `<div class="toggles"><button type="button" data-auto aria-pressed="${auto}">🔁 Auto play</button><button type="button" data-slow aria-pressed="${st().slow}">🐢 Slow</button></div>
        <div class="flash">${LB.card(w)}</div>${dots(t.words.length, i)}
        <div class="controls"><button type="button" class="round" data-prev aria-label="Back" ${i ? '' : 'disabled'}>◀</button><button type="button" class="round hear" data-say aria-label="Say it again">🔊</button><button type="button" class="round" data-next aria-label="Next">▶</button></div>`;
      LB.mark(t.id, 'look', i + 1);
      const $ = (q) => root.querySelector(q);
      const say = () => LB.speak(w.c, { done: () => { if (auto) LB.after(1400, next); } });
      $('[data-say]').onclick = say;
      $('[data-prev]').onclick = () => { LB.stopAll(); i--; show(); };
      $('[data-next]').onclick = () => { LB.stopAll(); next(); };
      $('[data-auto]').onclick = () => { auto = !auto; $('[data-auto]').setAttribute('aria-pressed', auto); LB.stopAll(); if (auto) say(); };
      $('[data-slow]').onclick = () => { st().slow = !st().slow; LB.save(); $('[data-slow]').setAttribute('aria-pressed', st().slow); say(); };
      say();
    };
    const next = () => { if (i === t.words.length - 1) return LB.finish(root, t, 'look', `You looked at all ${t.words.length} words.`); i++; show(); };
    show();
  };

  /* Listen: hear a word and tap its picture or its characters. Homework words always use characters. */
  LB.listen = (root, t) => {
    const N = LB.total(t, 'listen'); let round = 0, score = 0, bag = [];
    if (!N) { root.innerHTML = head(t, 'listen') + '<p class="center">Add at least two words to play Listen.</p>'; return; }
    const same = (a, b) => a.c === b.c || (!t.week && a.p === b.p);
    const target = () => { if (!bag.length) bag = LB.shuffle(t.words); return bag.pop(); };
    const ask = () => {
      const w = target(), others = LB.shuffle(t.words.filter((x) => !same(x, w))), opts = [w];
      others.forEach((x) => { if (opts.length < 4 && opts.every((o) => !same(o, x))) opts.push(x); });
      const q = { w, opts: LB.shuffle(opts), first: true, solved: false, wrong: [] };
      draw(q); LB.speak(w.c);
    };
    const draw = (q) => {
      const m = t.week ? 'char' : st().listenMode;
      root.innerHTML = head(t, 'listen') + `<div class="toggles" ${t.week ? 'hidden' : ''}><button type="button" data-mode="pic" aria-pressed="${m === 'pic'}">🖼️ Pictures</button><button type="button" data-mode="char" aria-pressed="${m === 'char'}"><span lang="zh-HK">字</span> Characters</button></div>
        <div class="center"><button type="button" class="round hear big" data-say aria-label="Hear it again">🔊</button></div>
        <div class="opts">${q.opts.map((o, k) => `<button type="button" class="opt ${q.solved && o === q.w ? 'right' : ''} ${q.wrong.includes(k) ? 'wrong' : ''}" data-k="${k}" ${q.solved || q.wrong.includes(k) ? 'disabled' : ''} aria-label="${m === 'pic' ? esc(o.e) : o.c}">${m === 'pic' ? `<span class="pic">${LB.pic(o.p)}</span>` : `<span class="han${[...o.c].length > 3 ? ' long' : ''}" lang="zh-HK">${o.c}</span>`}</button>`).join('')}</div>
        <div class="reveal">${q.solved ? LB.card(q.w) : ''}</div>
        <div class="foot-row">${baoSays(q.solved ? '' : '聽吓', q.solved ? '' : 'Listen, then tap the one you hear.')}<button type="button" class="go" data-next ${q.solved ? '' : 'hidden'}>Next ▶</button></div>${dots(N, round)}`;
      const $ = (s) => root.querySelector(s);
      $('[data-say]').onclick = () => LB.speak(q.w.c);
      root.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = () => { st().listenMode = b.dataset.mode; LB.save(); draw(q); }; });
      root.querySelectorAll('.opt').forEach((b) => {
        b.onclick = () => {
          const k = +b.dataset.k;
          if (q.opts[k] === q.w) {
            q.solved = true; if (q.first) score++; LB.sound('good'); draw(q);
            const p = LB.pick(LB.PRAISE); tell(root, p[0], p[1]); LB.speak(q.w.c, { done: () => LB.speak(p[0]) });
          } else {
            q.first = false; q.wrong.push(k); LB.sound('oops'); b.disabled = true; b.classList.add('wrong');
            tell(root, '再試吓', 'Try again! Listen…'); LB.speak(q.w.c);
          }
        };
      });
      $('[data-next]').onclick = () => { LB.stopAll(); round++; if (round < N) ask(); else { LB.mark(t.id, 'listen', score); LB.finish(root, t, 'listen', `${score} of ${N} right on the first try.`); } };
    };
    ask();
  };

  /* Say: hear Bao, then record yourself and hear it back. */
  LB.say = (root, t) => {
    const list = LB.shuffle(t.words).slice(0, LB.total(t, 'say')); let i = 0, said = 0;
    const show = () => {
      const w = list[i], mic = LB.mic.can(); let clip = null, done = false;
      root.innerHTML = head(t, 'say') + `<div class="flash">${LB.card(w)}</div>
        <div class="controls"><button type="button" class="round hear" data-say aria-label="Hear Bao say it">🔊</button>
        ${mic ? '<button type="button" class="round rec" data-rec aria-label="Record yourself">🎤</button><button type="button" class="round" data-mine aria-label="Hear yourself" disabled>▶</button>' : '<button type="button" class="go" data-said>✅ I said it</button>'}</div>
        <div class="foot-row">${baoSays('聽吓先', 'Listen first…')}<button type="button" class="go alt" data-next>Skip ▶</button></div>${dots(list.length, i)}`;
      const $ = (q) => root.querySelector(q), next = $('[data-next]');
      const good = () => { if (!done) { done = true; said++; } next.textContent = 'Next ▶'; next.classList.remove('alt'); };
      const yourTurn = () => tell(root, '到你講！', mic ? 'Your turn! Press 🎤 and say it.' : 'Your turn! Say it out loud.');
      $('[data-say]').onclick = () => LB.speak(w.c);
      if (mic) {
        const recB = $('[data-rec]'), mine = $('[data-mine]');
        recB.onclick = async () => {
          if (LB.mic.busy()) { LB.mic.stop(); return; }
          if (window.speechSynthesis) speechSynthesis.cancel();
          recB.classList.add('on'); tell(root, '講啦！', 'I’m listening… press 🎤 again when you finish.');
          try { clip = await LB.mic.record(4000); } catch (e) { clip = null; }
          recB.classList.remove('on');
          if (!root.contains(recB)) return;
          if (!clip || !clip.size) { tell(root, '大聲講出嚟！', 'The microphone is off. Say it out loud, then press Next.'); good(); return; }
          mine.disabled = false; tell(root, '呢個係你！', 'That was you! Does it sound like Bao?'); good();
          await LB.mic.play(clip);
        };
        mine.onclick = () => { if (clip) LB.mic.play(clip); };
      } else $('[data-said]').onclick = (e) => { e.currentTarget.disabled = true; const p = LB.cheer(); tell(root, p[0], p[1]); LB.sound('good'); good(); };
      next.onclick = () => { LB.stopAll(); i++; LB.mark(t.id, 'say', said); if (i < list.length) show(); else LB.finish(root, t, 'say', `You said ${said} of ${list.length} words.`); };
      LB.speak(w.c, { done: yourTurn });
    };
    show();
  };

  /* The stroke order of one character as a row of little boxes: box n shows strokes 1 to n, with stroke n in colour.
     The box for the stroke to write next is shown big, with a dot where the stroke starts. */
  LB.strip = (c) => {
    const s = LB.strokes[c].strokes, md = LB.strokes[c].medians;
    return `<ol class="strip" aria-label="Stroke order, ${s.length} strokes">${s.map((_, n) => `<li><svg viewBox="0 0 1024 1024" aria-hidden="true"><g transform="translate(0 900) scale(1 -1)">${s.slice(0, n + 1).map((d, m) => `<path d="${d}"${m === n ? ' class="new"' : ''}/>`).join('')}<circle class="start" cx="${+md[n][0][0]}" cy="${+md[n][0][1]}" r="62"/></g></svg><span>${n + 1}</span></li>`).join('')}</ol>`;
  };

  /* Write: Bao shows the strokes of each character, then the child traces them. */
  LB.write = (root, t) => {
    const list = LB.writeList(t); let i = 0, written = 0;
    if (!list.length) { root.innerHTML = head(t, 'write') + '<p class="center">There is nothing to write in this topic yet.</p>'; return; }
    const show = () => {
      /* Only characters are written; punctuation in a homework word is skipped. idx[k] is where character k sits in the word. */
      const w = list[i], all = [...w.c], idx = all.map((c, x) => (LB.isHan(c) ? x : -1)).filter((x) => x >= 0), chars = idx.map((x) => all[x]); let k = 0, writer = null;
      const size = Math.max(200, Math.min(300, root.clientWidth - 48));
      const box = () => {
        const c = chars[k], n = LB.strokes[c].strokes.length; let demoId = 0;
        root.innerHTML = head(t, 'write') + `<div class="mini">${LB.card(w, chars.length > 1 ? idx[k] : -1)}</div>
          <div class="grid" data-mode="demo" data-char="${c}" style="width:${size}px;height:${size}px"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0L100 100M100 0L0 100M50 0V100M0 50H100" stroke="#EBD9C2" stroke-width=".6" stroke-dasharray="2 2" fill="none"/></svg><div data-hw></div></div>
          <p class="count"><b lang="zh-HK">${n}畫</b> ${n} ${n === 1 ? 'stroke' : 'strokes'}</p>${LB.strip(c)}
          <div class="controls"><button type="button" class="round" data-watch aria-label="Watch Bao write it again">👀</button><button type="button" class="round" data-again aria-label="Start this one again">↻</button><button type="button" class="round hear" data-say aria-label="Hear it">🔊</button></div>
          <div class="foot-row">${baoSays('', '')}<button type="button" class="go alt" data-next>Skip ▶</button></div>${dots(list.length, i)}`;
        const $ = (q) => root.querySelector(q), grid = $('.grid'), alive = () => root.contains(grid);
        const step = (m) => root.querySelectorAll('.strip li').forEach((li, x) => { li.className = x < m ? 'done' : x === m ? 'now' : ''; });
        writer = LB.writer = window.HanziWriter.create($('[data-hw]'), c, {
          width: size, height: size, padding: Math.round(size * .06), showCharacter: false, showOutline: true, strokeColor: '#3B2A20', outlineColor: '#E6D6C1', drawingColor: '#E0663A', highlightColor: '#F2A541',
          drawingWidth: Math.round(size / 14), showHintAfterMisses: 2, highlightOnComplete: true, strokeAnimationSpeed: n > 10 ? 2 : 1.4, charDataLoader: (x, ok) => ok(LB.strokes[x])
        });
        /* Bao draws one stroke at a time so the strip can follow along. */
        const demo = () => {
          const my = ++demoId; grid.dataset.mode = 'demo'; writer.cancelQuiz(); step(-1);
          tell(root, '睇包仔寫', 'Watch Bao write it. Tap the box to start sooner.');
          const one = (m) => {
            if (my !== demoId || !alive()) return;
            if (m >= n) { step(n); LB.after(600, () => { if (my === demoId && alive()) start(); }); return; }
            step(m); writer.animateStroke(m, { onComplete: () => LB.after(150, () => one(m + 1)) });
          };
          Promise.resolve(writer.hideCharacter({ duration: 0 })).then(() => LB.after(300, () => one(0)));
        };
        const start = () => {
          demoId++; grid.dataset.mode = 'quiz'; step(0); tell(root, '到你寫！', 'Your turn! Follow the strokes in order.');
          writer.quiz({
            onCorrectStroke: (d) => { LB.sound('pop'); step(d.strokeNum + 1); },
            onMistake: (d) => { if (d.mistakesOnStroke === 2) tell(root, '睇吓提示', 'Look at the hint, then try again.'); },
            onComplete: () => {
              LB.sound('good'); step(n); grid.dataset.mode = 'done'; k++;
              if (k < chars.length) { LB.after(700, () => { if (alive()) box(); }); return; }
              written++; const p = LB.cheer(); tell(root, p[0], p[1]);
              const b = $('[data-next]'); b.textContent = 'Next ▶'; b.classList.remove('alt');
            }
          });
        };
        grid.addEventListener('pointerdown', () => { if (grid.dataset.mode === 'demo') start(); }, true);
        $('[data-watch]').onclick = demo;
        $('[data-again]').onclick = () => { writer.cancelQuiz(); start(); };
        $('[data-say]').onclick = () => LB.speak(w.c);
        $('[data-next]').onclick = () => { LB.stopAll(); nextWord(); };
        demo();
      };
      LB.speak(w.c); box();
    };
    const nextWord = () => { i++; LB.mark(t.id, 'write', written); if (i < list.length) show(); else LB.finish(root, t, 'write', `You wrote ${written} of ${list.length} words.`); };
    show();
  };
})(window.LB);
