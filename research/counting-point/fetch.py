"""Download env_waspac once and write the small extract used by counting.py."""

import argparse
import csv
import json
import urllib.request
from pathlib import Path

URL = (
    "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
    "env_waspac?format=JSON&lang=EN&sinceTimePeriod=2010"
)
HERE = Path(__file__).parent
MATERIALS = {
    "W1501": "all",
    "W150101": "paper",
    "W150102": "plastic",
    "W150103": "wood",
    "W150104": "metals",
    "W15010401": "aluminium",
    "W15010402": "steel",
    "W150107": "glass",
}
COLUMNS = {
    "generated_t": ("GEN", "T"),
    "recycled_t": ("RCY", "T"),
    "home_t": ("RCY_NAT", "T"),
    "eu_t": ("RCY_EU_FOR", "T"),
    "outside_eu_t": ("RCY_NEU", "T"),
    "energy_t": ("RCV_E_PAC", "T"),
    "rate_new_pct": ("RCY", "PC"),
    "rate_old_pct": ("RCY", "RT_T2008"),
}


def cell(data, **where):
    position = 0
    for name, size in zip(data["id"], data["size"]):
        index = data["dimension"][name]["category"]["index"]
        if where[name] not in index:
            return None, ""
        position = position * size + index[where[name]]
    key = str(position)
    return data["value"].get(key), data.get("status", {}).get(key, "")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--cache", default=".cache/eurostat/env_waspac_2010.json")
    cache = Path(parser.parse_args().cache)
    if not cache.exists():
        cache.parent.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(URL, timeout=120) as reply:
            cache.write_bytes(reply.read())
    data = json.loads(cache.read_text())
    print("Eurostat update", data["updated"])
    with open(HERE / "waspac.csv", "w", newline="") as file:
        out = csv.writer(file, lineterminator="\n")
        out.writerow(["geo", "year", "material", *COLUMNS, "flag"])
        for geo in data["dimension"]["geo"]["category"]["index"]:
            for year in data["dimension"]["time"]["category"]["index"]:
                for code, material in MATERIALS.items():
                    where = {"freq": "A", "geo": geo, "time": year, "waste": code}
                    got = [
                        cell(data, wst_oper=op, unit=unit, **where)
                        for op, unit in COLUMNS.values()
                    ]
                    values = ["" if v is None else f"{v:g}" if abs(v) < 1e5 else str(int(v)) for v, _ in got]
                    if any(values):
                        out.writerow([geo, year, material, *values, got[1][1]])


if __name__ == "__main__":
    main()
