"""Downloads stroke-order data for every character in js/content.js and js/classroom.js, and saves it in js/strokes.js.

Run after adding words:  python3 tools/fetch_strokes.py
The data comes from the hanzi-writer-data package (Arphic Public License, see js/vendor/).
Characters it does not have are listed at the end; words using them are left out of Write.
"""
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

VERSION = "2.0.1"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORD = re.compile(r"\['([^'\]]+)', '[a-z1-6 ]+', ")
HAN = re.compile(r"[㐀-鿿\U00020000-\U0002ffff]")


def read(name):
    with open(os.path.join(ROOT, "js", name), encoding="utf-8") as f:
        return f.read()


def topics():
    """The words of each topic in js/content.js, in order."""
    return [WORD.findall(chunk) for chunk in read("content.js").split("topic('")[1:]]


def pictures():
    """The characters of the Classroom's picture lesson."""
    text = read("classroom.js")
    part = text[text.index("LB.PICTURES = ["):text.index("].map(word)")]
    return WORD.findall(part)


def fetch(c):
    url = f"https://cdn.jsdelivr.net/npm/hanzi-writer-data@{VERSION}/{urllib.parse.quote(c)}.json"
    try:
        with urllib.request.urlopen(url, timeout=20) as r:
            d = json.load(r)
    except urllib.error.HTTPError as e:
        if e.code == 404:
            return None
        raise
    if not (isinstance(d.get("strokes"), list) and isinstance(d.get("medians"), list) and len(d["strokes"]) == len(d["medians"])):
        raise ValueError(f"unexpected data for {c}")
    return {"strokes": d["strokes"], "medians": d["medians"], "radStrokes": d.get("radStrokes", [])}


def main():
    cache, missing, few, data = {}, [], [], {}

    def has(c):
        if c not in cache and c not in missing:
            d = fetch(c)
            if d:
                cache[c] = d
            else:
                missing.append(c)
            print(f"\r{len(cache)} characters checked", end="", flush=True)
        return c in cache

    def keep(w):
        for c in HAN.findall(w):
            data[c] = cache[c]

    for words in topics():
        # Same rule as LB.writeList in js/core.js: shortest words first, keeping their order, up to 5.
        picked = []
        for w in sorted(words, key=len):
            if all(has(c) for c in HAN.findall(w)):
                picked.append(w)
                keep(w)
            if len(picked) == 5:
                break
        if len(picked) < 4:
            few.append(words[0])
    for w in pictures():
        if all(has(c) for c in HAN.findall(w)):
            keep(w)
    print()
    body = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(ROOT, "js", "strokes.js"), "w", encoding="utf-8") as f:
        f.write("/* Stroke order data made by tools/fetch_strokes.py from hanzi-writer-data " + VERSION + " (Arphic Public License). Do not edit. */\n")
        f.write("window.LB.strokes = " + body + ";\n")
    print(f"Saved {len(data)} characters to js/strokes.js.")
    if missing:
        print("No stroke data for: " + " ".join(missing) + ". Words with these cannot be written.")
    if few:
        print("Fewer than 4 words to write in the topics starting with: " + " ".join(few))
    return 0


if __name__ == "__main__":
    sys.exit(main())
