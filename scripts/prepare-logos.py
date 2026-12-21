from PIL import Image
from pathlib import Path

brand = Path(__file__).resolve().parents[1] / "public" / "brand"
src_white_bg = Image.open(brand / "logo-dark.png").convert("RGBA")
src_keyed = Image.open(brand / "logo-light.png").convert("RGBA")


def is_gold(r: int, g: int, b: int) -> bool:
    # Keep metallic gold, including highlights and shaded fork tines.
    return r >= 120 and g >= 55 and b <= 140 and r > g >= b and (r - b) >= 40


def knock_white(im: Image.Image) -> Image.Image:
    px = im.load()
    out = im.copy()
    opx = out.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            mn = min(r, g, b)
            mx = max(r, g, b)
            if mn >= 242 and mx >= 248:
                opx[x, y] = (r, g, b, 0)
            elif mn >= 220 and (mx - mn) < 28:
                fade = int(max(0, min(255, (242 - mn) * 12)))
                opx[x, y] = (r, g, b, min(a, fade))
    return out


def to_on_dark(im: Image.Image) -> Image.Image:
    px = im.load()
    w, h = im.size
    out = Image.new("RGBA", (w, h))
    opx = out.load()
    cream = (245, 235, 221)
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 8:
                opx[x, y] = (0, 0, 0, 0)
                continue
            if is_gold(r, g, b):
                opx[x, y] = (r, g, b, a)
                continue
            lum = (r + g + b) / 3.0
            # Lift only the brown letterforms; keep anti-aliased edges soft.
            t = max(0.0, min(1.0, (140.0 - lum) / 140.0))
            cr = int(r + (cream[0] - r) * (0.55 + 0.45 * t))
            cg = int(g + (cream[1] - g) * (0.55 + 0.45 * t))
            cb = int(b + (cream[2] - b) * (0.55 + 0.45 * t))
            opx[x, y] = (min(255, cr), min(255, cg), min(255, cb), a)
    return out


def stats(path: Path) -> None:
    im = Image.open(path).convert("RGBA")
    print(path.name, im.size, "alpha", im.getextrema()[3], "corner", im.getpixel((2, 2)))


def main() -> None:
    # Keep original opaque files untouched by writing new variant names.
    on_light = knock_white(src_white_bg)
    on_light.save(brand / "logo-on-light.png")

    # Same official drawing as the light lockup; only ink color is lifted for contrast.
    on_dark = to_on_dark(on_light)
    on_dark.save(brand / "logo-on-dark.png")

    for name in [
        "logo-light.png",
        "logo-dark.png",
        "logo-on-light.png",
        "logo-on-dark.png",
    ]:
        stats(brand / name)


if __name__ == "__main__":
    main()
