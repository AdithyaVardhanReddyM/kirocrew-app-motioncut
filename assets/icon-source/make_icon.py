# Motioncut icon, v3: the sliced play button, with its back half built from timeline tracks.
# - back half: horizontal clips (with edit gaps), masked to the play triangle
# - playhead: a vertical line with a cap, standing in the cut
# - tip: solid, leaping forward past the playhead
# - motion: each track's tail dissolves into a Bayer pixel trail
BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

L, T, B, TIPX = 132, 104, 408, 402            # triangle: left x, top y, bottom y, tip x
CY = (T + B) / 2


def half_h(x):  # half height of the triangle at x
    return (B - T) / 2 * (TIPX - x) / (TIPX - L)


def icon(name, c, rows=7, gap=9, xp=290, shift=30, trail=120, edits=None, dx=0, round_w=26, cap=True, scale=1.0):
    bg, clip_a, clip_b, tip_c, head_c, trail_c = c
    span = B - T
    h = (span - (rows - 1) * gap) / rows
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">',
         f'<rect width="512" height="512" fill="{bg}"/>']
    tri = f'{L},{T} {L},{B} {TIPX},{CY}'
    o.append(f'<defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">'
             f'<rect width="512" height="512" fill="black"/>'
             f'<polygon points="{tri}" fill="white" stroke="white" stroke-width="{round_w}" stroke-linejoin="round"/>'
             f'<rect x="{xp}" y="0" width="512" height="512" fill="black"/></mask>'
             f'<mask id="t" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512">'
             f'<rect width="512" height="512" fill="black"/>'
             f'<polygon points="{tri}" fill="white" stroke="white" stroke-width="{round_w}" stroke-linejoin="round"/>'
             f'<rect x="0" y="0" width="{xp}" height="512" fill="black"/></mask></defs>')
    o.append(f'<g transform="translate({256 + dx} 270) scale({scale}) translate(-256 -256)">')
    edits = edits or {}
    tracks = []
    top = T - round_w / 2 + 2
    h = (B - T + round_w - 4 - (rows - 1) * gap) / rows
    for r in range(rows):
        y = top + r * (h + gap)
        tracks.append(y)
    # tracks (masked to the back half of the triangle)
    o.append('<g mask="url(#m)">')
    for r, y in enumerate(tracks):
        o.append(f'<rect x="{L - 40}" y="{y:.1f}" width="{xp - L + 40}" height="{h:.1f}" fill="{clip_a}"/>')
        for ex, tint in edits.get(r, []):
            o.append(f'<rect x="{ex}" y="{y:.1f}" width="{xp - ex}" height="{h:.1f}" fill="{clip_b if tint else clip_a}"/>')
            o.append(f'<rect x="{ex - 3}" y="{y:.1f}" width="6" height="{h:.1f}" fill="{bg}"/>')
    o.append('</g>')
    # pixel trail off each track's tail
    cell = h / 3
    for r, y in enumerate(tracks):
        mid = y + h / 2
        if abs(mid - CY) > (B - T) / 2 + round_w / 2 - 4:
            continue
        for j in range(3):
            yy = y + j * cell
            for i in range(1, int(trail / cell) + 1):
                x = L - round_w / 2 - i * cell + 1
                d = (1 - (i * cell) / trail) ** 1.35
                gx, gy = int(round(x / cell)) % 4, (r * 3 + j) % 4
                if d * 16 > BAYER[gy * 4 + gx] + 0.5:
                    tone = trail_c[0] if d > 0.62 else trail_c[1] if d > 0.32 else trail_c[2]
                    p = cell * 0.13
                    o.append(f'<rect x="{x + p:.1f}" y="{yy + p:.1f}" width="{cell - 2 * p:.1f}" height="{cell - 2 * p:.1f}" rx="{cell * 0.2:.1f}" fill="{tone}"/>')
    # the tip, leapt forward
    o.append(f'<g transform="translate({shift} 0)"><g mask="url(#t)"><rect width="512" height="512" fill="{tip_c}"/></g></g>')
    # the playhead in the cut
    px = xp + shift / 2
    o.append(f'<line x1="{px}" y1="{T - 26}" x2="{px}" y2="{B + 18}" stroke="{head_c}" stroke-width="7" stroke-linecap="round"/>')
    if cap:
        cy0 = T - 62
        o.append(f'<path d="M{px - 21} {cy0} h42 a8 8 0 0 1 8 8 v11 a8 8 0 0 1 -3 6.2 l-21 17 a8 8 0 0 1 -10 0 l-21 -17 a8 8 0 0 1 -3 -6.2 v-11 a8 8 0 0 1 8 -8 z" fill="{head_c}"/>')
    o.append('</g></svg>')
    open(name, 'w').write('\n'.join(o))


NIGHT = ("#170a3a", "#ffffff", "#d9c6ff", "#9046ff", "#ffffff", ["#e2d2ff", "#9c6bff", "#5b2bc4"])
PURPLE = ("#9046ff", "#ffffff", "#dcc8ff", "#2a0e6e", "#2a0e6e", ["#ffffff", "#dcc8ff", "#b892ff"])
LIGHT = ("#f4eeff", "#9046ff", "#b892ff", "#2a0e6e", "#2a0e6e", ["#9046ff", "#b892ff", "#dcc8ff"])
EDITS = {1: [(214, True)], 2: [(176, False)], 3: [(232, True)], 4: [(196, False)], 5: [(250, True)]}

if __name__ == '__main__':
    E5 = {1: [(214, True)], 3: [(188, False)]}
    for nm, c in (('night', NIGHT), ('purple', PURPLE), ('light', LIGHT)):
        icon(f'final-{nm}.svg', c, rows=5, gap=12, xp=270, shift=30, trail=124, edits=E5, dx=8, scale=0.9)
    print('ok')
