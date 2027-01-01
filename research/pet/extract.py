"""Follow PET past the sale (US, 2018) and past the recycler's gate (Europe, 2022).

The US report prints its numbers in text, tables and figure labels. The European
report prints them in three figures. Each number is read from the text of its page,
and the script stops if a page no longer holds it or the sums disagree.
Needs pdftotext from Poppler.
"""

import hashlib
import json
import re
import subprocess
import urllib.request
from pathlib import Path

US = (
    "https://plasticsrecycling.org/wp-content/uploads/2024/08/"
    "2018-Post-consumer-PET-Recycling-Activity.pdf",
    "74f846b69aca6e902e0e934c8406fda7e1949308d46114610805bcbca5c6f5da",
)
EU = (
    "https://cjp-rbi-icis.s3.eu-west-1.amazonaws.com/wp-content/uploads/sites/7/"
    "2024/04/02155751/PET-Market-in-Europe-State-of-Play_2022-data.pdf",
    "c7ea983f1d78982b5fbac07a016fdfda9d8559d100d0a94ed76f78edf71cbba7",
)
OUT = Path("public/data/pet.json")
YEARS = list(range(1995, 2019))
# Table 5 prints 496 + 153 for 1995 and a total of 622, not 649. Every other year
# adds up. The printed total is kept.
MISPRINTS = {1995: (496, 153, 622)}


def report(url, sha256):
    file = Path(".cache/pet") / url.rsplit("/", 1)[1]
    if not file.exists():
        file.parent.mkdir(parents=True, exist_ok=True)
        request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        file.write_bytes(urllib.request.urlopen(request, timeout=60).read())
    digest = hashlib.sha256(file.read_bytes()).hexdigest()
    assert digest == sha256, f"The report changed. Review it first: {digest}"
    return file


def page(file, number):
    """The text of one PDF page, with runs of spaces and line breaks intact."""
    number = str(number)
    command = ["pdftotext", "-layout", "-f", number, "-l", number, str(file), "-"]
    return subprocess.run(command, capture_output=True, text=True, check=True).stdout


def number(text):
    return int(text.replace(",", ""))


def find(text, pattern):
    """The numbers captured by a pattern that must match the page."""
    match = re.search(pattern, text)
    assert match, f"Not on the page: {pattern}"
    return [number(group) for group in match.groups()]


def words(text):
    return " ".join(text.split())


def us():
    file = report(*US)
    summary, flows = words(page(file, 3)), page(file, 4)
    rates, ends = words(page(file, 11)), words(page(file, 13))

    (market,) = find(summary, r"approximately ([\d,]+) million pounds of PET bottles")
    assert "29.0 percent of those" in summary
    (sold,) = find(summary, r"of those\u2014([\d,]+) million pounds\u2014were collected")
    # Figure 4 prints what exporters and US reclaimers bought side by side.
    abroad, domestic = find(page(file, 8), r"\n\s*([\d,]+) {5,}([\d,]+)\s*\n")
    assert f"processed {domestic:,} million pounds of US material" in summary
    (own,) = find(rates, r"by US Reclaimers from = ([\d,]+) MMlbs")
    (exported,) = find(rates, r"of US Bottles Exported, = ([\d,]+) MMlbs")
    flake, shelves = find(rates, r"([\d,]+) MMlbs Available for Recycling = ([\d,]+) MMlbs")
    assert "20.3%" in rates

    uses = {
        key: find(flows, label + r" \(([\d,]+)\)")[0]
        for key, label in (
            ("food", "Food & Beverage Bottles"),
            ("nonfood", "Non-Food Bottles"),
            ("fiber", "Fiber"),
            ("sheet", "Sheet & Film"),
            ("strapping", "Strapping"),
            ("other", "Other"),
        )
    }
    bottles = uses.pop("food") + uses.pop("nonfood")
    (used,) = find(ends, r"consumption at ([\d,]+) million pounds")
    assert f"bottles to {bottles} million pounds" in ends
    assert f"category was down by about ten percent at {uses['sheet']} million" in ends
    uses = {"bottles": bottles, **uses}

    assert market == shelves
    assert own + exported == flake
    assert domestic + abroad == sold
    assert sum(uses.values()) == used == 1585
    assert f"{sold / market:.1%}" == "29.0%"
    assert f"{flake / market:.1%}" == "20.3%"
    return {
        "year": 2018,
        "market": market,
        "sold": sold,
        "flake": flake,
        "exported": exported,
        "uses": uses,
    }


def history(latest):
    """Bottles on shelves, sold for recycling and clean flake, Tables 3, 5 and 6."""
    file = report(*US)
    rows = {}
    for line in page(file, 18).splitlines():
        cells = line.split()
        if len(cells) == 4 and re.fullmatch(r"(19|20)\d\d", cells[0]):
            sold, shelves = number(cells[1]), number(cells[2])
            assert f"{sold / shelves:.1%}" == cells[3], line
            rows[int(cells[0])] = [shelves, sold]
    assert list(rows) == YEARS

    table = page(file, 20)
    assert [int(x) for x in re.search(r"^\s*(1995.*2018)\s*$", table, re.M)[1].split()] == YEARS
    made = {}
    for line in table.splitlines():
        cells = line.split()
        if len(cells) == len(YEARS) + 1:
            made[cells[0]] = [number(cell) for cell in cells[1:]]
    for year, own, exported, total in zip(YEARS, made["A."], made["D."], made["E."]):
        if year in MISPRINTS:
            assert (own, exported, total) == MISPRINTS[year]
        else:
            assert own + exported == total, year
        rows[year].append(total)

    # Table 6 prints flake, shelves and the rate again. 2017 prints 20.9 for
    # 20.95, so the rate may be off by a rounding step.
    checked = []
    for line in page(file, 21).splitlines():
        cells = line.split()
        if len(cells) == 4 and re.fullmatch(r"(19|20)\d\d", cells[0]):
            year, flake, shelves = int(cells[0]), number(cells[1]), number(cells[2])
            assert [shelves, flake] == [rows[year][0], rows[year][2]], line
            assert abs(100 * flake / shelves - float(cells[3].rstrip("%"))) < 0.1, line
            checked.append(year)
    assert checked == YEARS

    assert rows[2018] == [latest["market"], latest["sold"], latest["flake"]]
    return [[year, *rows[year]] for year in YEARS]


def europe():
    file = report(*EU)
    # Fig 1, 12 and 13 sit on two-page spreads: PDF pages 6, 12 and 13.
    flow, bars = page(file, 6), page(file, 12)
    yields, capacity = words(page(file, 13)), page(file, 14)

    # Figure 15 prints the whole chain in one line, thousand tonnes.
    _, market, collected, sorted_, output = find(
        bars, r"([\d,]+) KT\s+([\d,]+) KT\s+([\d,]+) KT\s+([\d,]+) KT\s+([\d,]+) KT"
    )
    # Figure 18 prints capacity, input and output for 2020, then 2022.
    recycled = find(
        capacity,
        r"\n\s*([\d,]{5})\s+([\d,]{5})\s+([\d,]{5})\s+([\d,]{5})"
        r"\s+([\d,]{5})\s+([\d,]{5})\s*\n",
    )
    fed, made = recycled[4:]

    # Figure 1 draws the same chain. Its labels stand alone.
    labels = (f"{market:,}", "2,005", "2,690", "300", "90", "3,005")
    for label in labels:
        assert re.search(rf"(?<![\d,]){label}(?![\d,])", flow), f"Fig 1 lacks {label}"
    uses = {
        key: find(flow, label + r" - ([\d,]+)")[0]
        for key, label in (
            ("bottles", "BOTTLES"),
            ("trays", "TRAYS"),
            ("fiber", "FIBRES"),
            ("strapping", "STRAPPING"),
            ("other", "OTHER APPLICATIONS"),
        )
    }

    # 3,005 is landfill and losses. Collected is bottles plus trays.
    assert collected == 2690 + 300 == market - 2005
    assert collected - sorted_ == 300
    assert sorted_ == fed + 90
    assert collected - 2690 + fed - made + 2005 == 3005
    assert made == output == sum(uses.values()) == 1900
    assert "approximately 73%" in yields
    assert round(made / fed * 100) == 73
    return {
        "year": 2022,
        "market": market,
        "collected": collected,
        "input": fed,
        "output": made,
        "uses": uses,
    }


def main():
    latest = us()
    out = {"us": latest, "eu": europe(), "history": history(latest)}
    text = json.dumps(out, indent=2)
    row = r"\[\s+(\d+),\s+(\d+),\s+(\d+),\s+(\d+)\s+\]"
    OUT.write_text(re.sub(row, r"[\1, \2, \3, \4]", text) + "\n")
    eu = out["eu"]
    print(f"US: {latest['sold'] / latest['market']:.1%} sold, "
          f"{latest['flake'] / latest['market']:.1%} clean flake")
    print("Europe per 100 kg: " + ", ".join(
        f"{eu[key] / eu['market']:.1%} {key}" for key in ("collected", "input", "output")
    ) + f", {eu['uses']['bottles'] / eu['market']:.1%} bottles")


main()
