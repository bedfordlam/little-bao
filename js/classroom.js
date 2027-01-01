/* Classroom: five short lessons. Each game has 6 rounds and keeps the best score on the first try.
   Picture characters and tone words use the same [characters, jyutping, English, picture] shape as content.js. */
(function (LB) {
  const { esc } = LB, ROUNDS = 6;
  const NUM = [['零', 'ling4'], ['一', 'jat1'], ['二', 'ji6'], ['三', 'saam1'], ['四', 'sei3'], ['五', 'ng5'], ['六', 'luk6'], ['七', 'cat1'], ['八', 'baat3'], ['九', 'gau2'], ['十', 'sap6']];
  /* Counting things uses 兩 for two: 兩個, not 二個. */
  const many = (n) => (n === 2 ? ['兩個', 'loeng5 go3'] : [NUM[n][0] + '個', NUM[n][1] + ' go3']);
  const THINGS = ['🍎', '🐟', '⭐', '🎈', '🚗', '🐤', '🍓', '⚽', '🧸', '🌸', '🥟', '🐞'];
  const word = ([c, j, e, p, hint]) => ({ c, j, e, p, hint });

  /* Characters that started as drawings of things. */
  LB.PICTURES = [
    ['日', 'jat6', 'sun', '☀️', 'A round sun with a line in the middle.'], ['月', 'jyut6', 'moon', '🌙', 'A moon that is not quite full.'],
    ['山', 'saan1', 'mountain', '⛰️', 'Three mountain peaks, the middle one tallest.'], ['水', 'seoi2', 'water', '💧', 'A stream in the middle, splashing out at the sides.'],
    ['火', 'fo2', 'fire', '🔥', 'Flames jumping up, with sparks on each side.'], ['木', 'muk6', 'tree', '🌳', 'A tree with branches on top and roots below.'],
    ['人', 'jan4', 'person', '🚶', 'A person walking, two legs apart.'], ['口', 'hau2', 'mouth', '👄', 'A mouth, open wide.'],
    ['目', 'muk6', 'eye', '👁️', 'An eye turned on its side.'], ['雨', 'jyu5', 'rain', '🌧️', 'Drops of rain falling under the sky.'],
    ['門', 'mun4', 'door', '🚪', 'Two swinging doors side by side.'], ['田', 'tin4', 'field', '🌾', 'A rice field split into four.'],
    ['魚', 'jyu4', 'fish', '🐟', 'A fish with a head, scales and a tail.'], ['鳥', 'niu5', 'bird', '🐦', 'A bird with a beak, feathers and feet.']
  ].map(word);

  /* Six words that differ only in tone. */
  LB.TONE_SETS = {
    ji: [['衣', 'ji1', 'clothes', '👕'], ['椅', 'ji2', 'chair', '🪑'], ['意', 'ji3', 'idea', '💡'], ['兒', 'ji4', 'child', '🧒'], ['耳', 'ji5', 'ear', '👂'], ['二', 'ji6', 'two', '2️⃣']].map(word),
    si: [['詩', 'si1', 'poem', '📜'], ['史', 'si2', 'history', '🏛️'], ['試', 'si3', 'try', '🎯'], ['時', 'si4', 'time', '⏰'], ['市', 'si5', 'market', '🏪'], ['事', 'si6', 'thing', '📦']].map(word)
  };
  /* How each tone moves, from 1 (low) to 5 (high). */
  const CONTOUR = { 1: [5, 5], 2: [2, 5], 3: [3, 3], 4: [2, 1], 5: [2, 3], 6: [2, 2] };
  const TONE_NAME = { 1: 'high', 2: 'rising', 3: 'middle', 4: 'falling low', 5: 'low rising', 6: 'low' };
  const contour = (t) => { const [a, b] = CONTOUR[t], y = (v) => 46 - (v - 1) * 9; return `<svg class="contour t${t}" viewBox="0 0 64 52" aria-hidden="true"><path d="M6 10H58M6 46H58" stroke="#EAD9C2" stroke-width="1.5"/><path d="M10 ${y(a)}L54 ${y(b)}" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><circle cx="54" cy="${y(b)}" r="6" fill="currentColor"/></svg>`; };

  /* Wrong numbers close to the right one. */
  const near = (n, lo, hi) => LB.shuffle([1, -1, 2, -2, 3, -3, 4, -4].map((d) => n + d).filter((x) => x >= lo && x <= hi)).slice(0, 3);
  const numOpts = (n, lo, hi) => LB.shuffle([n, ...near(n, lo, hi)]).map((x) => ({ key: String(x), label: String(x), html: `<span class="num">${x}</span><span class="han small-han" lang="zh-HK">${NUM[x][0]}</span>` }));
  const wordOpt = (w, pic) => ({ key: w.c, label: pic ? w.e : w.c, html: pic ? `<span class="pic">${w.p}</span><span class="han small-han" lang="zh-HK">${w.c}</span><span class="jp">${LB.jp(w.j)}</span>` : `<span class="han" lang="zh-HK">${w.c}</span>` });
  const bag = (list) => { let b = []; return () => { if (!b.length) b = LB.shuffle(list); return b.pop(); }; };
  const pile = (e, n, gone) => `<div class="things">${Array.from({ length: n }, (_, i) => `<span class="${i >= n - (gone || 0) ? 'gone' : ''}">${e}</span>`).join('')}</div>`;
  const sentence = (zh, jp) => `<p class="sentence"><span lang="zh-HK">${zh}</span><span class="jp">${LB.jp(jp)}</span></p>`;

  /* Each lesson makes one round at a time: what to show and say, the options, the right key, and what to show after. */
  LB.LESSONS = [
    { id: 'pictures', zh: '象形字', en: 'Picture characters', icon: '🖼️', ask: ['邊個字？', 'Which character grew from this picture?'],
      setup: () => ({ next: bag(LB.PICTURES) }),
      make: (g) => {
        const w = g.next(), others = LB.shuffle(LB.PICTURES.filter((x) => x !== w)).slice(0, 3);
        return { w, show: `<div class="bigpic">${w.p}</div><p class="hint">${esc(w.hint)}</p>`, opts: LB.shuffle([w, ...others]).map((x) => wordOpt(x)), answer: w.c,
          reveal: `<div class="evolve"><span class="pic">${w.p}</span><span class="arrow" aria-hidden="true">→</span><div class="hw-small" data-hw2></div></div>${LB.card(w)}`,
          after: (root) => { const el = root.querySelector('[data-hw2]'); if (!el || !window.HanziWriter || !LB.strokes[w.c]) return; const hw = window.HanziWriter.create(el, w.c, { width: 110, height: 110, padding: 6, showCharacter: false, showOutline: true, strokeColor: '#3B2A20', outlineColor: '#EFE3D3', strokeAnimationSpeed: 1.6, delayBetweenStrokes: 120, charDataLoader: (x, ok) => ok(LB.strokes[x]) }); hw.animateCharacter(); el.onclick = () => hw.animateCharacter(); },
          say: null, sayAfter: w.c };
      } },
    { id: 'tones', zh: '聲調', en: 'Six tones', icon: '🎵', ask: ['聽吓', 'Listen closely. Which one did Bao say?'], intro: true,
      setup: () => ({ next: bag(LB.TONE_SETS.ji) }),
      make: (g) => {
        const w = g.next(), set = LB.TONE_SETS.ji, others = LB.shuffle(set.filter((x) => x !== w)).slice(0, 3);
        return { w, show: '', opts: LB.shuffle([w, ...others]).map((x) => wordOpt(x, true)), answer: w.c, reveal: LB.card(w), say: w.c, sayAfter: w.c };
      } },
    { id: 'count', zh: '數一數', en: 'Let’s count', icon: '🔢', ask: ['有幾多個？', 'How many are there? Tap each one to count.'],
      setup: () => ({ next: bag([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) }),
      make: (g) => {
        const n = g.next(), e = LB.pick(THINGS);
        return { n, show: `<div class="things count" data-count>${Array.from({ length: n }, () => `<button type="button" aria-label="Count">${e}</button>`).join('')}</div>`, opts: numOpts(n, 1, 10), answer: String(n),
          reveal: sentence(many(n)[0], many(n)[1]) + (n === 2 ? '<p class="hint">When we count things, two is 兩 (loeng5), not 二.</p>' : ''), say: '有幾多個？', sayAfter: many(n)[0],
          after: null };
      } },
    { id: 'add', zh: '加數', en: 'Adding', icon: '➕', ask: ['加埋係幾多？', 'Put them together. How many?'],
      setup: () => ({}),
      make: () => {
        const a = LB.rnd(1, 9), b = LB.rnd(1, 10 - a), e = LB.pick(THINGS), q = `${NUM[a][0]}加${NUM[b][0]}等於幾多？`;
        return { a, b, show: `<div class="sum">${pile(e, a)}<b>+</b>${pile(e, b)}</div><p class="eq">${a} + ${b} = ?</p>`, opts: numOpts(a + b, 2, 10), answer: String(a + b),
          reveal: sentence(`${NUM[a][0]}加${NUM[b][0]}等於${NUM[a + b][0]}`, `${NUM[a][1]} gaa1 ${NUM[b][1]} dang2 jyu1 ${NUM[a + b][1]}`), say: q, sayAfter: `${NUM[a][0]}加${NUM[b][0]}等於${NUM[a + b][0]}` };
      } },
    { id: 'minus', zh: '減數', en: 'Taking away', icon: '➖', ask: ['淨返幾多？', 'Take some away. How many are left?'],
      setup: () => ({}),
      make: () => {
        const a = LB.rnd(2, 10), b = LB.rnd(1, a - 1), e = LB.pick(THINGS), q = `${NUM[a][0]}減${NUM[b][0]}等於幾多？`;
        return { a, b, show: `<div class="sum">${pile(e, a, b)}</div><p class="eq">${a} − ${b} = ?</p>`, opts: numOpts(a - b, 1, 10), answer: String(a - b),
          reveal: sentence(`${NUM[a][0]}減${NUM[b][0]}等於${NUM[a - b][0]}`, `${NUM[a][1]} gaam2 ${NUM[b][1]} dang2 jyu1 ${NUM[a - b][1]}`), say: q, sayAfter: `${NUM[a][0]}減${NUM[b][0]}等於${NUM[a - b][0]}` };
      } }
  ];
  LB.lesson = (id) => LB.LESSONS.find((l) => l.id === id);
  LB.ROUNDS = ROUNDS;

  const head = (L) => `<div class="bar-top"><a class="round" href="#/" aria-label="Home">⌂</a><h1><span lang="zh-HK">${L.zh}</span> <small>${L.icon} ${esc(L.en)}</small></h1></div>`;

  /* Cantonese has six tones: a chart to tap before the game. */
  const tones = (root, L, play) => {
    let set = 'ji';
    const draw = () => {
      root.innerHTML = head(L) + `<p class="center lead">Cantonese has six tones. The same sound can mean six different things! Tap each one to hear it.</p>
        <div class="toggles">${Object.keys(LB.TONE_SETS).map((k) => `<button type="button" data-set="${k}" aria-pressed="${k === set}">${k}</button>`).join('')}</div>
        <div class="tones">${LB.TONE_SETS[set].map((w, i) => { const t = w.j.slice(-1); return `<button type="button" class="tone" data-i="${i}">${contour(t)}<span class="pic" aria-hidden="true">${w.p}</span><span class="han" lang="zh-HK">${w.c}</span><span class="jp">${LB.jp(w.j)}</span><small>${esc(w.e)} · ${TONE_NAME[t]}</small></button>`; }).join('')}</div>
        <div class="center"><button type="button" class="go" data-play>Play the game ▶</button></div>`;
      root.querySelectorAll('[data-set]').forEach((b) => { b.onclick = () => { set = b.dataset.set; draw(); }; });
      root.querySelectorAll('.tone').forEach((b) => { b.onclick = () => { root.querySelectorAll('.tone').forEach((x) => x.classList.toggle('on', x === b)); LB.speak(LB.TONE_SETS[set][b.dataset.i].c); }; });
      root.querySelector('[data-play]').onclick = () => { LB.stopAll(); play(); };
    };
    draw();
  };

  /* One lesson game. */
  LB.lessonGame = (root, L) => {
    const { dots, baoSays, tell } = LB.ui, g = L.setup(); let round = 0, score = 0;
    const ask = () => { const q = LB.current = Object.assign(L.make(g), { first: true, solved: false, wrong: [] }); draw(q); if (q.say) LB.speak(q.say); };
    const draw = (q) => {
      root.innerHTML = head(L) + `<div class="prompt">${q.show}</div>${q.say ? '<div class="center"><button type="button" class="round hear big" data-say aria-label="Hear it again">🔊</button></div>' : ''}
        <div class="opts">${q.opts.map((o, k) => `<button type="button" class="opt ${q.solved && o.key === q.answer ? 'right' : ''} ${q.wrong.includes(k) ? 'wrong' : ''}" data-key="${esc(o.key)}" data-k="${k}" aria-label="${esc(o.label)}" ${q.solved || q.wrong.includes(k) ? 'disabled' : ''}>${o.html}</button>`).join('')}</div>
        <div class="reveal">${q.solved ? q.reveal : ''}</div>
        <div class="foot-row">${baoSays(L.ask[0], L.ask[1])}<button type="button" class="go" data-next ${q.solved ? '' : 'hidden'}>Next ▶</button></div>${dots(ROUNDS, round)}`;
      const $ = (s) => root.querySelector(s);
      if ($('[data-say]')) $('[data-say]').onclick = () => LB.speak(q.say);
      let counted = 0;
      root.querySelectorAll('[data-count] button').forEach((b) => { b.onclick = () => { if (b.classList.contains('on')) return; b.classList.add('on'); counted++; b.dataset.n = counted; LB.sound('pop'); LB.speak(NUM[Math.min(counted, 10)][0]); }; });
      root.querySelectorAll('.opt').forEach((b) => {
        b.onclick = () => {
          const k = +b.dataset.k;
          if (q.opts[k].key === q.answer) {
            q.solved = true; if (q.first) score++; LB.sound('good'); draw(q);
            const p = LB.pick(LB.PRAISE); tell(root, p[0], p[1]); LB.speak(q.sayAfter, { done: () => LB.speak(p[0]) }); if (q.after) q.after(root);
          } else {
            q.first = false; q.wrong.push(k); LB.sound('oops'); b.disabled = true; b.classList.add('wrong');
            tell(root, '再試吓', 'Try again!'); if (q.say) LB.speak(q.say);
          }
        };
      });
      $('[data-next]').onclick = () => { LB.stopAll(); round++; if (round < ROUNDS) ask(); else { LB.markLesson(L.id, score); LB.done(root, `${score} of ${ROUNDS} right on the first try.`, () => LB.lessonGame(root, L), ['#/', 'Home']); } };
    };
    ask();
  };

  LB.classroom = (root, id) => {
    const L = LB.lesson(id); if (!L) return false;
    if (L.intro) tones(root, L, () => LB.lessonGame(root, L)); else LB.lessonGame(root, L);
    return true;
  };
})(window.LB);
