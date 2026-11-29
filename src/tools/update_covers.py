"""update_covers.py - covers for the vote page from the pictures students paste into the sheet
"ตารางแบ่งกลุ่ม DesignJam2026.xlsx" (read only). Koh 14:24: a new picture = a new file in covers/ + push.

USAGE  python3 update_covers.py <covers dir> [--xlsx file] [--fix HASH=ID ...] [--write]
  without --write: prints every picture, writes <covers dir>/_board.png, changes nothing
  --write: writes covers/<id>.jpg for every picture whose id is known, and remembers it in covers/_sources.json

A picture's id comes from _sources.json (pictures already checked by eye) or else from the row it is anchored on
(the group block of that row). Pictures in the sheet are often anchored one row into the next group, so a NEW
picture is printed as NEW and must be checked on the board; --fix HASH=ID sets its id by hand.
Needs Pillow + openpyxl. The download link is the file's public link (no sign-in).
"""
import argparse, hashlib, io, json, os, re, sys, urllib.request, zipfile
from PIL import Image, ImageDraw, ImageOps, ImageStat
import openpyxl

FILE_ID = "1-hETgGeg558UQhbKoTdnvMY8nSloeQmC"
URL = "https://drive.usercontent.google.com/download?id=%s&export=download&confirm=t" % FILE_ID
SIZE = (378, 300)  # the itch.io cover shape 630 x 500
SHEETS = (("GAME", "G", "drawing1"), ("Animation", "A", "drawing2"))


def frame(im):
    """the frame with the most detail (a GIF often starts on a black title frame)"""
    best = (-1.0, 0)
    for i in range(0, getattr(im, "n_frames", 1), 3):
        im.seek(i)
        best = max(best, (sum(ImageStat.Stat(im.convert("RGB")).stddev), i))
    im.seek(best[1])
    return im.convert("RGB")


def blocks(data):
    wb = openpyxl.load_workbook(io.BytesIO(data))
    out = {}
    for name, kind, drawing in SHEETS:
        ws = wb[name]
        out[drawing] = [(r, kind + str(int(ws.cell(r, 1).value))) for r in range(3, ws.max_row + 1)
                        if isinstance(ws.cell(r, 1).value, (int, float))]
    return out


def pictures(data):
    z = zipfile.ZipFile(io.BytesIO(data))
    groups = blocks(data)
    for _, _, drawing in SHEETS:
        rels_path = "xl/drawings/_rels/%s.xml.rels" % drawing
        if rels_path not in z.namelist():
            continue
        rels = dict(re.findall(r'Id="([^"]+)" Type="[^"]*image" Target="../media/([^"]+)"', z.read(rels_path).decode()))
        xml = z.read("xl/drawings/%s.xml" % drawing).decode()
        for a in re.findall(r"<xdr:(?:oneCellAnchor|twoCellAnchor)[\s\S]*?</xdr:(?:oneCellAnchor|twoCellAnchor)>", xml):
            emb = re.search(r'r:embed="([^"]+)"', a)
            if not emb:
                continue
            row = int(re.search(r"<xdr:from><xdr:col>\d+</xdr:col>[\s\S]*?<xdr:row>(\d+)</xdr:row>", a).group(1)) + 1
            blob = z.read("xl/media/" + rels[emb.group(1)])
            by_row = [g for start, g in groups[drawing] if start <= row]
            yield hashlib.md5(blob).hexdigest()[:12], blob, row, by_row[-1] if by_row else "?"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("covers")
    ap.add_argument("--xlsx")
    ap.add_argument("--fix", nargs="*", default=[])
    ap.add_argument("--write", action="store_true")
    o = ap.parse_args()
    data = open(o.xlsx, "rb").read() if o.xlsx else urllib.request.urlopen(URL, timeout=120).read()
    src_path = os.path.join(o.covers, "_sources.json")
    known = json.load(open(src_path)) if os.path.exists(src_path) else {}
    fixes = dict(f.split("=", 1) for f in o.fix)
    rows, seen = [], set()
    for h, blob, row, guess in pictures(data):
        cid = fixes.get(h) or known.get(h)
        rows.append((h, blob, row, cid or guess, "ok" if cid else "NEW"))
    board = Image.new("RGB", (4 * 200, ((len(rows) + 3) // 4) * 186), (22, 24, 28))
    d = ImageDraw.Draw(board)
    for i, (h, blob, row, cid, state) in enumerate(rows):
        im = ImageOps.fit(frame(Image.open(io.BytesIO(blob))), (190, 151))
        x, y = (i % 4) * 200 + 5, (i // 4) * 186 + 5
        board.paste(im, (x, y))
        d.text((x, y + 156), "%s %s row %d %s" % (cid, state, row, h), fill=(255, 90, 90) if state == "NEW" else (230, 230, 230))
        print("%-4s %-3s row %3d  %s" % (cid, state, row, h))
    board.save(os.path.join(o.covers, "_board.png"))
    if not o.write:
        print("board: %s (nothing written; check NEW pictures, then --write [--fix HASH=ID])" % os.path.join(o.covers, "_board.png"))
        return
    # a still picture beats a GIF of the same entry (the GIF is usually a gameplay clip)
    for h, blob, row, cid, state in sorted(rows, key=lambda r: (r[1][:4] == b"GIF8", r[2])):
        if cid == "?":
            continue
        if cid in seen:
            known[h] = cid  # an extra picture of an entry (a GIF clip): remembered, not used
            continue
        seen.add(cid)
        img = ImageOps.fit(frame(Image.open(io.BytesIO(blob))), SIZE, Image.LANCZOS)
        img.save(os.path.join(o.covers, cid + ".jpg"), "JPEG", quality=80, optimize=True)
        known[h] = cid
    json.dump(known, open(src_path, "w"), indent=1, sort_keys=True)
    ids = sorted(f[:-4] for f in os.listdir(o.covers) if f.endswith(".jpg"))
    with open(os.path.join(o.covers, "index.js"), "w") as f:  # the page asks only for covers listed here
        f.write("window.ZG_COVERS = %s;\n" % json.dumps(ids))
    print("written:", " ".join(sorted(seen)))


if __name__ == "__main__":
    sys.exit(main())
