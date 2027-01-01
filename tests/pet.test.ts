import test from 'node:test'
import assert from 'node:assert/strict'
import pet from '../public/data/pet.json'
import sources from '../public/data/sources.json'

const total = (uses: Record<string, number>) =>
  Object.values(uses).reduce((sum, value) => sum + value, 0)
const percent = (part: number, whole: number) =>
  Math.round((1000 * part) / whole) / 10

test('US PET bottles, 2018, add up and give the printed rates', () => {
  const { us } = pet
  assert.equal(1183 + 91, us.flake)
  assert.equal(us.exported, 91)
  assert.equal(1676 + 140, us.sold)
  assert.equal(total(us.uses), 1585)
  assert.equal(us.uses.bottles, 425 + 103)
  assert.equal(percent(us.sold, us.market), 29) // 1,816 / 6,270
  assert.equal(percent(us.flake, us.market), 20.3) // 1,274 / 6,270
})

test('European PET, 2022, adds up from the market to the products', () => {
  const { eu } = pet
  assert.equal(eu.collected, 2690 + 300)
  assert.equal(eu.collected, eu.market - 2005)
  // Figure 1: 90 exported, and 3,005 is the weight lost, not the weight collected.
  assert.equal(eu.collected - 2690 + 2600 - 1900 + 2005, 3005)
  assert.equal(eu.input, 2600)
  assert.deepEqual(eu.uses, {
    bottles: 910,
    trays: 475,
    fiber: 285,
    strapping: 115,
    other: 115,
  })
  assert.equal(total(eu.uses), eu.output)
  assert.equal(eu.output, 1900)
  assert.equal(percent(eu.output, eu.input), 73.1) // the report says about 73%
  assert.equal(percent(eu.collected, eu.market), 59.9) // 2,990 / 4,995
  assert.equal(percent(eu.input, eu.market), 52.1) // 2,600 / 4,995
  assert.equal(percent(eu.output, eu.market), 38) // 1,900 / 4,995
  assert.equal(percent(eu.uses.bottles, eu.market), 18.2) // 910 / 4,995
})

test('The US history runs from 1995 to 2018 and flake stays under sales', () => {
  const years = pet.history.map(([year]) => year)
  assert.deepEqual(
    years,
    Array.from({ length: 24 }, (_, i) => 1995 + i),
  )
  for (const [year, shelves, sold, flake] of pet.history)
    assert(shelves > sold && sold > flake && flake > 0, String(year))
  const [, shelves, , flake] = pet.history[0]
  assert.equal(percent(flake, shelves), 31.9) // 622 / 1,950
  const { us } = pet
  assert.deepEqual(pet.history.at(-1), [us.year, us.market, us.sold, us.flake])
})

test('The US history gives the rates that Table 6 prints, p. 21', () => {
  const printed = [
    31.9, 26.0, 22.7, 19.6, 18.8, 18.0, 17.5, 15.3, 15.5, 17.3, 18.9, 19.4,
    19.0, 20.9, 20.9, 20.8, 19.2, 21.1, 22.6, 21.6, 21.7, 20.1, 20.9, 20.3,
  ]
  pet.history.forEach(([year, shelves, , flake], i) =>
    // 2017 prints 20.9 for 20.95.
    assert(Math.abs((100 * flake) / shelves - printed[i]) < 0.1, String(year)),
  )
  assert.deepEqual(pet.history.slice(7, 9), [
    [2002, 4007, 797, 613],
    [2003, 4292, 841, 667],
  ])
})

test('Every PET figure links to its page in the right report', () => {
  const napcor =
    'https://plasticsrecycling.org/wp-content/uploads/2024/08/2018-Post-consumer-PET-Recycling-Activity.pdf#page='
  const icis =
    'https://cjp-rbi-icis.s3.eu-west-1.amazonaws.com/wp-content/uploads/sites/7/2024/04/02155751/PET-Market-in-Europe-State-of-Play_2022-data.pdf#page='
  const urls = {
    petSold: napcor + 9,
    petFlake: napcor + 11,
    petUses: napcor + 13,
    petHistory: napcor + 21,
    petFlow: icis + 6,
    petYield: icis + 14,
    petEnds: icis + 16,
    petnew: 'https://napcor.com/news/2025-pet-recycling-report-press-release/',
  } as const
  for (const [key, url] of Object.entries(urls)) {
    const [label, link] = sources[key as keyof typeof urls]
    assert(label, key)
    assert.equal(link, url, key)
  }
})
