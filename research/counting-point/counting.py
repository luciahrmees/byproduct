"""How many recycled tonnes left the statistics when the counting point moved?

Standard library only. Reads the CSV files beside it and writes results.json.
"""

import csv
import itertools
import json
import math
import random
import statistics as st
from pathlib import Path

HERE = Path(__file__).parent
MAIN = ["plastic", "metals", "glass", "paper"]
OUTSIDE = {"EU27_2020", "IS", "LI", "UKN"}
# Total rates filed under the old rules that only repeat the plastic rate.
SPOILED = {("AT", "all"), ("DE", "all"), ("EE", "all")}


def mean(values):
    values = list(values)
    return sum(values) / len(values)


def rows(name):
    with open(HERE / name, newline="") as file:
        return list(csv.DictReader(file))


def number(text):
    return float(text) if text else None


def load():
    data = {}
    for r in rows("waspac.csv"):
        key = r["geo"], int(r["year"]), r["material"]
        data[key] = {k: number(v) for k, v in r.items() if k.endswith(("_t", "_pct"))}
    switch = {r["geo"]: r for r in rows("switch.csv")}
    return data, switch


def first_year(switch, geo):
    year = switch[geo]["first_year"]
    return int(year) if year.isdigit() else None


def two_books(data):
    """Same country, year and material under both rules."""
    found = {}
    for (geo, year, material), v in data.items():
        old, new = v["rate_old_pct"], v["rate_new_pct"]
        if geo in OUTSIDE or not old or new is None or (geo, material) in SPOILED:
            continue
        if (geo, year) == ("DE", 2018):
            continue  # one year before Germany applied the new rules
        generated, recycled = v["generated_t"], v["recycled_t"]
        before = old * generated / 100
        found[geo, year, material] = dict(
            old_t=before, new_t=recycled, loss=1 - recycled / before, source="Eurostat"
        )
    for r in rows("national_pairs.csv"):
        old, new = float(r["old_kt"]) * 1000, float(r["new_kt"]) * 1000
        found[r["geo"], int(r["year"]), r["material"]] = dict(
            old_t=old, new_t=new, loss=1 - new / old, source=r["source"]
        )
    return found


def evidence(books, switch, material):
    """Loss per country: own two books first, then the written loss rate."""
    own = {}
    for (geo, year, m), v in books.items():
        if m == material and first_year(switch, geo):
            own.setdefault(geo, []).append(v["loss"])
    out = {g: (min(x), mean(x), max(x), "two books") for g, x in own.items()}
    for r in rows("losses.csv"):
        if r["material"] == material and r["geo"] not in out and r["scope"] != "exports only":
            out[r["geo"]] = tuple(
                float(r[k]) / 100 for k in ("low_pct", "loss_pct", "high_pct")
            ) + ("written rate",)
    return out


def change(data, geo, material, start, end, column="recycled_t", rate=False):
    a = data.get((geo, start, material))
    b = data.get((geo, end, material))
    if not a or not b or not a[column] or not b[column]:
        return None
    value = math.log(b[column] / a[column])
    if rate:
        if not a["generated_t"] or not b["generated_t"]:
            return None
        value -= math.log(b["generated_t"] / a["generated_t"])
    return value


def contrast(treated, controls, center=mean, test=True):
    """Difference between groups and an exact one-sided and two-sided p-value."""
    values = list(treated.values()) + list(controls.values())
    n = len(treated)
    if n < 2 or len(controls) < 2:
        return None
    real = center(list(treated.values())) - center(list(controls.values()))
    if not test:
        return dict(percent=100 * (math.exp(real) - 1))
    small = min(n, len(values) - n)
    count = math.comb(len(values), small)
    if count <= 60000:
        picks = itertools.combinations(range(len(values)), small)
    else:
        rng = random.Random(1)
        picks = (rng.sample(range(len(values)), small) for _ in range(20000))
        count = 20000
    low = both = 0
    whole, size = sum(values), len(values)
    for pick in picks:
        if center is mean:
            part = sum(values[i] for i in pick)
            diff = part / small - (whole - part) / (size - small)
        else:
            chosen = set(pick)
            diff = center([values[i] for i in chosen]) - center(
                [v for i, v in enumerate(values) if i not in chosen]
            )
        diff = diff if small == n else -diff
        low += diff <= real + 1e-12
        both += abs(diff) >= abs(real) - 1e-12
    return dict(
        percent=100 * (math.exp(real) - 1),
        p_fall=low / count,
        p_two_sided=both / count,
        treated=len(treated),
        controls=len(controls),
    )


def groups(switch, extra=(), drop=(), group="deducted"):
    treated = [
        g
        for g, r in switch.items()
        if g not in OUTSIDE and first_year(switch, g) == 2020 and r["now_measured"] == group
    ]
    treated = [g for g in list(treated) + list(extra) if g not in drop]
    controls = [g for g in ["DE", "EE", "IE", "SK", "BG", "PL"] if g not in drop]
    return treated, controls


def experiment(data, switch, material, start=2019, end=2020, treated=None, controls=None, center=mean, test=True, **kw):
    a, b = groups(switch)
    pick = lambda names: {
        g: c for g in names if (c := change(data, g, material, start, end, **kw)) is not None
    }
    return contrast(pick(treated or a), pick(controls or b), center, test)


def slope(x, y):
    mx, my = mean(x), mean(y)
    return sum((a - mx) * (b - my) for a, b in zip(x, y)) / sum((a - mx) ** 2 for a in x)


def dose(data, switch, losses, start=2019, end=2020, materials=MAIN, within=False):
    """Does the published fall match the loss in the documents?

    With within=True each material is compared only with itself.
    """
    points = []
    for material in materials:
        for geo, (_, mid, _, basis) in losses[material].items():
            if first_year(switch, geo) == 2020:
                c = change(data, geo, material, start, end)
                if c is not None and mid < 1:
                    points.append((material, geo, math.log(1 - mid), c, basis))
    x, y = [p[2] for p in points], [p[3] for p in points]
    if within:
        for i in (2, 3):
            middle = {m: mean(p[i] for p in points if p[0] == m) for m in materials}
            z = [p[i] - middle[p[0]] for p in points]
            x, y = (z, y) if i == 2 else (x, z)
    real = slope(x, y)
    rng = random.Random(2)
    hits = 0
    for _ in range(20000):
        z = y[:]
        rng.shuffle(z)
        hits += slope(x, z) >= real
    return dict(slope=real, p=hits / 20000, points=len(points), r=st.correlation(x, y))


def corrected(data, switch, losses, years=range(2015, 2024), drop=()):
    """Recycled tonnes on the new count, year by year, for the 27 members."""
    pool = {
        m: (
            min(v[0] for v in losses[m].values()),
            st.median(v[1] for v in losses[m].values()),
            max(v[2] for v in losses[m].values()),
        )
        for m in losses
    }
    members = [g for g in switch if g not in {"IS", "LI", "NO", "UKN", *drop}]
    out = {}
    for material in losses:
        for year in years:
            total = dict(reported=0, low=0, central=0, high=0, generated=0, missing=[])
            for geo in members:
                v = data.get((geo, year, material))
                if not v or v["recycled_t"] is None or v["generated_t"] is None:
                    total["missing"].append(geo)
                    continue
                r, start = v["recycled_t"], first_year(switch, geo)
                low = mid = high = 0.0
                moved = switch[geo]["now_measured"] in ("deducted", "not clear")
                if start and year < start and moved:
                    low, mid, high = losses[material].get(geo, pool[material])[:3]
                    if switch[geo]["now_measured"] == "not clear":
                        low = min(low, 0.0)
                total["reported"] += r
                total["generated"] += v["generated_t"]
                total["low"] += r * (1 - high)
                total["central"] += r * (1 - mid)
                total["high"] += r * (1 - low)
            out[f"{material} {year}"] = total
    return out, pool


def vanished(data, switch, books, losses, pool, year=2020):
    """Tonnes that the move took out of the published figure for one year."""
    out = {}
    for material in losses:
        measured = low = mid = high = 0.0
        for geo in switch:
            if geo in {"IS", "LI", "NO", "UKN"}:
                continue
            start = first_year(switch, geo)
            v = data.get((geo, year, material))
            if not start or start > year or not v or not v["recycled_t"]:
                continue
            pair = books.get((geo, year, material))
            if pair:
                gone = pair["old_t"] - pair["new_t"]
                measured += gone
                low, mid, high = low + gone, mid + gone, high + gone
                continue
            kind = switch[geo]["now_measured"]
            if kind not in ("deducted", "not clear"):
                continue
            a, b, c = losses[material].get(geo, pool[material])[:3]
            a = 0.0 if kind == "not clear" else a
            r = v["recycled_t"]
            low += r * a / (1 - a)
            mid += r * b / (1 - b)
            high += r * c / (1 - c)
        out[material] = dict(filed_twice=measured, low=low, central=mid, high=high)
    return out


def by_country(data, switch, books, losses, pool, year=2020):
    """The same tonnes as vanished(), one row per country and material."""
    out = []
    for material in losses:
        for geo in switch:
            one = {geo: switch[geo]}
            v = vanished(data, one, books, {material: losses[material]}, pool, year)[material]
            if not v["central"] and not v["high"]:
                continue
            if (geo, year, material) in books:
                basis = "two books"
            elif geo in losses[material]:
                basis = losses[material][geo][3] + (
                    ", other year" if losses[material][geo][3] == "two books" else ""
                )
            else:
                basis = "median of other countries"
            out.append([geo, year, material, *(round(v[k]) for k in ("low", "central", "high")), basis])
    return sorted(out, key=lambda r: (r[2], -r[4]))


def back_series(data, switch, losses, pool):
    """Tonnes on the new count for each country before it switched."""
    out = []
    for material in losses:
        for geo in switch:
            start = first_year(switch, geo)
            if geo in OUTSIDE or not start:
                continue
            for year in range(2015, 2020):
                v = data.get((geo, year, material))
                if year >= start or not v or not v["recycled_t"] or not v["generated_t"]:
                    continue
                if switch[geo]["now_measured"] == "sorting output":
                    span, basis = (0.0, 0.0, 0.0), "point did not move"
                else:
                    span = losses[material].get(geo, pool[material])
                    basis = span[3] if len(span) > 3 else "median of other countries"
                    span = span[:3]
                    if switch[geo]["now_measured"] == "not clear":
                        span = (min(span[0], 0.0), span[1], span[2])
                r = v["recycled_t"]
                tonnes = [round(r * (1 - x)) for x in (span[2], span[1], span[0])]
                share = 100 / v["generated_t"]
                out.append(
                    [geo, year, material, round(r), *tonnes]
                    + [f"{x * share:.1f}" for x in (r, *tonnes)]
                    + [basis]
                )
    return out


def holdout(books, switch, material, year=2020):
    """Guess each country's measured loss from the median of the others."""
    known = {
        g: v["loss"]
        for (g, y, m), v in books.items()
        if m == material and y == year and first_year(switch, g)
    }
    miss = {
        g: st.median(v for h, v in known.items() if h != g) - loss for g, loss in known.items()
    }
    return dict(mean_error_points=100 * mean(abs(x) for x in miss.values()), countries=len(miss))


def constant_count(data, switch, books, material="plastic", start=2019, end=2020):
    """Published and old-rule tonnes for the countries with two books.

    Each row holds published start, published end, old rule start, old rule end.
    """
    line = []
    for (geo, year, m), v in sorted(books.items()):
        if m != material or year != end or not first_year(switch, geo):
            continue
        earlier = books.get((geo, start, m))
        old_start = earlier["old_t"] if earlier else data[geo, start, m]["recycled_t"]
        line.append((geo, data[geo, start, m]["recycled_t"], v["new_t"], old_start, v["old_t"]))
    return line


def flagged(switch, material="plastic"):
    """EU countries that switched, and those with a break flag in that year."""
    flags = {(r["geo"], r["year"], r["material"]): r["flag"] for r in rows("waspac.csv")}
    moved = [g for g in switch if g not in {"IS", "LI", "NO", "UKN"} and first_year(switch, g)]
    marked = [g for g in moved if "b" in flags.get((g, switch[g]["first_year"], material), "")]
    return dict(switched=moved, flagged=marked)


def analyse():
    data, switch = load()
    books = two_books(data)
    losses = {m: evidence(books, switch, m) for m in MAIN}
    out = {}
    out["two_books"] = {
        m: {
            g: dict(low=v[0], mean=v[1], high=v[2])
            for g, v in losses[m].items()
            if v[3] == "two books"
        }
        for m in MAIN
    }
    out["evidence"] = {m: {g: v[1:2] + v[3:] for g, v in losses[m].items()} for m in MAIN}
    treated, controls = groups(switch)
    runs = {}
    for m in MAIN:
        runs[m] = {
            "2020": experiment(data, switch, m),
            "2020 rate": experiment(data, switch, m, rate=True),
            "2020 median": experiment(data, switch, m, center=st.median),
            "2019 to 2021": experiment(data, switch, m, end=2021),
            "sorting output 2020": experiment(
                data, switch, m, treated=groups(switch, group="sorting output")[0]
            ),
            "with Sweden": experiment(data, switch, m, treated=treated + ["SE"]),
            "Romania as control": experiment(
                data,
                switch,
                m,
                treated=[g for g in treated if g != "RO"],
                controls=controls + ["RO"],
            ),
            "2019 to 2021 with Greece": experiment(
                data, switch, m, end=2021, controls=controls + ["EL"]
            ),
            "energy recovery": experiment(data, switch, m, column="energy_t"),
            "home": experiment(data, switch, m, column="home_t"),
            "exported within the EU": experiment(data, switch, m, column="eu_t"),
        }
        for y in (2016, 2017, 2018, 2019):
            runs[m][f"placebo {y}"] = experiment(data, switch, m, y - 1, y)
        runs[m]["placebo 2021"] = experiment(data, switch, m, 2020, 2021)
        runs[m]["leave one out"] = [
            min(x) if f is min else max(x)
            for f in (min, max)
            for x in [[
                experiment(
                    data,
                    switch,
                    m,
                    treated=[g for g in treated if g != d],
                    controls=[g for g in controls if g != d],
                    test=False,
                )["percent"]
                for d in treated + controls
            ]]
        ]
    out["experiment"] = runs
    documents = {
        m: {
            r["geo"]: (0, float(r["loss_pct"]) / 100, 0, "written rate")
            for r in rows("losses.csv")
            if r["material"] == m and r["scope"] != "exports only"
        }
        for m in MAIN
    }
    out["dose"] = {
        # The planned test. Written rates do not share any number with the outcome.
        "written rates": dose(data, switch, documents),
        # Two books share the recycled tonnes with the outcome, so this one is biased upward.
        "all evidence": dose(data, switch, losses),
        "all evidence, plastic": dose(data, switch, losses, materials=["plastic"]),
        "all evidence, within material": dose(data, switch, losses, within=True),
    }
    for y in (2016, 2017, 2018, 2021):
        out["dose"][f"written rates, placebo {y}"] = dose(data, switch, documents, y - 1, y)
    out["corrected"], pool = corrected(data, switch, losses)
    # Bulgaria, Greece and Poland have no 2020 figure, so compare the other 24.
    out["corrected_24"], _ = corrected(
        data, switch, losses, range(2015, 2023), drop=("BG", "EL", "PL")
    )
    out["pool"] = pool
    out["vanished_2020"] = vanished(data, switch, books, losses, pool)
    out["vanished_2020_by_country"] = by_country(data, switch, books, losses, pool)
    out["holdout_plastic"] = holdout(books, switch, "plastic")
    out["constant_count_plastic"] = constant_count(data, switch, books)
    out["break_flags_plastic"] = flagged(switch)
    without = {m: {g: v for g, v in losses[m].items() if g != "FI"} for m in losses}
    out["vanished_2020_pool_without_finland"] = vanished(
        data,
        switch,
        books,
        {m: losses[m] for m in losses},
        {
            m: (
                min(v[0] for v in without[m].values()),
                st.median(v[1] for v in without[m].values()),
                max(v[2] for v in without[m].values()),
            )
            for m in losses
        },
    )
    return out


def chart(series):
    """One small SVG, 24 EU countries, plastic."""
    years = list(range(2015, 2023))
    get = lambda y, k: 100 * series[f"plastic {y}"][k] / series[f"plastic {y}"]["generated"]
    x = lambda y: 62 + (y - 2015) * 68
    y_ = lambda v: 372 - (v - 28) * 16.5
    line = lambda ys, k: " ".join(f"{x(y)},{y_(get(y, k)):.1f}" for y in ys)
    old = years[:5]
    band = [f"{x(y)},{y_(get(y, 'high')):.1f}" for y in old]
    band += [f"{x(y)},{y_(get(y, 'low')):.1f}" for y in reversed(old)]
    p = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" role="img" aria-labelledby="t d"'
        ' font-family="system-ui, sans-serif" font-size="18" fill="#191919">',
        '<title id="t">Plastic packaging recycled in 24 EU countries, percent, 2015 to 2022</title>',
        '<desc id="d">The published rate falls from 41.4 in 2019 to 37.6 in 2020. On one count it rises'
        " from about 36.0 to 37.6.</desc>",
        '<rect width="600" height="480" fill="#ffffff"/>',
        '<text x="16" y="30" font-size="21" font-weight="600">Most of the 2020 fall was a new count</text>',
        '<text x="16" y="56" fill="#666666">Plastic packaging recycled, %, 24 EU countries</text>',
    ]
    for v in (30, 35, 40, 45):
        p.append(f'<line x1="52" x2="584" y1="{y_(v):.1f}" y2="{y_(v):.1f}" stroke="#e4e4e4"/>')
        p.append(f'<text x="16" y="{y_(v) + 6:.1f}" fill="#666666">{v}</text>')
    for y in years:
        p.append(f'<text x="{x(y)}" y="398" text-anchor="middle" fill="#666666">{y}</text>')
    p += [
        f'<polygon points="{" ".join(band)}" fill="#257de0" fill-opacity="0.15"/>',
        f'<polyline points="{line(old, "reported")}" fill="none" stroke="#f47230" stroke-width="3"/>',
        f'<polyline points="{line(years[:6], "central")}" fill="none" stroke="#257de0" stroke-width="3" stroke-dasharray="7 5"/>',
        f'<polyline points="{line(years[5:], "central")}" fill="none" stroke="#257de0" stroke-width="3"/>',
    ]
    for y, k, c in ((2019, "reported", "#f47230"), (2019, "central", "#257de0"), (2020, "central", "#257de0"), (2022, "central", "#257de0")):
        p.append(f'<circle cx="{x(y)}" cy="{y_(get(y, k)):.1f}" r="5" fill="{c}" stroke="#ffffff" stroke-width="2"/>')
    for y, k, dy in ((2019, "reported", -14), (2019, "central", 30), (2020, "central", 26), (2022, "central", -14)):
        side = 12 if dy == 30 else 0
        p.append(f'<text x="{x(y) + side}" y="{y_(get(y, k)) + dy:.1f}" text-anchor="middle" font-weight="600">{get(y, k):.1f}</text>')
    p += [
        '<line x1="16" x2="44" y1="428" y2="428" stroke="#f47230" stroke-width="3"/>',
        '<text x="52" y="434">Published, old count</text>',
        '<line x1="300" x2="328" y1="428" y2="428" stroke="#257de0" stroke-width="3"/>',
        '<text x="336" y="434">Published, new count</text>',
        '<line x1="16" x2="44" y1="458" y2="458" stroke="#257de0" stroke-width="3" stroke-dasharray="7 5"/>',
        '<text x="52" y="464">Our estimate on the new count, with range</text>',
        "</svg>",
    ]
    return "\n".join(p) + "\n"


def main():
    data, switch = load()
    result = analyse()
    (HERE / "results.json").write_text(json.dumps(result, indent=1) + "\n")
    (HERE / "counting-point.svg").write_text(chart(result["corrected_24"]))
    losses = {m: evidence(two_books(data), switch, m) for m in MAIN}
    with open(HERE / "back-series.csv", "w", newline="") as file:
        out = csv.writer(file, lineterminator="\n")
        out.writerow(
            "geo year material published_t low_t central_t high_t"
            " published_pct low_pct central_pct high_pct basis".split()
        )
        out.writerows(back_series(data, switch, losses, result["pool"]))
    for name, v in result["vanished_2020"].items():
        print(name, "2020, kt:", {k: round(x / 1000) for k, x in v.items()})


if __name__ == "__main__":
    main()
