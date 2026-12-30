# Plan, written before the outcome was read

Written 30 December 2026. Eurostat values from 2019 on had been downloaded but not printed or used.

## What the author had already seen

- Which cells exist and which carry a flag, for all years.
- Yearly changes from 2013 to 2018, used only to work out the smallest effect the test can see.
- Eurostat's public headline. The EU plastic rate went from 41% in 2019 to 38% in 2020.
- A search excerpt saying Germany's 2019 plastic rate rose.
- The country notes and national quality reports. Austria's note says plastic was "strongly affected".

This is not a blind preregistration. The classification of countries and the rules below were fixed before any country value for 2019 or later was read.

## Question

Decision (EU) 2019/665 moved the point where packaging counts as recycled. The old point was the output of a sorting plant. The new one is the input to the recycling step itself, after the recycler has removed what it cannot use. How many tonnes left the statistics because of that move, by material and country?

## Data

Eurostat `env_waspac`, tonnes generated and recycled by country, material and year. Its unit `RT_T2008` holds the rate under the old rules for countries that filed both. [switch.csv](switch.csv) gives each country's first year. [losses.csv](losses.csv) gives the loss rates countries wrote in their reports. Both files were made from documents alone.

## Groups

- **Deducted.** The report says losses after sorting are taken off, or the waste is weighed on entry to recycling.
- **Sorting output.** The country adopted the new rules, but its report still describes a weighing at the sorting output. We expect no fall here.
- **Not switched.** Slovakia and Bulgaria never. Poland until 2021.
- **Not clear.** Sweden, Greece. Left out of the main test.
- Iceland, Liechtenstein and Northern Ireland are left out. They have partial or missing series. Norway is outside the EU totals but inside the test.

## Tests

1. **Two books.** Where a country filed both rates in one year, loss = 1 − new rate / old rate. Missing tonnes = old rate × waste generated − recycled tonnes. Nothing else changes between the two numbers in principle, so this is the main measure of size.
2. **Natural experiment.** Change in log recycled tonnes from 2019 to 2020. Compare the deducted group that switched in 2020 with controls. Controls are countries that had switched already (Germany, Estonia, Ireland) and those that had not (Slovakia, Bulgaria, Poland). Both lived through the pandemic without a change of rules in 2020. Plastic is the main outcome. The p-value comes from reshuffling which countries switched.
3. **Dose.** Countries with a high written loss rate should fall more. Regress the change on log(1 − loss). A slope near 1 fits, a slope near 0 does not.

## Placebo and other causes

- The same comparison for 2016, 2017, 2018 and 2021, when no one in the groups switched.
- The sorting output group in 2020.
- Glass and paper, where losses are small, against plastic.
- Production: repeat with the recycling rate, which divides by waste generated.
- Exports: repeat for tonnes recycled at home and abroad.
- Leave out each country in turn. Use medians. Put Romania in 2019. Add Sweden. Add Greece as a control.

## Smallest effect we could see

From 140 country changes a year in 2014 to 2018, the spread of the yearly log change is 0.13 for plastic, 0.13 for glass, 0.09 for paper and 0.15 for metals. With 15 or 16 switchers and 6 controls the test has 80% power for a fall of about 16% in plastic and glass, 11% in paper and 18% in metals. Written losses are about 20% for plastic and 0 to 14% for the rest. So the test can speak about plastic. For glass and paper a null result would say little.

## Decision rules

- We say the move removed tonnes of a material if the two-book loss is above zero in most countries that filed both.
- We say the natural experiment confirms it only if the 2020 contrast for plastic has the expected sign with p below 0.05 and no placebo year does the same.
- If the two disagree we report both and lead with the disagreement.

## Estimate for earlier years

For 2015 to 2019, recycled tonnes × (1 − loss). The loss comes first from the country's own two books, then from its written loss rate, then from the middle of all countries with evidence. Low and high use the smallest and largest value in the same evidence. No correction for countries that did not move the point. "Real" here means input to recycling. It is still not output.

## What would change our mind

Two-book losses near zero. A 2020 fall of the same size in countries that did not switch. A fall in the sorting output group as large as in the deducted group.
