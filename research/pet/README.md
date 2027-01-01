# How much of a PET bottle gets made into something new?

The [symbol page](https://byproduct.io/materials/symbol) leaves the third arrow blank. Its US source stops counting when a recycler buys the bottles, and its EU source stops when they enter a recycling plant. Two industry reports keep counting after that, and each one measures every step against the same starting weight.

In the US, recyclers turned 20 of every 100 lb of bottles into clean flake in 2018. In Europe, they made 38 kg of clean plastic in 2022 for every 100 kg of PET packaging sold, and 18 kg of that went into bottles.

| For every 100 that went on sale | US bottles in 2018 (lb) | European packaging in 2022 (kg) |
| --- | --- | --- |
| Were sold to recyclers (US) or collected (Europe) | 29.0 | 59.9 |
| Reached recyclers | not used | 52.1 |
| Became clean plastic | 20.3 | 38.0 |
| Went into bottles | unknown | 18.2 |

For the US, we divide 1,816 and 1,274 by 6,270 million lb. US recyclers made 1,183 million lb of that flake. NAPCOR estimated that exported bottles yielded the other 91.

For Europe, we divide 2,990, 2,600, 1,900 and 910 by 4,995 thousand tonnes. The report combines the EU with the UK, Norway and Switzerland, so never label it as an EU figure.

See how the page shows this on [desktop](page-desktop.png) and on a [phone](page-phone.png).

## Where the numbers come from

- NAPCOR represents companies that make PET packaging. It published [_Postconsumer PET Recycling Activity in 2018_](https://plasticsrecycling.org/wp-content/uploads/2024/08/2018-Post-consumer-PET-Recycling-Activity.pdf) in December 2019 and counts in million lb. See p. 4 for Figure 1, p. 9 for the 1,816 sold out of 6,270, p. 11 for the flake rate, p. 13 for what recycled PET became, p. 18 for Table 3, p. 20 for Table 5 and p. 21 for Table 6.
- ICIS wrote [_PET Market in Europe: State of Play_](https://cjp-rbi-icis.s3.eu-west-1.amazonaws.com/wp-content/uploads/sites/7/2024/04/02155751/PET-Market-in-Europe-State-of-Play_2022-data.pdf) and counts in thousand tonnes. The cover and the [announcement](https://www.plasticsrecyclers.eu/news/pet-on-the-road-to-circularity-but-disparities-are-creating-potholes/) also name four trade groups: Plastics Recyclers Europe, Petcore Europe, UNESDA Soft Drinks Europe and Natural Mineral Waters Europe. Each PDF page shows two printed pages. Figure 1 is on PDF p. 6, the 73% yield on p. 13, Figure 18 on p. 14 and Figure 20 on p. 16.

Anyone can download both PDFs, but neither says whether we may republish it. We keep only the figures we cite. The script checks the SHA-256 of each file.

## What would prove us wrong

- NAPCOR or ICIS could correct its figures, or publish a new report that finds a different weight.
- Recyclers' records could show that they made most of a year's flake from bottles they bought the year before.
- Trade or collection data could contradict Figure 1 in the European report. ICIS itself calls that figure illustrative.

## How far you can take these numbers

- Don't rank the US against Europe. The reports cover different years and products, and they count differently.
- Don't multiply the US end uses by 20.3. They cover all 1,585 million lb of recycled PET that US and Canadian factories used, including imports and plastic that was never a bottle. That is why we can't say how much of a US bottle became a bottle again.
- Don't read the European total as a figure for one country. The report says that yields range from the high 40s to over 70%, depending on the country.
- Old bottles are sold with caps, labels, leftover drink and dirt, which recyclers then remove. In the US, the 1,816 includes them but the 6,270 counts only PET, so the two don't match exactly. The European report says caps and labels make up about 10% of what gets collected.
- The European 100 kg includes trays and film, so not all of it started as a bottle.
- NAPCOR starts from the resin that US bottle makers used, then adjusts it. It leaves out bottles smaller than 8 oz.
- European recyclers also buy bales from abroad, and Figure 1 doesn't separate them. ICIS found no accurate 2022 data on how many non-drink bottles were collected.
- A factory still has to melt the clean plastic into a product. Neither report counts what gets lost then.

## What we couldn't settle

- We found no full US report after 2018. NAPCOR's [2025 announcement](https://napcor.com/news/2025-pet-recycling-report-press-release/) says recyclers bought 29.0% of bottles, the same as in 2018, but it doesn't say how much flake they made. Its [2024 announcement](https://napcor.com/news/2024-pet-recycling-report-press-release/) says US and Canadian recyclers turned 85.2% of everything they took in into something they could sell. That figure includes byproducts and starts from a different weight, so we don't use it.
- NAPCOR's Table 5 doesn't add up for 1995. It prints 496 and 153, which make 649, but gives the total as 622. We use the printed total, which works out to 31.9 lb for every 100. The parts would give 33.3. Every other year adds up.
- The 3,005 in the European Figure 1 is easy to misread. It counts what was buried, burned or lost. To get what was collected, add 2,690 and 300, or subtract 2,005 from 4,995.
- [Issue #6](https://github.com/Tokens4Humanity/byproduct/issues/6) asks whether a deposit turns more old bottles into new ones. We don't answer that here. The 18.2 kg covers all PET packaging, in countries with and without deposits. Lithuania started charging a deposit in 2016, and Slovakia and Latvia followed in 2022. [ACR+](https://www.acrplus.org/media/origin/images/technical-reports/2023_ACR_Deposit_Refund_Systems_EU_Report.pdf) and [Reloop](https://www.reloopplatform.org/wp-content/uploads/2023/05/RELOOP_Factsheet_Performance_May2024_Web.pdf) say how much was collected before and after. To answer the question, someone still has to find official weights for the same years, compare a similar country that had no deposit, and find out how many of the collected bottles became bottles again. One lead: Figure 31 of the European report, on PDF p. 23, gives 2022 bottle collection rates for ten countries.
- `TODO_VERIFY`: how much flake US recyclers have made since 2018.
- `TODO_VERIFY`: how much plastic gets lost when a factory melts the flake.

## Run it yourself

Install Poppler, then run this from the repository root.

```sh
python3 research/pet/extract.py
npm test
```

The script downloads both reports to `.cache/pet` and writes [the numbers the page uses](../../public/data/pet.json) in their original units.
