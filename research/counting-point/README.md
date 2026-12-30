# How many recycled tonnes vanished when Europe moved the counting point?

**About 1.2 million tonnes of plastic packaging left the EU's 2020 recycling figure because the count moved, not because less was recycled. The range is 0.9 to 1.7 million.** Seven countries produced 2020 figures under both rules. Together they lost 922,000 tonnes of plastic, 611,000 of paper, 290,000 of glass and 118,000 of metal. The rest is an estimate.

![Published plastic recycling rate in 24 EU countries and our estimate on the new count, 2015 to 2022](counting-point.svg)

The EU plastic rate fell in 2020. On one count it probably rose. In the 24 countries with a 2020 figure, the published rate went from 41.4% to 37.6%. Recounting 2019 the new way gives 36.0%, with a range of 33.4% to 38.2%. At the top of that range the rate still slipped, by 0.6 points.

A second test, which compares countries that switched with those that did not, points the same way but **does not meet our own bar for proof**. Details are below.

## What moved

A bale leaves a sorting plant. The recycler then throws out labels, food, moisture and the wrong plastics. The old rules let countries count the bale. [Decision (EU) 2019/665](https://eur-lex.europa.eu/eli/dec_impl/2019/665/oj) counts what enters the recycling step after that. Countries first applied it to different years.

Nothing here suggests that anyone broke a rule. Each number followed the rules in use at the time. The new count is still not output. More can be lost later. For plastic, the German agency says the new point sits very close to the output.

## Tonnes that left the count in 2020

Thousand tonnes, with the share of the old figure. Only countries with both counts for the same year.

| Country | Plastic | Metals | Glass | Paper |
| --- | ---: | ---: | ---: | ---: |
| Germany | 405 (21%) | 60 (7%) | 142 (5%) | 493 (7%) |
| Spain | 172 (20%) | 18 (6%) | 79 (8%) | 31 (1%) |
| Italy | 164 (14%) | 17 (4%) | −1 (0%) | −2 (0%) |
| Netherlands | 96 (26%) | 16 (8%) | 64 (14%) | 0 (0%) |
| Hungary | 37 (24%) | 5 (7%) | 0 (0%) | 6 (1%) |
| Finland | 30 (42%) | 3 (6%) | 5 (7%) | 84 (20%) |
| Austria | 19 (20%) | not filed | not filed | not filed |
| **Both counts exist** | **922** | **118** | **290** | **611** |
| **EU estimate** | **1,184** | **165** | **506** | **721** |
| Range | 923–1,703 | 87–365 | 291–890 | 417–2,850 |

The EU estimate adds the other countries that moved the point. It uses their written loss rate, or the median of countries with evidence. The range uses the smallest and largest loss seen anywhere. It is not a confidence interval. The low end can fall below the seven-country sum because a few filed losses are negative. [results.json](results.json) has every country.

- **Plastic is solid in direction.** Every country that moved its point and filed both counts lost plastic, in every year filed. Losses run from 14% to 42%. Estonia filed two equal rates for 2019. Slovakia never switched and its two rates match, as they should.
- **Paper is weak.** The top of its range comes from Finland alone. Finland's old paper rate was above 100%, so more than the counting point changed there. Without Finland the top falls to 1,650.
- **Germany's 2019 paper loss was larger, 813 thousand tonnes.** The new count also takes only the fiber of drink cartons, so part of the gap is composition. We leave that year out of the headline.
- **Wood is left out.** In Italy and Finland the gap between old and new wood figures is mostly repaired pallets leaving the recycling column.

## When each country switched

The Eurostat [country notes](https://ec.europa.eu/eurostat/cache/metadata/Annexes/env_waspac_esms_an_PACK_Country_Specific_Notes_RY.pdf) already state most first years in prose. We joined them with the national quality reports and the break flags. A brief search found no such table. [switch.csv](switch.csv) holds the wording and the flags.

"Deducted" means losses after sorting are taken off, or waste is weighed on entry to recycling. "Sorting output" means the new rules are in use but the weighing stays at the sorting plant.

| Country | First year | Notes | National report | What is measured now | Conflict or caution |
| --- | --- | --- | --- | --- | --- |
| Austria | 2020 | p. 2 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_at.htm) | Deducted |  |
| Belgium | 2020 | p. 3 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_be.htm) | Deducted |  |
| Bulgaria | Never | none | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_bg.htm) | Recycler gate before and after | Old rules, but the report says the point would not change the result |
| Cyprus | 2020 | p. 4 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_cy.htm) | Sorting output | Only impurities of about 3% are taken off exports |
| Czechia | 2020 | p. 5 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_cz.htm) | Sorting output | The new point is where the old rule put it. The flag says the definition differs |
| Germany | 2019 | p. 6 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_de.htm) | Deducted | Own report says 2020. The break flag in the published series is on 2019 |
| Denmark | 2020 | p. 7 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_dk.htm) | Deducted | Loss rates were replaced by a yearly model from 2021 |
| Estonia | 2019 | p. 8 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_ee.htm) | Deducted | Generation was also re-estimated in 2019 |
| Greece | Not documented | none | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_el.htm) | Not clear | First year is not documented |
| Spain | 2020 | p. 11 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_es.htm) | Deducted |  |
| Finland | 2020 | p. 12 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_fi.htm) | Deducted | Metals already excluded non-target material |
| France | 2020 | p. 13 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_fr.htm) | Deducted |  |
| Croatia | 2020 | p. 14 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_hr.htm) | Deducted |  |
| Hungary | 2020 | p. 14 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_hu.htm) | Deducted |  |
| Ireland | 2019 | p. 15 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_ie.htm) | Sorting output | No tonnage from final plants abroad. Cement use left recycling in the same year |
| Italy | 2020 | p. 17 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_it.htm) | Deducted | Much of the change may have come earlier |
| Lithuania | 2020 | p. 18 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_lt.htm) | Deducted |  |
| Luxembourg | 2020 | p. 19 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_lu.htm) | Deducted |  |
| Latvia | 2020 | p. 20 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_lv.htm) | Deducted | The report also says no method is given for recording losses |
| Malta | 2020 | p. 21 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_mt.htm) | Sorting output | Recycler yields for plastic came later |
| Netherlands | 2020 | p. 22 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_nl.htm) | Deducted |  |
| Poland | 2022 | none | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_pl.htm) | Not clear | Absent from the Eurostat notes. The data source for recovery changed in the same year |
| Portugal | 2020 | p. 23 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_pt.htm) | Sorting output | Uses the derogation. The point did not move |
| Romania | 2020 | p. 24 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_ro.htm) | Deducted | The break flag is one year before the note |
| Sweden | 2020 | p. 25 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_se.htm) | Not clear | Own report says 2021. The agency says it cannot verify the point used by the schemes |
| Slovenia | 2020 | p. 26 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_si.htm) | Deducted | Residue from mixed packaging was counted as recycled until 2021 |
| Slovakia | Never | p. 27 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_sk.htm) | Recycler gate before and after |  |
| Iceland | 2021 | p. 28 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_is.htm) | Sorting output | Partial |
| Liechtenstein | Never | p. 28 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_li.htm) | Not clear |  |
| Norway | 2020 | p. 29 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_no.htm) | Deducted |  |
| Northern Ireland | 2020 | p. 30 | [report](https://ec.europa.eu/eurostat/cache/metadata/EN/env_waspac_esmswap_xi.htm) | Recycler gate before and after | Series starts in 2019 or 2020 |

Of 24 EU countries with a documented first year, only eight carry a break flag on plastic in that year. A reader who trusts the flags will miss the change in the other 16.

The Netherlands shows how it worked. Its [national monitor](https://www.verpact.nl/sites/default/files/2022-03/Monitoren%202020.pdf) gives 368 thousand tonnes of plastic for 2020 and says the new method starts in 2021. Eurostat holds 272 for the same year and the same waste total. That is exactly 26% less, the middle of the loss range the monitor prints.

## Does the natural experiment agree?

[The plan](PROTOCOL.md) was committed before we read any country value from 2019 on. It was not blind. We knew the EU headline.

We compared 16 countries that switched in 2020 with countries whose rules stayed put.

| Change against controls | 2019 to 2020 | p, two-sided | p, fall only |
| --- | ---: | ---: | ---: |
| Plastic tonnes | −12.9% | 0.08 | 0.02 |
| Plastic rate | −19.0% | 0.02 | 0.001 |
| Paper tonnes | −4.2% | 0.34 | 0.17 |
| Metals tonnes | −2.4% | 0.77 | 0.41 |
| Glass tonnes | −1.8% | 0.82 | 0.43 |

**We do not call this confirmation.** The plan asked for p below 0.05 and failed to say one-sided or two-sided. The stricter reading fails. The plan also said a fall in the countries that kept weighing at the sorting plant would count against us. Those four fell by 23%. Czechia and Malta drive that. Czechia's own definition moved in 2020, so it was a poor placebo. We picked it before looking, so it stays.

What held up:

- **Quiet years were quiet.** The same plastic contrast gave −0.7% in 2016, +1.6% in 2017, +0.4% in 2018 and −0.5% in 2021.
- **No single country makes the result.** Leaving out each in turn gives −10.7% to −14.9% for plastic.
- **Higher written losses went with bigger falls.** The slope is 0.53 across 13 country and material pairs (p = 0.01). A perfect match would be 1. In 2016, 2017, 2018 and 2021 it was not above zero beyond chance. Pairs from one country are not independent, so this p-value is too kind.

What did not:

- From 2019 to 2021, with two more controls, plastic shows −13.3% but p = 0.21.
- Exports and home recycling split too few countries to say anything.
- One metals placebo, in 2017, came out at p = 0.045. With 16 placebo tests one such result is expected.
- Glass fell 11% against controls in 2019, when three controls themselves switched. That year is not a clean placebo and was not in the plan.

**Other causes.** Controls lived through the pandemic too. Countries that switched also reported more plastic waste in 2020 than controls did. That is why the rate falls more than the tonnes. Neither can explain a gap between two counts of the same year.

## Plastic recycling before the change, on the new count

All 27 EU countries. Percent of plastic packaging waste, and thousand tonnes.

| Year | Published | Our estimate | Range | Published kt | Estimate kt | Range kt |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2015 | 40.5 | 33.4 | 30.6–35.8 | 5,529 | 4,562 | 4,176–4,891 |
| 2016 | 42.4 | 34.9 | 31.7–37.6 | 5,948 | 4,897 | 4,454–5,275 |
| 2017 | 41.7 | 34.3 | 31.3–36.9 | 6,063 | 4,991 | 4,554–5,364 |
| 2018 | 41.4 | 34.1 | 31.1–36.6 | 6,139 | 5,051 | 4,610–5,425 |
| 2019 | 41.1 | 35.7 | 32.7–38.2 | 6,272 | 5,449 | 4,995–5,832 |

[back-series.csv](back-series.csv) has every country, year and material. The estimate assumes the loss rate was the same before 2020 as in the years with evidence. Nobody can check that. Sorting may have been worse, or better.

When we hide one country's 2020 plastic loss and guess it from the others, the guess misses by 6.5 points on average. Treat single-country rows without their own evidence as rough.

## Limits

- **The two counts are often one count and a loss rate.** The Dutch 2020 filing is one. Austria used a flat 20%. A Dutch survey of recyclers then found 30% for 2021. The size of the loss is only as good as those rates.
- Bulgaria, Greece and Poland have no 2020 value. That left four controls instead of six and cut the power of the test.
- "Real recycling" here means input to the recycling step.
- France, Belgium, Romania, Sweden and Denmark supply much of the unmeasured part. None gave a loss rate we could find.
- Older editions of the quality reports could not be opened. Current ones may describe a later method.
- The German 2020 metals total does not equal the sum of its parts. The parts would give 81 thousand tonnes, not 60.
- For all packaging together, the old-rule rates filed for Austria, Germany and Estonia equal their plastic rates. They look like a copying slip, so we do not use them.

## Changes from the plan

The German and Dutch national tables were added after the plan. The missing 2020 controls were found after it. Wood was dropped when we saw repair moving. The dose test uses written loss rates as planned. The version with both-count losses is in the results but shares a number with the outcome.

## What would change this page

A country publishing both counts for 2018 or 2019. A French or Belgian loss rate. Any filing where the plastic gap is near zero after the point moved.

## Repeat it

Python 3.11 or later, no packages. Run from the repository root.

```sh
python3 research/counting-point/counting.py
python3 -m unittest discover -s research/counting-point
```

`counting.py` rebuilds the results, the back series and the chart from the files here. To download Eurostat again, run `python3 research/counting-point/fetch.py`. New revisions will change the numbers. Ours carry the update of 10 November 2026.

## Sources and earlier work

- Eurostat, [Packaging waste by waste management operations](https://ec.europa.eu/eurostat/databrowser/product/view/env_waspac), `env_waspac`, tonnes and percent, 2010 to 2024. The old-rule rate is unit `RT_T2008`. Its [metadata](https://ec.europa.eu/eurostat/cache/metadata/en/env_waspac_esms.htm) explains the units. Eurostat allows reuse with credit.
- Eurostat, [Plastic packaging waste: 38% recycled in 2020](https://ec.europa.eu/eurostat/web/products-eurostat-news/-/ddn-20221020-1). It already put the fall down to stricter rules. We add the size.
- German Environment Agency, old and new figures side by side: [2019, table 65](https://www.umweltbundesamt.de/system/files/medien/1410/publikationen/2021-11-23_texte_148-2021_aufkommen-verwertung-verpackungsabfaelle-deutschland-2019_bf.pdf), [2020, table 67](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/109_2022_texte_aufkommen_und_verwertung_von_verpackungsabfaellen.pdf), [2021, table 77](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/162_2023_texte_aufkommen_verpackungsabfaelle.pdf), [2022, table 76](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/156_2024_texte_verpackungsabfaelle_2022.pdf), [2023, table 77](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-05/66_2026_TEXTE.pdf).
- Verpact, the Dutch producer organization: [monitor 2020, page 5 of the PDF](https://www.verpact.nl/sites/default/files/2022-03/Monitoren%202020.pdf), [filing 2021, section 3.4](https://verpact.nl/sites/default/files/2022-10/Toelichting%20op%20het%20Verslagleggingsformulier%20Recycling%20Verpakkingen.%20Resultaten%20Recycling%20Verpakkingen%202021.pdf), [filing 2022, section 3.5](https://www.afvalfondsverpakkingen.nl/sites/default/files/2023-08/AFV_toelichting_verslagleggingsform_22_04.pdf). It is paid for by packaging producers. Its 2021 and 2022 tonnes match Eurostat's.
- European Court of Auditors, [special report 16/2024](https://eca.europa.eu/ECAPublications/SR-2024-16/SR-2024-16_EN.pdf), paragraphs 47 to 53. It found that late rules and loss rates without a common method hurt comparability.
