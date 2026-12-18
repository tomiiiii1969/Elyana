rows = """\
··C··N·C·······M··
SLOWPOKE··B····O··
T·H··V·N·KARENINA·
G·E··I·T··R····T··
E·N··E·A··B·PATRIA
R····M·U··A····E··
M····B·RIVAL···A··
A····R·O··Z····L··
I····E···FUTURO···
N·········L·······""".split("\n")
R, Cn = len(rows), len(rows[0])
L = lambda r, c: 0 <= r < R and 0 <= c < Cn and rows[r][c] != "·"
starts = []
for r in range(R):
    for c in range(Cn):
        if not L(r, c): continue
        if not L(r, c-1) and L(r, c+1):
            w = ""; k = c
            while L(r, k): w += rows[r][k]; k += 1
            starts.append(("h", r, c, w))
        if not L(r-1, c) and L(r+1, c):
            w = ""; k = r
            while L(k, c): w += rows[k][c]; k += 1
            starts.append(("v", r, c, w))
# Each direction has its own numbering: horizontals top to bottom, verticals left to right.
H_ = sorted([s for s in starts if s[0] == "h"], key=lambda s: (s[1], s[2]))
V_ = sorted([s for s in starts if s[0] == "v"], key=lambda s: (s[2], s[1]))
across = [(i + 1, s[3]) for i, s in enumerate(H_)]
down = [(i + 1, s[3]) for i, s in enumerate(V_)]
labels = {}
for i, s in enumerate(H_): labels.setdefault((s[1], s[2]), []).append((i + 1, "→"))
for i, s in enumerate(V_): labels.setdefault((s[1], s[2]), []).append((i + 1, "↓"))
num = {}
for k, v in labels.items():
    nums = set(x[0] for x in v)
    num[k] = str(v[0][0]) if len(nums) == 1 and len(v) > 1 else " ".join(f"{a}{b}" for a, b in v)
print("across", across); print("down", down)

def page(sol):
    cells = ""
    for r in range(R):
        for c in range(Cn):
            if not L(r, c): continue
            cells += f'<div class="cell" style="grid-row:{r+1};grid-column:{c+1}">' + (f'<i>{num[(r,c)]}</i>' if (r,c) in num else "") + (f'<b>{rows[r][c]}</b>' if sol else "") + '</div>'
    def lst(items):
        return "".join(f'<li><span class="n">{k}</span><span class="q">{w if sol else ""}</span><span class="len">({len(w)})</span></li>' for k, w in items)
    return f"""<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Hanken+Grotesk:wght@600;800&family=Nanum+Pen+Script&display=swap" rel="stylesheet">
<style>
@page {{ size: letter; margin: 0; }}
* {{ box-sizing: border-box; }}
body {{ margin: 0; width: 8.5in; height: 11in; background: #FAF6F1; color: #0D1114; font-family: "Hanken Grotesk", sans-serif; padding: .6in .6in .5in; position: relative; overflow: hidden; }}
h1 {{ font: 400 64px/.9 "Instrument Serif", serif; margin: 0; letter-spacing: -.02em; }}
h1 em {{ font-style: italic; }}
.pre {{ font: 400 30px/1 "Nanum Pen Script", cursive; color: #2E2B36; margin-bottom: 6px; }}
.wash {{ position: absolute; z-index: -1; left: .45in; top: .78in; width: 3.6in; height: .55in; background: #F7C531; opacity: .75; border-radius: 40% 60% 55% 45% / 60% 40% 60% 40%; filter: blur(.6px); transform: rotate(-1.5deg); }}
.grid {{ display: grid; grid-template-columns: repeat({Cn}, 1fr); grid-template-rows: repeat({R}, auto); gap: 0; margin: .42in 0 .38in; width: 100%; }}
.cell {{ aspect-ratio: 1; border: 2px solid #0D1114; margin: -1px; background: #fff; position: relative; }}
.cell i {{ position: absolute; left: 3px; top: 1px; font: 800 9.5px/1 "Hanken Grotesk", sans-serif; font-style: normal; }}
.cell b {{ position: absolute; inset: 0; display: grid; place-items: center; font: 400 26px/1 "Nanum Pen Script", cursive; color: #E2543B; padding-top: 4px; }}
.cols {{ display: grid; grid-template-columns: 1fr 1fr; gap: .4in; }}
h2 {{ font: 400 30px/1 "Instrument Serif", serif; font-style: italic; margin: 0 0 10px; display: flex; align-items: center; gap: 10px; }}
h2 span {{ font: 800 10px/1 "Hanken Grotesk"; letter-spacing: .12em; text-transform: uppercase; font-style: normal; border: 2px solid #0D1114; border-radius: 99px; padding: 4px 8px; }}
ol {{ list-style: none; margin: 0; padding: 0; display: grid; gap: 9px; }}
li {{ display: grid; grid-template-columns: 26px 1fr auto; align-items: end; gap: 8px; font-size: 13px; }}
.n {{ width: 22px; height: 22px; border-radius: 50%; background: #0D1114; color: #FAF6F1; display: grid; place-items: center; font: 800 10px/1 "Hanken Grotesk"; }}
.q {{ border-bottom: 1.5px solid #9CC3F0; min-height: 22px; font: 400 22px/1 "Nanum Pen Script", cursive; color: #E2543B; }}
.len {{ font: 400 20px/1 "Nanum Pen Script", cursive; color: #2E2B36; }}
.foot {{ position: absolute; left: .6in; right: .6in; bottom: .45in; display: flex; justify-content: space-between; font: 400 24px/1 "Nanum Pen Script", cursive; color: #2E2B36; }}
.star {{ position: absolute; right: .7in; top: .55in; width: 70px; }}
</style></head><body>
<div class="wash"></div>
<div class="pre">{'solución' if sol else 'para resolver con calma'}</div>
<h1>El <em>crucigrama</em></h1>
<svg class="star" viewBox="0 0 60 60"><path d="M30 6 L36 23 L54 23 L40 34 L45 52 L30 41 L15 52 L20 34 L6 23 L24 23Z" fill="#FF8A73" opacity=".85" transform="translate(2 3)"/><path d="M30 6 L36 23 L54 23 L40 34 L45 52 L30 41 L15 52 L20 34 L6 23 L24 23Z" fill="none" stroke="#2E2B36" stroke-width="1.8" stroke-linejoin="round"/></svg>
<div class="grid">{cells}</div>
<div class="cols">
<div><h2>Horizontales <span>{len(across)}</span></h2><ol>{lst(across)}</ol></div>
<div><h2>Verticales <span>{len(down)}</span></h2><ol>{lst(down)}</ol></div>
</div>
<div class="foot"><span>la 1 horizontal abre la puerta</span><span>diciembre 2026</span></div>
</body></html>"""
open("crucigrama.html", "w").write(page(False))
open("crucigrama-solucion.html", "w").write(page(True))
