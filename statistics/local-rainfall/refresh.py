"""Rebuild the textbook's local snapshot from Met Éireann's monthly station files."""
import csv
import json
import math
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from time import sleep
from urllib.request import urlopen

BASE = "https://clidata.met.ie/cli/climate_data/"
TARGET = Path(__file__).with_name("stations.json")


def download(url):
    for attempt in range(3):
        try:
            with urlopen(url, timeout=30) as response:
                return response.read()
        except OSError:
            if attempt == 2:
                raise
            sleep(2 ** attempt)


def month_key(index):
    year, offset = divmod(index, 12)
    return f"{year:04d}-{offset + 1:02d}"


def station_record(station, data, current_month):
    lines = data.decode("utf-8-sig", errors="replace").splitlines()
    start = next(i for i, line in enumerate(lines) if line.startswith("year,month,"))
    records = csv.DictReader(lines[start:])
    if "rain" not in records.fieldnames:
        return None
    totals, estimates = {}, set()
    for row in records:
        year, month = int(row["year"]), int(row["month"])
        key = year * 12 + month - 1
        value = row["rain"].strip()
        quality = row.get("ind")
        if not (1 <= month <= 12 and key < current_month and value):
            continue
        if quality is not None and quality.strip() not in ("0", "1"):
            continue
        amount = float(value)
        if math.isfinite(amount) and amount >= 0:
            totals[key] = amount
            if quality is not None and quality.strip() == "1":
                estimates.add(key)
    if not totals:
        return None
    first, last = min(totals), max(totals)
    return {
        "id": station["stno"], "county": station["county"],
        "name": station["name"].replace("_", " ").title(), "start": month_key(first),
        "values": [totals.get(i) for i in range(first, last + 1)],
        "estimated": sorted(i - first for i in estimates),
    }


def refresh(catalogue, read_station):
    now = datetime.now(timezone.utc)
    current = now.year * 12 + now.month - 1
    stations = [s for s in catalogue["stations"] if s["status"] == "open" and s["name"]
                and s["county"] and s["data_files"].get("monthly") and s["source_dir"] == "webdata"]

    def collect(station):
        return station_record(station, read_station(station), current)

    with ThreadPoolExecutor(max_workers=6) as pool:
        records = [r for r in pool.map(collect, stations) if r is not None]
    records.sort(key=lambda r: (r["county"], r["name"], r["id"]))
    if not records or not any(r["id"] == 518 for r in records):
        raise ValueError("Station archive is incomplete")
    result = {"checked": now.date().isoformat(), "stations": records}
    temporary = TARGET.with_suffix(".tmp")
    temporary.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n")
    temporary.replace(TARGET)
    print(f"Saved {len(records)} stations in {len({s['county'] for s in records})} counties.")


if __name__ == "__main__":
    catalogue = json.loads(download(BASE + "showdata.php?action=stations"))
    refresh(catalogue, lambda s: download(BASE + "webdata/" + s["data_files"]["monthly"]))
