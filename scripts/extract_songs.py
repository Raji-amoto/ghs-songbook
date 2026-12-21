import pdfplumber, re, json, sys
PDF = sys.argv[1]
FIRST, LAST = 3, 191   # PDF pages that carry printed pages 5 to 193
CATS = ["ADMONITION","ADORATION","ASSURANCE & CONFIDENCE","BLOOD OF JESUS","CHRISTIAN LIFE",
 "CHRISTIAN SERVICE & REWARD","CHRIST OUR SAVIOUR","COMMITMENT & CONSECRATION","CONFLICT & VICTORY",
 "DIVINE HEALING","EVANGELISM","GRACE & FORGIVENESS","HEAVEN","HOLY SPIRIT","INVITATION","PRAYER",
 "RAPTURE","SANCTIFICATION","SPECIAL OCCASION","THE LORD'S LOVE & CARE","WARNING & JUDGMENT",
 "SUPPLEMENTARY HYMNS & SONGS"]
def norm(s): return re.sub(r"\s+"," ",s.replace("\u2019","'").replace("\u2018","'")).strip().upper()
CATSET = set(CATS)
songs, cur, cat = [], None, None
combined = False
log = []
with pdfplumber.open(PDF) as pdf:
    for pn in range(FIRST, LAST+1):
        lines = [l for l in pdf.pages[pn-1].extract_text_lines() if l['text'].strip()]
        i = 0
        while i < len(lines):
            l = lines[i]; t = l['text'].strip(); x = l['x0']
            if "/" in t and l["top"] < 200 and norm(t.split("/")[0]) in CATSET:
                cat = next(c for c in CATSET if c == norm(t.split("/")[0])); combined = True; i += 1; continue
            if re.fullmatch(r"\d{1,3}", t) and x > 250:
                i += 1; continue
            nxt = lines[i+1] if i+1 < len(lines) else None
            if norm(t) in CATSET and l["top"] < 200:
                cat = next(c for c in CATSET if c == norm(t)); i += 1; continue
            one = re.match(r"^(\d{1,3})\s+([^\d\s].*)$", t)
            if one and x < 180 and not re.search(r"[a-z]", one.group(2)):
                cur = {"number": int(one.group(1)), "title": one.group(2).strip(), "category": cat, "page": pn+2, "_items": []}
                songs.append(cur); i += 1; continue
            if re.fullmatch(r"\d{1,3}", t) and x < 180:
                if nxt is None or (l['top'] > 700):          # printed page number
                    i += 1; continue
                # song header: number line, then title line(s) at the chorus indent
                title = []
                j = i+1
                while j < len(lines) and not re.match(r"^\d+\.\s", lines[j]['text']) and abs(lines[j]['top']-lines[i]['top']) < 40 and len(title) < 3:
                    title.append(lines[j]['text'].strip()); j += 1
                cur = {"number": int(t), "title": " ".join(title), "category": cat, "page": pn+2, "_items": []}
                songs.append(cur); i = j; continue
            if cur is None: i += 1; continue
            vm = re.match(r"^(\d{1,2})\.?\s+(.*)$", t)
            if x < 180 and vm:
                cur["_items"].append(["verse", vm.group(2)]); i += 1; continue
            kind = "chorus" if x > 205 else "verse"
            items = cur["_items"]
            if not items:
                items.append([kind, t]); log.append((cur["number"], "text before verse 1"))
            elif items[-1][0] == kind and not (kind == "verse" and False):
                items[-1][1] += "\n" + t
            else:
                items.append([kind, t])
            i += 1
out = []
for s in songs:
    seq = s.pop("_items")
    verses, choruses, order = [], [], []
    for kind, text in seq:
        if kind == "verse":
            verses.append(text); order.append("v")
        else:
            if text not in choruses: choruses.append(text)
            order.append("c")
    s["verses"] = verses
    s["chorus"] = choruses[0] if choruses else None
    s["chorusRepeats"] = bool(choruses)
    s["_order"] = "".join(order)
    s["_choruses"] = len(choruses)
    out.append(s)
json.dump(out, open("src/data/songs.raw.json","w"), ensure_ascii=False, indent=1)
print(len(out), "songs;", len(log), "log entries")
