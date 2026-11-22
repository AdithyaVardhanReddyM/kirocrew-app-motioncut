# Store art for app.json (spec 07): hero 16:9 and detail hero 25:6, light and dark.
# Run from the repo root with Pillow installed (not a runtime dependency):
#   python assets/icon-source/make_store_art.py
# shortcut: plain generated art (icon + name + Bayer pixel field); swap for real
# captured screens once the owner has tested the app.
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
ROOT = Path(__file__).resolve().parents[2]
ICON = Image.open(ROOT / "assets/icon.png").convert("RGB")
FONT = ROOT / "fonts/Urbanist/Urbanist.woff2"
THEMES = {
    "light": {"bg": (246, 243, 255), "text": (33, 16, 77), "muted": (92, 80, 130),
              "dots": [(221, 208, 255), (196, 172, 255), (160, 120, 255)]},
    "dark": {"bg": (24, 16, 48), "text": (246, 243, 255), "muted": (190, 178, 230),
             "dots": [(52, 34, 104), (84, 52, 170), (139, 69, 255)]},
}
TAG = "Videos made in chat, fixed by hand."


def font(size: int) -> ImageFont.ImageFont:
    try:
        f = ImageFont.truetype(str(FONT), size)
        f.set_variation_by_axes([800])
        return f
    except Exception:  # noqa: BLE001 - no woff2 support: fall back to the default face
        return ImageFont.load_default(size)


def art(w: int, h: int, theme: str, icon_px: int) -> Image.Image:
    t = THEMES[theme]
    img = Image.new("RGB", (w, h), t["bg"])
    d = ImageDraw.Draw(img)
    cell = 12
    for gy in range(0, h, cell):
        for gx in range(int(w * 0.55), w, cell):
            ramp = (gx - w * 0.55) / (w * 0.45)  # 0 -> 1 toward the right edge
            level = BAYER[(gy // cell % 4) * 4 + gx // cell % 4] / 16
            if level < ramp * 0.9:
                shade = t["dots"][min(2, int(ramp * 3))]
                d.rectangle([gx, gy, gx + cell - 4, gy + cell - 4], fill=shade)
    pad = (h - icon_px) // 2
    left = min(pad, 60)
    icon = ICON.resize((icon_px, icon_px), Image.LANCZOS)
    m = Image.new("L", (icon_px, icon_px), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, icon_px, icon_px], radius=icon_px // 5, fill=255)
    img.paste(icon, (left, pad), m)
    x = left * 2 + icon_px
    big = font(int(h * (0.13 if h > 400 else 0.26)))
    small = font(int(h * (0.045 if h > 400 else 0.09)))
    d.text((x, h // 2), "Motioncut", font=big, fill=t["text"], anchor="ls")
    d.text((x, h // 2 + int(h * 0.05)), TAG, font=small, fill=t["muted"], anchor="lt")
    return img


for theme in THEMES:
    art(1200, 675, theme, 260).save(ROOT / f"assets/hero-{theme}.png", optimize=True)
    art(1200, 288, theme, 192).save(ROOT / f"assets/hero-detail-{theme}.png", optimize=True)
