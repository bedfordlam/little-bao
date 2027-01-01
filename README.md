# Little Bao 包仔學廣東話

A Cantonese app for young children. Little Bao, a steamed bun, says each word, and children look, listen, say and write.

- **Topics:** 49 topics on 8 shelves: First steps, All about me, At home, Let’s eat, Out and about, Animals and nature, Hong Kong 香港地 (dim sum, street food, cha chaan teng, places and festivals) and Concepts (colours, shapes, opposites, time, big numbers, counting words and more). Each has 8 to 12 words.
- **Look 認字:** flashcards with a picture, the characters, jyutping with coloured tone numbers, and English. Auto play and slow speech.
- **Listen 聽吓:** hear a word, then tap its picture or its characters. Wrong taps just try again.
- **Say 講吓:** hear Bao, record yourself and hear it played back. Nothing is saved or sent.
- **Write 寫吓:** Bao first draws each character stroke by stroke, with a numbered stroke-order strip that follows along. Then the child traces it, with hints. Tap the box to skip the demo.
- **Classroom 課室:** five lessons. Picture characters (象形字), the six tones with a tap-to-hear chart, counting (with 兩個, not 二個), adding and taking away up to 10.
- **Profiles A and H:** each child picks their letter when the app opens and has their own progress and settings. Tap the letter on the home page to switch.
- **Weekly True Light Exam 每週默書 (H only):** a grown-up types or pastes the week’s homework words. Little Bao fills in jyutping, English and a picture for words it knows, and the rest can be added by hand. H then practises the words with Look, Listen, Say and Write, and takes a practice test: Bao says each word and H writes it from memory with no outline. After 3 misses on a stroke, or with 🙋, Bao helps, and that word goes on the “practise again” list. Older weeks stay available.
- **Sync between devices (optional):** keeps both children’s progress and the weekly words the same on every phone and tablet, using a secret gist on your GitHub account. See below.
- **For grown-ups:** voice picker, settings (jyutping, English, slow voice), progress for each child, the weekly exam results, sync, and a backup file.

No accounts, no payments, no ads. Progress stays in the browser unless you turn on sync. The only download is the stroke order for new characters in the weekly words. It comes from cdn.jsdelivr.net once and is then kept on the device. Voices marked “uses the internet” send the words being spoken to the browser’s maker, such as Google.

## Run it

Double-click `index.html`. There is nothing to install.

To share your copy with a tablet on the same Wi-Fi, run `python3 serve.py` and open the address it prints. Browsers only allow the microphone on secure pages, so on the tablet Say shows an “I said it” button instead of recording. To record on a tablet, put the folder on GitHub Pages or another https site.

The voice comes from the device, so it needs a Cantonese voice. If there is none, the app says so and the grown-ups page explains how to add one on Android, iPad and Mac.

## Sync between devices

Sync is free and needs no server. On the grown-ups page, follow the link to make a GitHub token with only the **gist** permission, then paste the token and press **Turn on sync**. Do the same on each device, with the same token or another one. The first device makes a secret gist called “Little Bao progress” (`little-bao.json`), and the others find it. If Heron Trail or Otter Cove on the same site already has a token saved, the grown-ups page offers to use that one.

- What syncs: each child’s scores, days played, the weekly words, deleted weeks and erases. Settings (voice, jyutping, English and so on) stay on each device.
- How devices merge: the best score wins, all days played are kept, and the most recent edit of each week wins. A week deleted on one device stays deleted, and “Erase” clears that child on every device. Playing offline is fine: it catches up next time.
- When it syncs: when the app opens, when it comes back on screen, and a few seconds after progress changes.
- Privacy: the token stays in that browser and is only sent to api.github.com. Secret gists are not listed anywhere, but anyone with the gist’s link can read it. It holds only the A and H progress and the weekly words.

The code is in `js/sync.js`, and the merge is `LB.absorb` in `js/core.js`. The gist file can also be opened as a backup.

## Change it

Profiles are at the top of `js/core.js` (`LB.PROFILES`): change a letter or colour there, or set `exam: true` to give another child the weekly exam. The weekly exam is in `js/exam.js`.

Words are in `js/content.js`. Each word is `[characters, jyutping, English, emoji]`. After adding new characters, run:

```
python3 tools/fetch_strokes.py
```

It downloads stroke order for the characters that Write and the Classroom use into `js/strokes.js`. Words with characters it cannot find (such as 攰 and 櫈) are left out of Write.

Then run `python3 serve.py` and open `http://localhost:8000/tests/`. It should say PASS. The tests check every word's jyutping, then play every activity and lesson, including tracing real strokes, and run sync against a pretend GitHub. They take about a minute, because they wait for Bao's stroke demos. They only run on your own computer, never on the live site, because they change saved progress while they run (and put it back afterwards).

## Sources

- Stroke order: [Hanzi Writer](https://hanziwriter.org) 3.7.3 (MIT licence) and hanzi-writer-data 2.0.1, based on Make Me a Hanzi and Arphic fonts (Arphic Public License). Licences are in `js/vendor/`.
- Words, jyutping, the Little Bao character and the design were made for this app. Pictures are the device's emoji.
