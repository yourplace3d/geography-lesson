"""
Building footprints of a place from Overture Maps' open data on AWS, as a GeoJSON file for the
preview stage (stage.mjs). For sessions that reach AWS but not the app's map tiles.

  python3 -m venv venv && venv/bin/pip install pyarrow shapely
  venv/bin/python -I tools/preview/overture-buildings.py <out.geojson> <south> <west> <north> <east> [release]

e.g. central Athens: ... athens.geojson 37.955 23.704 37.991 23.751

Overture publishes its buildings as some 500 GeoParquet files of about 500 MB each, sorted by
place. This reads each file's footer with an HTTP range request (about 130 MB in all, a few
minutes), keeps the row groups whose bounding boxes touch the area, and reads only those. The
release is the newest one listed, unless named (as "2026-11-18.0").

Heights are written as the app's map tiles have them (render_height, render_min_height): Overture's
height, else its floors x 3 m, else 5 m, which the tiles use for "not known".

Overture's buildings take in OpenStreetMap's and other open sources (ODbL and others): credit
"Overture Maps Foundation" and "(c) OpenStreetMap contributors" wherever a picture made with them is shown.
"""
import io
import json
import re
import sys
import threading
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import pyarrow.parquet as pq
import shapely

BUCKET = "https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com"

if len(sys.argv) < 6:
    sys.exit(__doc__)
out_path = sys.argv[1]
S, W, N, E = map(float, sys.argv[2:6])


def get(url, rng=None):
    req = urllib.request.Request(url, headers={"Range": rng} if rng else {})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def listing(prefix, delimiter=""):
    """The keys (with sizes) under a prefix, or with a delimiter the folders in it."""
    found, token = [], None
    while True:
        url = f"{BUCKET}/?list-type=2&prefix={urllib.parse.quote(prefix)}&max-keys=1000"
        if delimiter:
            url += f"&delimiter={urllib.parse.quote(delimiter)}"
        if token:
            url += f"&continuation-token={urllib.parse.quote(token)}"
        text = get(url).decode()
        if delimiter:
            found += re.findall(r"<CommonPrefixes><Prefix>([^<]*)</Prefix>", text)
        else:
            found += list(zip(re.findall(r"<Key>([^<]*)</Key>", text), map(int, re.findall(r"<Size>(\d+)</Size>", text))))
        m = re.search(r"<NextContinuationToken>([^<]*)</NextContinuationToken>", text)
        if not m:
            return found
        token = m.group(1)


class RangeFile(io.RawIOBase):
    """A remote file read by ranges, with its end kept (where the footer is)."""

    def __init__(self, url, size, tail):
        self.url, self.size, self.pos = url, size, 0
        self.tail_start, self.tail = size - len(tail), tail

    def seekable(self):
        return True

    def readable(self):
        return True

    def tell(self):
        return self.pos

    def seek(self, off, whence=0):
        self.pos = off if whence == 0 else self.pos + off if whence == 1 else self.size + off
        return self.pos

    def read(self, n=-1):
        if n is None or n < 0:
            n = self.size - self.pos
        n = min(n, self.size - self.pos)
        if n <= 0:
            return b""
        if self.pos >= self.tail_start:
            a = self.pos - self.tail_start
            data = self.tail[a:a + n]
        else:
            data = get(self.url, f"bytes={self.pos}-{self.pos + n - 1}")
        self.pos += len(data)
        return data

    def readinto(self, b):
        data = self.read(len(b))
        b[: len(data)] = data
        return len(data)


release = sys.argv[6] if len(sys.argv) > 6 else sorted(p.rstrip("/").split("/")[-1] for p in listing("release/", "/") if re.search(r"/\d{4}-\d{2}-\d{2}\.\d+/$", p))[-1]
prefix = f"release/{release}/theme=buildings/type=building/"
keys = [k for k in listing(prefix) if k[0].endswith(".parquet")]
print(f"release {release}: {len(keys)} files", flush=True)
if not keys:
    sys.exit("no building files under " + prefix)

lock = threading.Lock()
done = [0]


def row_groups_in_area(key_size):
    """The file and its row groups whose bounding boxes touch the area, or None."""
    key, size = key_size
    url = f"{BUCKET}/{urllib.parse.quote(key)}"
    tail = get(url, "bytes=-262144")
    footer = int.from_bytes(tail[-8:-4], "little")
    if footer + 8 > len(tail):
        tail = get(url, f"bytes=-{footer + 8}")
    meta = pq.read_metadata(RangeFile(url, size, tail))
    names = [meta.schema.column(j).path for j in range(meta.num_columns)]
    col = {p: names.index(p) for p in ("bbox.xmin", "bbox.xmax", "bbox.ymin", "bbox.ymax")}
    hits = []
    for i in range(meta.num_row_groups):
        group = meta.row_group(i)
        st = {p: group.column(j).statistics for p, j in col.items()}
        if any(s is None or not s.has_min_max for s in st.values()):
            hits.append(i)  # no statistics: read it to be sure
        elif st["bbox.xmin"].min <= E and st["bbox.xmax"].max >= W and st["bbox.ymin"].min <= N and st["bbox.ymax"].max >= S:
            hits.append(i)
    with lock:
        done[0] += 1
        if done[0] % 64 == 0:
            print(f"  {done[0]} of {len(keys)} footers read", flush=True)
    return (url, size, tail, hits) if hits else None


with ThreadPoolExecutor(8) as pool:
    found = [f for f in pool.map(row_groups_in_area, keys) if f]
print("files with the area:", [(u.rsplit("/", 1)[1][:10], h) for u, _, _, h in found], flush=True)

features = []
for url, size, tail, groups in found:
    pf = pq.ParquetFile(RangeFile(url, size, tail))
    cols = [c for c in ("geometry", "bbox", "height", "num_floors", "min_height", "is_underground") if c in pf.schema_arrow.names]
    for g in groups:
        for row in pf.read_row_group(g, columns=cols).to_pylist():
            b = row["bbox"]
            if b["xmax"] < W or b["xmin"] > E or b["ymax"] < S or b["ymin"] > N or row.get("is_underground"):
                continue
            geom = shapely.from_wkb(row["geometry"])
            if geom.geom_type not in ("Polygon", "MultiPolygon"):
                continue
            height, floors, base = row.get("height"), row.get("num_floors"), row.get("min_height")
            props = {"render_height": round(float(height), 1) if height else round(float(floors) * 3, 1) if floors else 5}
            if base:
                props["render_min_height"] = round(float(base), 1)
            features.append({"type": "Feature", "properties": props, "geometry": shapely.geometry.mapping(geom)})
        print(f"  row group {g}: {len(features)} buildings so far", flush=True)

with open(out_path, "w") as f:
    json.dump({"type": "FeatureCollection", "features": features}, f)
known = sum(1 for x in features if x["properties"]["render_height"] != 5)
print(f"{len(features)} buildings written to {out_path} ({known} with a height or floors)")
