"""Forró da Garoa — pixel sprites (22x24). Renders a sheet + individual PNGs + JSON."""
import json
from PIL import Image, ImageDraw, ImageFont

W, H = 22, 24

BASE_PAL = {
    "O": "#2b1e3f",  # outline
    "S": "#f6c7a1",  # skin
    "s": "#d9a58a",  # skin shade / stubble
    "q": "#f19a8f",  # blush
    "m": "#8a2b3a",  # mouth
    "W": "#fff6e4",  # white
    "P": "#7d7189",  # pants
    "B": "#3b2b4a",  # shoes
}

BODY = [
    "......OOTTTTTTOO......",  # 12
    ".....OTTTTTTTTTTO.....",  # 13
    "....OTTTTTTTTTTTTO....",  # 14
    "....OTTTTTTTTTTTTO....",  # 15
    "...OSOTTTTTTTTTTOSO...",  # 16
    "...OSOTTTTTTTTTTOSO...",  # 17
    "....OOPPPPPPPPPPOO....",  # 18
    ".....OPPPPPPPPPPO.....",  # 19
    ".....OPPPPOOPPPPO.....",  # 20
    ".....OPPPO..OPPPO.....",  # 21
    "....OBBBBO..OBBBBO....",  # 22
    "....OOOOOO..OOOOOO....",  # 23
]


def grid_from(head, extra_rows=None):
    rows = list(head) + list(BODY)
    if extra_rows:
        for i, r in extra_rows.items():
            rows[i] = r
    for i, r in enumerate(rows):
        assert len(r) == W, (i, len(r), r)
    return [list(r) for r in rows]


def put(g, r, c, ch):
    if 0 <= r < H and 0 <= c < W:
        g[r][c] = ch


def ellipse(g, cy, cx, ry, rx, fill, edge="O"):
    for r in range(cy - ry - 1, cy + ry + 2):
        for c in range(cx - rx - 1, cx + rx + 2):
            d = ((r - cy) / (ry + 0.5)) ** 2 + ((c - cx) / (rx + 0.5)) ** 2
            if d <= 1:
                inner = ((r - cy) / (ry - 0.5)) ** 2 + ((c - cx) / (rx - 0.5)) ** 2
                put(g, r, c, fill if inner <= 1 else edge)


def line(g, pts, ch):
    for r, c in pts:
        put(g, r, c, ch)


def pattern(g, src, dst, fn):
    for r in range(H):
        for c in range(W):
            if g[r][c] == src and fn(r, c):
                g[r][c] = dst


# ---------------------------------------------------------------- 1. Violão
def violao():
    head = [
        "......OOOOOOOOOO......",
        "....OOHHHhhHHHHHOO....",
        "...OHHHhhHHHHHHHHHO...",
        "..OHHHhHHHHHHHHHHHHO..",
        "..OHHHHHHHHHHHHHHHHO..",
        "..OHHHSHHHSHHSHHHHHO..",
        "..OHHSSSHSSSSSHSSHHO..",
        "..OHHSSSSSSSSSSSSSHO..",
        "..OHHSOOSSSSSSOOSSHO..",
        ".OHHSqSSSSSSSSSSqSHHO.",
        ".OHHHSSSSSmmSSSSSSHHO.",
        ".OHHHOOSSSSSSSSOOHHHO.",
    ]
    g = grid_from(head, {
        12: ".OHHHOOTTTTTTTTOOHHHO.",
        13: ".OHHOTTTTTTTTTTTTOHHO.",
        14: "..OOOTTTTTTTTTTTTOOO..",
    })
    pattern(g, "T", "l", lambda r, c: (r * 3 + c * 2) % 5 == 0)
    # guitar body = union of two bouts, outlined
    def inside(r, c):
        return (((r - 19) / 3.2) ** 2 + ((c - 4) / 3.6) ** 2 < 1) or \
               (((r - 16.8) / 2.3) ** 2 + ((c - 7.6) / 2.6) ** 2 < 1)
    cells = {(r, c) for r in range(H) for c in range(W) if inside(r, c)}
    for r, c in cells:
        edge = any((r + dr, c + dc) not in cells for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        put(g, r, c, "O" if edge else ("g" if r >= 21 or c <= 1 else "G"))
    put(g, 18, 6, "O"); put(g, 18, 7, "O"); put(g, 19, 6, "O"); put(g, 19, 7, "O")  # soundhole
    for c in (3, 4, 5):
        put(g, 20, c, "N")  # bridge
    # neck + headstock (towards upper right)
    neck = [(16, 10), (16, 11), (15, 12), (15, 13), (15, 14), (14, 15), (14, 16), (13, 17), (13, 18)]
    for r, c in neck:
        put(g, r - 1, c, "O"); put(g, r + 1, c, "O")
    line(g, neck, "N")
    for r, c in [(12, 19), (12, 20), (13, 19), (13, 20)]:
        put(g, r, c, "K")
    for r, c in [(11, 19), (11, 20), (12, 21), (13, 21), (14, 19), (14, 20)]:
        put(g, r, c, "O")
    # hands: strumming on the body, fretting on the neck (+ scrunchie)
    put(g, 17, 9, "S"); put(g, 18, 9, "S"); put(g, 18, 10, "O")
    put(g, 14, 15, "S"); put(g, 15, 15, "S"); put(g, 16, 15, "k")
    return g, {
        "H": "#b04a28", "h": "#de8048", "T": "#c9935a", "l": "#4a2a1c",
        "G": "#f28c28", "g": "#c25a1a", "N": "#6b3a1f", "K": "#c8323a",
        "k": "#b0283a", "P": "#8a7f8f",
    }


# ---------------------------------------------------------------- 2. Triângulo
def triangulo():
    head = [
        "......OOOOOOOOOO......",
        "....OOHHHHHHHHHHOO....",
        "...OHHHHHHHHHHHHHHO...",
        "..OHHHHHHHHHHHHHHHHO..",
        "..OHHHHHHHHHHHHHHHHO..",
        "..OHHHHHHHHHHSSSHHHO..",
        "..OHHHHHHSSSSSSSSHHO..",
        "..OHHSSOSSSSSSOSSHHO..",
        "..OHHSSOSSSSSSOSSHHO..",
        ".OhHSqSSSSSSSSSSqSHhO.",
        ".OhHHSSSSOmmOSSSSSHhO.",
        ".OhhHOOSSSSSSSSOOHhhO.",
    ]
    g = grid_from(head, {
        12: ".OhhhOXXXXXXXXXXOhhhO.",
        13: ".OhhOXXxXXXXXxXXXOhhO.",
        14: "..OOOCXXXXXXXXXXCOOO..",
        15: "....OCCCCCXXXCCCCO....",
        16: "...OSOCCCcXxXCCCOSO...",
        17: "...OSOCCCcXXXCCCOSO...",
    })
    put(g, 10, 12, "V")  # lip piercing
    # mechas: hand-placed, following the side-swept fringe and framing the face
    for r in range(9, 14):
        for c in range(W):
            if g[r][c] == "h":
                g[r][c] = "H"
    streaks = {
        "p": [(1, 11), (2, 10), (3, 9), (4, 8), (4, 9), (5, 7), (6, 6),
              (7, 4), (8, 4), (9, 3), (10, 3), (11, 3), (12, 3), (12, 4), (13, 3), (12, 2)],
        "R": [(1, 14), (2, 14), (3, 15), (4, 15), (5, 16), (6, 17), (7, 18), (8, 18),
              (9, 19), (10, 19), (11, 18), (11, 19), (12, 18), (12, 19), (13, 18), (13, 19)],
        "x2": [(2, 6), (3, 5), (12, 17)],  # a few softer red hints
    }
    for r, c in streaks["p"]:
        if g[r][c] == "H":
            g[r][c] = "p"
    for r, c in streaks["R"]:
        if g[r][c] == "H":
            g[r][c] = "R"
    for r, c in streaks["x2"]:
        if g[r][c] == "H":
            g[r][c] = "r2"[0] if False else "Q"
    # girassol no cabelo (lado direito): starburst petals around a brown disc
    flower = {
        1: "y.Y.y",
        2: ".YYY.",
        3: "YYnYY",
        4: ".YYY.",
        5: "y.Y.y",
    }
    for r, row in flower.items():
        for i, ch in enumerate(row):
            if ch != ".":
                put(g, r, 14 + i, ch)
    for r, c in [(2, 15), (2, 17), (4, 15), (4, 17)]:
        put(g, r, c, "n")
    put(g, 3, 16, "N2"[0])
    pattern(g, "T", "C", lambda r, c: True)
    line(g, [(18, 12), (18, 13)], "O"); put(g, 18, 11, "X")
    # triangle (right hand)
    tri = [(15, 19), (16, 19), (16, 20), (17, 18), (17, 20), (18, 18), (18, 21),
           (19, 18), (19, 21), (20, 18), (20, 19), (20, 20), (20, 21)]
    line(g, tri, "V")
    put(g, 15, 18, "S"); put(g, 14, 18, "O"); put(g, 15, 20, "O")  # hand holding the triangle
    # beater (left hand)
    line(g, [(15, 3), (14, 2), (15, 2)], "v")
    return g, {
        "H": "#3b2418", "h": "#d8a25a", "p": "#f3ecd9", "R": "#c8323a", "Q": "#7a2a2e", "Y": "#ffcf2e", "y": "#e8961c", "n": "#7a4418", "N": "#3e2010", "C": "#b6e35a", "c": "#86b33a",
        "X": "#c0561f", "x": "#e8865c", "V": "#dfe3ec", "v": "#9aa2b4",
        "P": "#4a3b52",
    }


# ---------------------------------------------------------------- 3. Pandeiro
def pandeiro():
    head = [
        "......OOOOOOOOOO......",
        "....OORRRRRRRRRROO....",
        "...ORRRRRWWWWRRRRRO...",
        "..ORRRRRRWLLWRRRRRRO..",
        "..ORRRRRRRRRRRRRRRRO..",
        "..ODDDDDDDDDDDDDDDDO..",
        "..OHHSSSSSSSSSSSSHHO..",
        "..OHHSSOSSSSSSOSSHHO..",
        "..OHHSSOSSSSSSOSSHHO..",
        ".OHHSSSSSSSSSSSSSSHHO.",
        ".OHHSSSSMMMMMMSSSSHHO.",
        ".OHHHOOSSSmmSSSOOHHHO.",
    ]
    g = grid_from(head, {
        12: ".OHHHOOTtTTTTtTOOHHHO.",
        13: ".OhHOTTTtOOOOtTTTOHhO.",
        14: "..OOOTTTTTTTTTTTTOOO..",
    })
    put(g, 15, 13, "t"); put(g, 16, 13, "t"); put(g, 15, 14, "t")  # pocket
    # pandeiro, held low-left
    ellipse(g, 18, 7, 3, 4, "E")
    pattern(g, "E", "e", lambda r, c: (r - 18) ** 2 + (c - 7) ** 2 >= 7)
    for r, c in [(15, 5), (15, 9), (18, 3), (18, 11), (21, 5), (21, 9)]:
        put(g, r, c, "Y")
    for r, c in [(15, 7), (21, 7)]:
        put(g, r, c, "y")
    # hands
    put(g, 17, 11, "S"); put(g, 17, 12, "O"); put(g, 19, 3, "S"); put(g, 19, 2, "O")
    return g, {
        "R": "#d8333a", "D": "#9e1f2c", "E": "#5aa86a",
        "H": "#a8743e", "h": "#d6a35e", "M": "#7a4f2a",
        "T": "#7c8455", "t": "#5e6540", "P": "#5b5466",
        "e": "#cdb07c", "Y": "#e6c35e", "y": "#a5803a",
    } | {"E": "#e9d3a6"}, {"cap_logo": "#5aa86a"}


# ---------------------------------------------------------------- 4. Sanfona
def sanfona():
    head = [
        "......OO.OOOO.OO......",
        "....OOhHOHHhHOHhOO....",
        "...OHhHHHhHHHhHHHhO...",
        "..OHhHHhHHHhHHhHHhHO..",
        "..OHHhHHHhHHhHHHhHHO..",
        "..OHHhSSHHSSHHSShHHO..",
        "..OHHSSSSSSSSSSSSHHO..",
        "..OHHSSOSSSSSSOSSHHO..",
        "..OHSSSOSSSSSSOSSSHO..",
        "..OHSSSSSSSSSSSSSSHO..",
        "..OHsSSSSSmmSSSSSsHO..",
        "....OOssSSSSSSssOO....",
    ]
    g = grid_from(head)
    pattern(g, "T", "t", lambda r, c: (r * 2 + c * 3) % 4 == 0)
    # accordion
    for r in range(13, 21):
        for c in range(2, 20):
            edge = r in (13, 20) or c in (2, 19)
            if edge:
                ch = "O"
            elif c <= 5:
                ch = "a" if (r + c) % 3 == 0 else "A"
            elif c >= 16:
                ch = "W" if (r % 2 == 1 and c in (17, 18)) else "A"
            else:
                ch = "R" if c % 2 == 0 else "D"
            put(g, r, c, ch)
    for r in (14, 19):
        for c in range(6, 16):
            put(g, r, c, "A")
    for r in range(13, 21):
        put(g, r, 6, "O"); put(g, r, 15, "O")
    # straps & hands
    put(g, 12, 7, "O"); put(g, 12, 14, "O")
    for r in (16, 17):
        put(g, r, 1, "O"); put(g, r, 2, "S"); put(g, r, 19, "S"); put(g, r, 20, "O")
    put(g, 15, 2, "O"); put(g, 18, 2, "O"); put(g, 15, 19, "O"); put(g, 18, 19, "O")
    return g, {
        "H": "#2e2220", "h": "#57423b", "s": "#d6a594",
        "T": "#6c7690", "t": "#b6ab92",
        "A": "#1f6b5a", "a": "#4fc4a0", "R": "#c8323a", "D": "#7e1a26",
        "P": "#3f3a4f",
    }


# ---------------------------------------------------------------- Léo (violino)
def leo():
    head = [
        "......OOOOOOOOOO......",
        "....OOCCCCCcCCCCOO....",
        "...OCCCCCCCcCCCCCCO...",
        "..OCCCCCCCCcCCCCCCCO..",
        "..OCCCCCCCCcCCCCCCCO..",
        "..OddddddddddddddddO..",
        ".OOOddddddddddddddOOO.",
        ".OsOSSSOSSSSSSOSSSOsO.",
        "..OOSSSOSSSSSSOSSSOO..",
        "..OsSqSSSSSSSSSSqSsO..",
        "...OSSSSSOmmOSSSSSO...",
        "....OOSSSSSSSSSSOO....",
    ]
    g = grid_from(head)
    # violin under the chin, pointing to the right (hand-drawn overlay, cols 11-21)
    violin = {
        11: "..OOOOO....",
        12: ".OGGGGGOOOO",
        13: "OGGNNNNNNNK",
        14: "OGOGGOGOOSO",
        15: ".OgggggO.O.",
        16: "..OOOOO....",
    }
    for r, row in violin.items():
        for i, ch in enumerate(row):
            if ch != ".":
                put(g, r, 11 + i, ch)
    put(g, 12, 21, "O")
    # bow from the right hand across the strings
    bow = [(16, 5), (16, 6), (15, 7), (15, 8), (14, 9), (14, 10), (13, 11), (12, 12), (11, 13)]
    line(g, bow, "w")
    put(g, 17, 4, "S"); put(g, 17, 5, "b"); put(g, 16, 4, "O")
    return g, {
        "C": "#2f3e66", "c": "#4b5d8f", "d": "#1f2945", "T": "#3c6e71", "P": "#4b4f6a",
        "G": "#b5602a", "g": "#7d3b17", "N": "#2e1c14", "b": "#2b1e3f", "w": "#6b3f22", "K": "#7d3b17",
    }

# ---------------------------------------------------------------- Sombra (vilã)
def sombra():
    rows = [
        "......OOOOOOOOOO......",
        "....OOKKKKKKKKKKOO....",
        "...OKKKKKKKKKKKKKKO...",
        "..OKKkkKKKKKKKKKKKKO..",
        "..OKkKKKKKKKKKKKKKKO..",
        "..OKKKKKKKKKKKKKKKKO..",
        "..OKKKKKKKKKKKKKKKKO..",
        "..OKKKEEKKKKKKEEKKKO..",
        "..OKKKeEKKKKKKEeKKKO..",
        "..OKKKKKKKKKKKKKKKKO..",
        "..OKKKKEEEEEEEEKKKKO..",
        "..OKKKKKEKEEKEKKKKKO..",
        "...OKKKKKKKKKKKKKKO...",
        "..OKKKKKKKKKKKKKKKKO..",
        ".OKKOKKKKKKKKKKKKOKKO.",
        "OKKO.OKKKKKKKKKKO.OKKO",
        ".OO..OKKKKKKKKKKO..OO.",
        ".....OKKKKKKKKKKO.....",
        ".....OKKKkKKKKKKO.....",
        "....OKKKKKKKKKKKKO....",
        "...OKKKKKKKKKKKKKKO...",
        "...OKKKKKKKKKKKKKKO...",
        "...OKO.OKKO.OKKO.OKO..",
        "....O...OO...OO...O...",
    ]
    for i, r in enumerate(rows):
        assert len(r) == W, (i, len(r))
    return [list(r) for r in rows], {
        "O": "#150d24", "K": "#2e2147", "k": "#4b3a70", "E": "#ffcf2e", "e": "#ff8a3d",
    }


CHARS = [
    ("leo", "Rabeca", leo),
    ("clari", "Triângulo", triangulo),
    ("pandeiro", "Pandeiro", pandeiro),
    ("sanfona", "Sanfona", sanfona),
    ("sombra", "Sombra", sombra),
]

BG = "#f4ad92"


def render(g, pal, scale, bg=None):
    img = Image.new("RGBA", (W * scale, H * scale), bg or (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for r in range(H):
        for c in range(W):
            ch = g[r][c]
            if ch == ".":
                continue
            col = pal.get(ch)
            assert col, f"no color for {ch!r}"
            d.rectangle([c * scale, r * scale, (c + 1) * scale - 1, (r + 1) * scale - 1], fill=col)
    return img


def main():
    out = {}
    scale = 14
    pad = 40
    sheet = Image.new("RGB", (len(CHARS) * (W * scale + pad) + pad, H * scale + pad * 2 + 30), BG)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
    except Exception:
        font = ImageFont.load_default()
    sd = ImageDraw.Draw(sheet)
    for i, (key, label, fn) in enumerate(CHARS):
        res = fn()
        g, pal = res[0], {**BASE_PAL, **res[1]}
        if len(res) > 2:
            pal["L"] = res[2]["cap_logo"]
        img = render(g, pal, scale)
        x = pad + i * (W * scale + pad)
        sheet.paste(img, (x, pad), img)
        tw = sd.textlength(label, font=font)
        sd.text((x + (W * scale - tw) / 2, pad + H * scale + 8), label, fill="#2b1e3f", font=font)
        render(g, pal, 1).save(f"{key}_1x.png")
        render(g, pal, 10).save(f"{key}_10x.png")
        out[key] = {"label": label, "rows": ["".join(r) for r in g], "palette": pal}
    sheet.save("forro_da_garoa_sprites.png")
    json.dump(out, open("sprites.json", "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
