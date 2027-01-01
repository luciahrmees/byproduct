# What survives the mill?

[Source notes](../../docs/SOURCES.md) identify the original reports. Keep national sorting estimates separate from factory yields and sale prices. Record the function of the finished material and the alternative before calculating savings.

## The Periodic Table of Recycling

[The interactive table](https://byproduct.io/materials/periodic) uses 36 examples from 30 groups. Every tile links to its evidence. [The selection](../../public/src/periodic.ts) includes paired routes for PET, HDPE, PP, LDPE, glass and liquid cartons. Adjacent comparisons can have different baselines.

The build generates [recycling.csv](https://byproduct.io/research/recycling.csv) directly from the 54 reviewed reports. Each axis has a route value, reference value, original unit, rounded change, direction and a separate field for one-sided observations. Empty values stay empty. The change is 100 × (route − reference) / |reference|. A net credit can produce a decrease greater than 100%. The original units are preserved for replication. In EPA WARM, a ton of product is a US short ton.

For the plastic tiles see Uekert et al. (2023), [Supporting Information, Table S27](https://ndownloader.figshare.com/files/38814830#page=44), [DOI](https://doi.org/10.1021/acssuschemeng.2c05497.s001). Per unit of resin the HDPE emissions pairs are 0.280 vs. 1.27 and 2.40 vs. 1.27. Mechanical recycling and dissolution give −78% and +89% respectively. The modeled minimum selling price excludes retail markup. Tox measures potential human toxicity. Point estimates in that column carry substantial uncertainty. Collection and sorting fall outside the resin comparison.

The CSV separates household action, impact and assumed destination. For [loose foil](https://byproduct.io/check/foil) and [used cling wrap](https://byproduct.io/check/cling), `Not recyclable` applies to ordinary mixed recycling. These rows leave `assumed_destination` empty and `impact_verdict` unknown. The aluminum recovered in an incinerator study and the film sold in a household study measure distinct steps. Neither belongs in a manufacturing yield column.

Landfill is the household default for a reviewed hard-to-sort item without a verified route. It supplies no numerical rate. A separate collection or specialty program can change that outcome. Compare [capsule data](https://byproduct.io/check/pod) with the [primary source notes](../../docs/SOURCES.md).

Build once with `npm run build`, start `npm run preview` and install the [browser test dependencies](../../tests/requirements.txt) with Chromium. From the repository root run the following in a second terminal, substituting the displayed origin if needed.

```sh
python3 research/materials/export_table.py http://localhost:8787 .cache/table
cp .cache/table/periodic-table.png .cache/table/periodic-preview.png public/static/images/
npm test
npm run seo:check
```

The exporter also writes a one-page PDF with links to the live studies. Check the print, phone and link-preview versions after changing any number, image or label.

## The recycling symbol, to scale

[The page](https://byproduct.io/materials/symbol) compares what the three arrows promise with the weight that gets through. The US rows come from the 2024 *State of Recycling* report. With Poppler installed run the following from the repository root.

```sh
python3 research/materials/households.py
```

It downloads the report to `.cache/households`, checks its SHA-256 and writes [the snapshot](../../public/data/households.json) in US short tons. `generated` and `sold` are printed in Figure 14. `lost` is the length of a bar in Figure 13, rounded to 100 tons, because the report prints no number there. `sorts` is the share the study assumes a sorting plant sells on. A changed report stops the script.

Collected is (sold + lost) / generated. For groups without a deposit it matches sold / sorts to a tenth of a point. Glass, aluminum cans and PET bottles also come back through deposit systems, where the study counts no loss. No row has a weight for the finished material. For PET, [two other reports](../pet/README.md) also weigh the clean plastic that recyclers make.

After changing a number or the drawing, rebuild and start the preview as above. Then replace the link preview.

```sh
python3 research/materials/export_symbol.py http://localhost:8787 public/static/images
```

## European observations

From the repository root install `requests` from [the research dependencies](../requirements.txt) and run `python3 research/materials/eurostat.py`. The extractor uses Eurostat JSON-stat tables, preserving each value and status as a pair. It stores source responses under `.cache/eurostat`. Point `EURO_CACHE` at an empty directory for a fresh revision.

[The checked snapshot](../../public/data/europe.json) includes the EU aggregate and every member state. A null value is an unresolved cell. Do not copy an EU average into an empty national result. Eurostat revises the series, so inspect the diff and the source flags before changing a baseline test.

For portable batteries, select `env_waspb` with `freq=A`, `time=2024`, `waste=W1606B` and `wst_oper=COL`. Store both tonnes and the reported percentage. Its denominator is average annual sales weight over 2022–24. Never substitute a metal yield or the single year's sales.

## Process comparisons

[impact.ts](../../public/src/impact.ts) holds study values with the recovered route first. [units.ts](../../public/src/units.ts) controls presentation. Keep the table, process detail and item view on the same data. The [tests](../../tests/evidence.test.ts) exercise scope, units, missing values and direction. Add a counterexample whenever a new route reverses the result for a material.
