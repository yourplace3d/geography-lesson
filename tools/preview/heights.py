"""
Ground heights at named points, and the lowest and highest ground of a square, from the terrain tiles
the app uses (zoom 14, the app's finest), to check what a stop says against what the model will show:
which hill is higher, how far a rock rises above its surroundings, where the highest point of a
square is. Plain Python, nothing to install; tiles are kept in the cache folder.

  python3 -I tools/preview/heights.py <cache folder> [--square <lat>,<lon>,<metres>] Name=<lat>,<lon> ...

e.g. ... /tmp/terrain --square 37.973,23.7275,2000 Parthenon=37.97153,23.72656 Pnyx=37.97167,23.71944

The model samples the same tiles on its own grid, so its numbers can differ by a metre or two.
"""
import math
import os
import struct
import sys
import urllib.request
import zlib

Z = 14
M_LAT = 111_132.0

if len(sys.argv) < 3:
    sys.exit(__doc__)
CACHE = sys.argv[1]
os.makedirs(CACHE, exist_ok=True)


def m_lon(lat):
    return 111_320.0 * math.cos(math.radians(lat))


def fetch(x, y):
    path = os.path.join(CACHE, f"{Z}-{x}-{y}.png")
    if not os.path.exists(path):
        with urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png", timeout=30) as r:
            data = r.read()
        with open(path, "wb") as f:
            f.write(data)
    with open(path, "rb") as f:
        return f.read()


def decode_png(data):
    """An 8-bit RGB or RGBA PNG, not interlaced, as the terrain tiles are."""
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    pos, idat, w, h, kind = 8, b"", 0, 0, 2
    while pos < len(data):
        length, typ = struct.unpack(">I4s", data[pos:pos + 8])
        body = data[pos + 8:pos + 8 + length]
        pos += 12 + length
        if typ == b"IHDR":
            w, h, depth, kind, _, _, interlace = struct.unpack(">IIBBBBB", body)
            assert depth == 8 and interlace == 0 and kind in (2, 6), (depth, kind, interlace)
        elif typ == b"IDAT":
            idat += body
        elif typ == b"IEND":
            break
    bpp = 3 if kind == 2 else 4
    raw, stride = zlib.decompress(idat), w * bpp
    out, prev, p = bytearray(h * stride), bytearray(stride), 0
    for row in range(h):
        f = raw[p]
        line = bytearray(raw[p + 1:p + 1 + stride])
        p += 1 + stride
        for i in range(stride):
            a = line[i - bpp] if i >= bpp else 0
            b = prev[i]
            c = prev[i - bpp] if i >= bpp else 0
            if f == 1:
                line[i] = (line[i] + a) & 255
            elif f == 2:
                line[i] = (line[i] + b) & 255
            elif f == 3:
                line[i] = (line[i] + (a + b) // 2) & 255
            elif f == 4:
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                line[i] = (line[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        out[row * stride:(row + 1) * stride] = line
        prev = line
    return w, bpp, out


tiles = {}


def pixel(px, py):
    tx, ty = int(px // 256), int(py // 256)
    if (tx, ty) not in tiles:
        tiles[(tx, ty)] = decode_png(fetch(tx, ty))
    w, bpp, buf = tiles[(tx, ty)]
    i = ((int(py) % 256) * w + int(px) % 256) * bpp
    return buf[i] * 256 + buf[i + 1] + buf[i + 2] / 256 - 32768


def height(lat, lon):
    """Bilinear between the four pixels around the point."""
    n = 2 ** Z
    px = (lon + 180) / 360 * n * 256 - 0.5
    py = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n * 256 - 0.5
    x0, y0 = math.floor(px), math.floor(py)
    fx, fy = px - x0, py - y0
    top = pixel(x0, y0) * (1 - fx) + pixel(x0 + 1, y0) * fx
    bottom = pixel(x0, y0 + 1) * (1 - fx) + pixel(x0 + 1, y0 + 1) * fx
    return top * (1 - fy) + bottom * fy


def highest_near(lat, lon, radius, steps=24):
    best = (-1e9, lat, lon)
    for i in range(-steps, steps + 1):
        for j in range(-steps, steps + 1):
            dn, de = radius * i / steps, radius * j / steps
            if dn * dn + de * de > radius * radius:
                continue
            la, lo = lat + dn / M_LAT, lon + de / m_lon(lat)
            best = max(best, (height(la, lo), la, lo))
    return best


args = sys.argv[2:]
while args:
    a = args.pop(0)
    if a == "--square":
        clat, clon, size = map(float, args.pop(0).split(","))
        n, low, high = 81, (1e9, 0, 0), (-1e9, 0, 0)
        for i in range(n):
            for j in range(n):
                la = clat + (-size / 2 + size * i / (n - 1)) / M_LAT
                lo = clon + (-size / 2 + size * j / (n - 1)) / m_lon(clat)
                h = height(la, lo)
                low, high = min(low, (h, la, lo)), max(high, (h, la, lo))
        print(f"square of {size:.0f} m around {clat},{clon}: lowest {low[0]:.1f} m at {low[1]:.5f},{low[2]:.5f}; highest {high[0]:.1f} m at {high[1]:.5f},{high[2]:.5f}")
    else:
        name, _, where = a.partition("=")
        lat, lon = map(float, where.split(","))
        top = highest_near(lat, lon, 120)
        print(f"{name:24s} {height(lat, lon):6.1f} m   highest within 120 m: {top[0]:6.1f} m at {top[1]:.5f},{top[2]:.5f}")
