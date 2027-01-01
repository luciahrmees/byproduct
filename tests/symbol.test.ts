import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import App from '../public/src/App'
import { PetLoop, showsPetLoop } from '../public/src/PetLoop'
import { SymbolPage } from '../public/src/SymbolPage'
import { UsUnits } from '../public/src/units'
import { Stats } from '../public/src/Stats'
import { country } from '../public/src/rules'
import {
  amounts,
  countries,
  euShares,
  groups,
  materials,
  thicker,
  usShares,
} from '../public/src/symbol'
import households from '../public/data/households.json'

const near = (actual: number | null, expected: number, within = 0.00005) =>
  assert(
    actual != null && Math.abs(actual - expected) < within,
    actual + ' is not ' + expected,
  )

test('Every arrow of a US symbol divides by the weight thrown out in the same row', () => {
  // Worked by hand from Figure 14, p. 24. The first arrow adds the sorting loss
  // drawn in Figure 13, p. 23.
  const [bottles, sold] = usShares('pet')
  near(sold, 0.2846) // 971,215 / 3,412,310
  near(bottles, 0.3154) // (971,215 + 105,000) / 3,412,310
  near(usShares('cardboard')[1], 0.3158) // 2,371,572 / 7,509,483
  near(usShares('film')[1], 0.00095, 0.00001) // 4,569 / 4,787,126
  near(usShares('steel')[1], 0.1929) // 231,156 / 1,198,282
})

test('Weight collected fits the sorting share that the study assumes', () => {
  assert.equal(materials.length, 14)
  for (const { key } of materials) {
    const row = households[key]
    const [collected, sold] = usShares(key)
    assert(collected! > sold! && collected! < 1, key)
    // All the loss of a group happens at a sorting plant. Deposit returns skip
    // the plant, so bottles and cans must lose less than the assumed share.
    const atMost = row.sold / row.sorts / row.generated
    if (row.deposit) assert(collected! < atMost, key)
    else near(collected, atMost, 0.001)
  }
})

test('A step without a published weight stays unknown on both sides of the Atlantic', () => {
  for (const { key } of materials) assert.equal(usShares(key)[2], null, key)
  for (const { code } of groups)
    for (const place of ['EU27_2020', 'DE', 'RO']) {
      const [collected, , made] = euShares(code, place)
      assert.equal(collected, null)
      assert.equal(made, null)
    }
  for (const place of ['BG', 'HU', 'RO'])
    assert.equal(euShares('W150102', place)[1], null, place)
  // 1,618,510 / 3,154,410 tonnes of German plastic packaging.
  near(euShares('W150102', 'DE')[1], 0.513, 0.0002)
})

test('Printed amounts add up to 100 and never round a trace to zero', () => {
  assert.deepEqual(amounts([0.3154, 0.2846, null]), [
    { kept: '32', lost: '68' },
    { kept: '28', lost: '72' },
    null,
  ])
  // Below ten, one decimal for the whole symbol so its arrows compare.
  assert.deepEqual(amounts([0.1201, 0.0846, null]), [
    { kept: '12.0', lost: '88.0' },
    { kept: '8.5', lost: '91.5' },
    null,
  ])
  assert.deepEqual(amounts([0.0024, 0.00095, null]), [
    { kept: '0.2', lost: '99.8' },
    { kept: '0.1', lost: '99.9' },
    null,
  ])
  assert.deepEqual(amounts([null, 0.0002, null])[1], {
    kept: '<0.1',
    lost: '>99.9',
  })
  assert.deepEqual(amounts([null, 0, null])[1], { kept: '0', lost: '100' })
  // Sweden reports 99.5% for paper. That is not everything.
  assert.deepEqual(amounts([null, 0.995, null])[1], {
    kept: '99.5',
    lost: '0.5',
  })
  // Cyprus credits 7,955 tonnes of steel against 3,453 thrown out.
  assert.deepEqual(amounts(euShares('W15010402', 'CY'))[1], {
    kept: '230',
    lost: null,
  })
})

test('A line widened to stay visible says by how much', () => {
  // The band is 9.41 units wide. At 6.25 px per unit it is 58.8 px, so 0.0954% is
  // 0.056 px. Two pixels are 36 times that.
  assert.equal(thicker(4569 / 4787126, 6.25), 36)
  assert.equal(thicker(0.2846, 6.25), 1) // 16.7 px
  assert.equal(thicker(0.0114, 6.25), 3) // 0.67 px
  assert.equal(thicker(null, 6.25), 1)
  assert.equal(thicker(0, 6.25), 1)
})

test('Countries that report more than 100% or nothing never lead the list', () => {
  const steel = countries('W15010402')
  assert.equal(steel.length, 27)
  assert(!steel.some((p) => p.country === 'EU27_2020'))
  assert.deepEqual(
    steel.slice(0, 2).map((p) => p.country),
    ['BE', 'NL'], // 98.8% and 97.2%
  )
  assert.deepEqual(
    steel.slice(-5).map((p) => p.country),
    ['CY', 'PL', 'BG', 'HU', 'RO'], // 230.4%, 109.3%, then no figures
  )
})

const page = (() => {
  const html = renderToString(createElement(App, { path: '/materials/symbol' }))
  return html.replace(/<!-- -->/g, '').replace(/&#x27;/g, '’')
})()
const text = page.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

test('The page is complete before any script runs', () => {
  assert.match(text, /Theory .*100 lb collected/)
  assert.match(text, /Practice .*32 lb collected .*28 lb sold for recycling/)
  assert.match(text, /\? made into new things Not counted/)
  assert.match(text, /modeled estimates/i)
  assert.doesNotMatch(text, /NaN|undefined|Infinity|\bkg\b|tonne/)
})

const words = (html: string) =>
  html
    .replace(/<!-- -->/g, '')
    .replace(/&#x27;/g, '’')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')

const loopOf = (html: string) =>
  /<section class="pet-loop".*?<\/section>/.exec(html)![0]
const european = (code: string) =>
  renderToString(
    createElement(
      UsUnits.Provider,
      { value: false },
      createElement(SymbolPage, { place: country(code), setPlace() {} }),
    ),
  ).replace(/<!-- -->/g, '')
const linked = (html: string) =>
  [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
const says = (shown: string, sentences: string[]) => {
  for (const sentence of sentences) assert(shown.includes(sentence), sentence)
}
function bars(html: string, shares: number[]) {
  const widths = [...html.matchAll(/style="width:([\d.]+)%"/g)]
  assert.equal(widths.length, shares.length)
  widths.forEach((width, i) => near(Number(width[1]), shares[i]!, 0.01))
}

test('US bottles are followed past the sale to clean flake', () => {
  const section = loopOf(page)
  const shown = words(section)
  says(shown, [
    'In 2018, 20 of every 100 lb of PET bottles became clean plastic.',
    'went on sale 100 lb were sold for recycling 29 lb became clean flake 20 lb',
    'including imports',
    '41% fiber 33% bottles 17% sheet and film 8% strapping 1% other',
    '6,270 million lb of PET bottles went on sale in the US.',
    'bought 1,816 million lb of old bottles. NAPCOR says those bottles yielded 1,274 million lb',
    '29.0 lb were sold for recycling and 20.3 lb became flake.',
    'The 29 lb includes caps, labels, leftover drink and dirt',
    'exported bottles yielded 91 million lb',
    'bottles smaller than 8 oz.',
    'recyclers bought 29.0% of bottles in 2025, the same as in 2018.',
    'became 31.9 lb of clean flake. That fell to 15.3 lb in 2002, then climbed back to 22.6 lb in 2013. In 2018 it was 20.3 lb.',
  ])
  // 6,270 on sale, 1,816 sold, 1,274 flake.
  bars(section, [100, 28.96, 20.32])
  const napcor =
    'https://plasticsrecycling.org/wp-content/uploads/2024/08/2018-Post-consumer-PET-Recycling-Activity.pdf#page='
  assert.deepEqual(linked(section), [
    napcor + 9,
    napcor + 11,
    napcor + 13,
    napcor + 21,
    'https://napcor.com/news/2025-pet-recycling-report-press-release/',
  ])
})

test('EU plastic shows a European total, not the chosen country', () => {
  const section = loopOf(european('DE'))
  says(words(section), [
    'In 2022, Europe’s recyclers made 38 kg of clean plastic for every 100 kg of PET packaging sold.',
    'the EU, the UK, Norway and Switzerland in 2022.',
    'These numbers combine 30 countries, so they don’t describe Germany alone.',
    'went on sale 100 kg were collected 60 kg reached recyclers 52 kg became clean plastic 38 kg went into bottles 18 kg',
    '48% bottles 25% trays 15% fiber 6% strapping 6% other',
    'companies sold 4,995 thousand tonnes',
    'About 2,990 thousand tonnes were collected, and 2,600 thousand reached recyclers. They made 1,900 thousand tonnes of clean plastic, and 910 thousand of that went into bottles.',
    'The 100 kg includes trays and film, so not all of it started as a bottle.',
    'that works out to 59.9, 52.1, 38.0 and 18.2 kg.',
    'about 10% of what gets collected',
    'only PET, in 30 countries together, in 2022.',
    'Why does the symbol above say something else?',
  ])
  // 4,995 sold, 2,990 collected, 2,600 fed, 1,900 clean, 910 bottles.
  bars(section, [100, 59.86, 52.05, 38.04, 18.22])
  const icis =
    'https://cjp-rbi-icis.s3.eu-west-1.amazonaws.com/wp-content/uploads/sites/7/2024/04/02155751/PET-Market-in-Europe-State-of-Play_2022-data.pdf#page='
  assert.deepEqual(linked(section), [icis + 6, icis + 14, icis + 16])
})

test('The European note fits the place that was picked', () => {
  const show = (code: string) => words(loopOf(european(code)))
  assert.match(show('EU27_2020'), /That is more than the EU alone\./)
  assert.match(show('NL'), /don’t describe the Netherlands alone\./)
  const blank = show('RO')
  says(blank, [
    'Why is the symbol above blank? Eurostat has no 2024 figure for plastic packaging here. This report counts only PET, in 30 countries together, in 2022, so it can’t fill that gap.',
  ])
  assert.doesNotMatch(blank, /say something else/)
})

test('The PET section follows the picker and has a link from the symbol', () => {
  const at = (mark: string) => {
    assert(page.includes(mark), mark)
    return page.indexOf(mark)
  }
  assert(at('href="#pet-loop"') < at('symbol-market'))
  assert(at('symbol-market') < at('id="pet-loop"'))
  assert(at('id="pet-loop"') < at('Show the math'))
})

test('Only PET gets the extra section', () => {
  assert(showsPetLoop(true, 'pet', 'W150102'))
  assert(!showsPetLoop(true, 'film', 'W150102'))
  assert(showsPetLoop(false, 'film', 'W150102'))
  assert(!showsPetLoop(false, 'pet', 'W150107'))
  const show = (material: 'pet' | 'film') =>
    renderToString(
      createElement(PetLoop, {
        material,
        code: 'W150102',
        place: country('us'),
      }),
    )
  assert.equal(show('film'), '')
})

test('Shoppers see plain names, and the study’s own group stays in the math', () => {
  for (const { key, name } of materials) {
    assert.doesNotMatch(name, /PET|HDPE|\bPP\b|polyprop|aseptic|rigid/i)
    assert(text.includes(name), name)
    assert(page.includes(households[key].group.replace('&', '&amp;')), key)
  }
})

test('The math shows the EPA rate a reader may know, with its own scope', () => {
  // EPA Table 8: 910 of 3,130 thousand tons of PET bottles and jars.
  assert.match(text, /EPA.{0,80}2018.{0,80}29\.1%/)
  assert.match(text, /shops, offices and schools/)
})

test('Small household shares agree on the item and its symbol', () => {
  for (const [id, key] of [
    ['carton', 'carton'],
    ['yogurt', 'tub'],
  ] as const) {
    const stat = renderToString(
      createElement(Stats, { id, place: country('us') }),
    )
    const sold = amounts(usShares(key))[1]!.kept
    assert(stat.includes('>' + sold + '%</strong>'), id)
  }
})

test('An item links to its symbol only when the study has its group', () => {
  const link = (id: Parameters<typeof Stats>[0]['id'], place = 'us') =>
    /materials\/symbol\?material=(\w+)/.exec(
      renderToString(createElement(Stats, { id, place: country(place) })),
    )?.[1]
  assert.equal(link('bottle'), 'pet')
  assert.equal(link('pizza'), 'cardboard')
  assert.equal(link('cling'), 'film')
  assert.equal(link('glass', 'DE'), 'glass')
  // A foil lid is not a can, and a phone is not packaging.
  assert.equal(link('lid'), undefined)
  assert.equal(link('lid', 'DE'), undefined)
  assert.equal(link('phone'), undefined)
})
