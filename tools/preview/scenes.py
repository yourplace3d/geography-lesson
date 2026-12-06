"""
The satellite pictures the open Sentinel-2 archive has of one tile in some months, each with the
share of cloud the archive notes for it, to pick a clear picture for a stop of an example lesson
(a stop names its picture, so the class doesn't wait for a search). Plain Python, nothing to install.

  python3 -I tools/preview/scenes.py <tile> <year> <months>

e.g. Athens in late summer 2026: ... 34SGH 2026 8,9

The tile is the middle part of a picture's name (S2B_34SGH_20260911_0): the app names it in a share
link's "im=" once a place shows its satellite image, and src/data/sources/sentinel.ts works it out
(tileForSquare). "nodata" is the share of the tile the satellite's path missed: a picture with much
of it may not cover the place, so prefer 0. A picture's name without "_L2A" is what a stop carries.
The cloud share is for the whole tile of 110 x 110 km: look at the picture over the place itself
(tools/preview/play.mjs) before settling on one.
"""
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET

BUCKET = "https://sentinel-cogs.s3.us-west-2.amazonaws.com"
NS = {"s3": "http://s3.amazonaws.com/doc/2006-03-01/"}

m = re.fullmatch(r"(\d{1,2})([C-X])([A-Z]{2})", sys.argv[1].upper()) if len(sys.argv) == 4 else None
if not m:
    sys.exit(__doc__)
zone, band, square = str(int(m.group(1))), m.group(2), m.group(3)
year, months = sys.argv[2], [int(x) for x in sys.argv[3].split(",")]


def get(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return r.read()


for month in months:
    prefix = f"sentinel-s2-l2a-cogs/{zone}/{band}/{square}/{year}/{month}/"
    listing = ET.fromstring(get(f"{BUCKET}/?list-type=2&prefix={prefix}&delimiter=/"))
    for p in listing.findall("s3:CommonPrefixes/s3:Prefix", NS):
        name = p.text.rstrip("/").split("/")[-1]
        if not re.fullmatch(r"S2[A-D]_\d{2}[C-X][A-Z]{2}_\d{8}_\d_L2A", name):
            continue
        try:
            about = json.loads(get(f"{BUCKET}/{p.text}{name}.json")).get("properties", {})
            print(f"{name[:-4]}  cloud {about.get('eo:cloud_cover', float('nan')):7.3f} %  nodata {about.get('s2:nodata_pixel_percentage', float('nan')):6.2f} %  {about.get('datetime', '')}")
        except Exception as err:  # noqa: BLE001 - a picture without its notes is still listed
            print(f"{name[:-4]}  (no notes: {err})")
