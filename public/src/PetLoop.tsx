import { ChevronDown } from 'lucide-react'
import europe from '../data/europe.json'
import pet from '../data/pet.json'
import { Receipts } from './common'
import type { Place } from './rules'
import { amounts, usShares, type EuCode, type MaterialKey } from './symbol'
import { mass, number, useUS } from './units'

// Each weight is set against everything sold, so it reads as out of 100.
const per = (weight: number, market: number) => (100 * weight) / market
const exact = (weight: number, market: number) => per(weight, market).toFixed(1)
// Clean flake for every 100 lb on sale, year by year.
const flakeRates = pet.history.map((row) => ({
  year: row[0]!,
  rate: per(row[3]!, row[1]!),
}))

export const showsPetLoop = (
  us: boolean,
  material: MaterialKey,
  code: EuCode,
) => (us ? material === 'pet' : code === 'W150102')

const names = {
  bottles: 'bottles',
  trays: 'trays',
  fiber: 'fiber',
  sheet: 'sheet and film',
  strapping: 'strapping',
  other: 'other',
}

// Of 100 bought, what is left at each step. "slice" is a share of the step above
// it, so the rest of that row went somewhere useful and is not drawn as lost.
function steps(us: boolean) {
  const { market, sold, flake } = pet.us
  const eu = pet.eu
  return us
    ? [
        { label: 'went on sale', share: per(market, market) },
        { label: 'were sold for recycling', share: per(sold, market) },
        { label: 'became clean flake', share: per(flake, market) },
      ]
    : [
        { label: 'went on sale', share: per(eu.market, eu.market) },
        { label: 'were collected', share: per(eu.collected, eu.market) },
        { label: 'reached recyclers', share: per(eu.input, eu.market) },
        { label: 'became clean plastic', share: per(eu.output, eu.market) },
        {
          label: 'went into bottles',
          share: per(eu.uses.bottles, eu.market),
          slice: true,
        },
      ]
}

function Uses({ us }: { us: boolean }) {
  const uses: Record<string, number> = us ? pet.us.uses : pet.eu.uses
  const total = Object.values(uses).reduce((sum, n) => sum + n, 0)
  const parts = Object.entries(uses).map(([key, weight]) => ({
    name: names[key as keyof typeof names],
    share: per(weight, total),
  }))
  // The largest slice reads first.
  parts.sort((a, b) =>
    a.name === 'other' ? 1 : b.name === 'other' ? -1 : b.share - a.share,
  )
  return (
    <figure className="pet-uses">
      <figcaption>
        <h3>What did recycled PET become?</h3>
        <p>
          {us
            ? `This counts all the recycled PET that US and Canadian factories used in ${pet.us.year}, including imports. The report doesn’t say what became of the ${Math.round(per(pet.us.flake, pet.us.market))} lb.`
            : `This shows how factories used the clean plastic that European recyclers made in ${pet.eu.year}.`}
        </p>
      </figcaption>
      <div className="pet-strip" aria-hidden="true">
        {parts.map((part) => (
          <i key={part.name} style={{ flexGrow: part.share }} />
        ))}
      </div>
      <ul>
        {parts.map((part) => (
          <li key={part.name}>
            <b>{Math.round(part.share)}%</b> {part.name}
          </li>
        ))}
      </ul>
    </figure>
  )
}

function HomesWeights() {
  const { year, market, sold, flake, exported } = pet.us
  const household = amounts(usShares('pet'))[1]!.kept
  const first = flakeRates[0]!
  const low = flakeRates.reduce((a, b) => (b.rate < a.rate ? b : a))
  const high = flakeRates
    .filter((row) => row.year > low.year)
    .reduce((a, b) => (b.rate > a.rate ? b : a))
  return (
    <>
      <p>
        In {year}, {number(market)} million lb of PET bottles went on sale in
        the US. Recyclers in the US and abroad bought {number(sold)} million lb
        of old bottles. NAPCOR says those bottles yielded {number(flake)}{' '}
        million lb of clean flake. For every 100 lb that went on sale,{' '}
        {exact(sold, market)} lb were sold for recycling and{' '}
        {exact(flake, market)} lb became flake.
      </p>
      <p>
        These figures come from NAPCOR, which represents companies that make PET
        packaging. The {Math.round(per(sold, market))} lb includes caps, labels,
        leftover drink and dirt, which recyclers then remove. The 100 lb counts
        only PET, so the two don’t match exactly. NAPCOR estimated that exported
        bottles yielded {exported} million lb of the flake. Some flake may come
        from bottles that recyclers bought the year before. NAPCOR leaves out
        bottles smaller than 8 oz. A factory still has to melt the flake into a
        product, and the report doesn’t count what gets lost then.
      </p>
      <p>
        <b>Why does the symbol above say {household} lb?</b> That study looks
        only at what homes throw out, and it came out in 2024. NAPCOR counts
        every bottle that went on sale in {year}, wherever people drank it. The
        two studies measure different things, so neither corrects the other.
      </p>
      <p>
        <b>Is anything newer?</b> NAPCOR says recyclers bought 29.0% of bottles
        in 2025, the same as in {year}. Its announcement doesn’t say how much
        flake they made.
      </p>
      <p>
        <b>Has it improved?</b> In {first.year}, every 100 lb that went on sale
        became {first.rate.toFixed(1)} lb of clean flake. That fell to{' '}
        {low.rate.toFixed(1)} lb in {low.year}, then climbed back to{' '}
        {high.rate.toFixed(1)} lb in {high.year}. In {year} it was{' '}
        {exact(flake, market)} lb. We use the total that NAPCOR printed for{' '}
        {first.year}, although its parts add up to slightly more.
      </p>
      <Receipts
        ids={['petSold', 'petFlake', 'petUses', 'petHistory', 'petnew']}
      />
    </>
  )
}

function EuropeWeights({ place }: { place: Place }) {
  const { year, market, collected, input, output, uses } = pet.eu
  const { rate } = europe[place.country as keyof typeof europe].W150102
  return (
    <>
      <p>
        In {year}, companies sold {number(market)} thousand tonnes of PET
        packaging in the EU, the UK, Norway and Switzerland. About{' '}
        {number(collected)} thousand tonnes were collected, and {number(input)}{' '}
        thousand reached recyclers. They made {number(output)} thousand tonnes
        of clean plastic, and {number(uses.bottles)} thousand of that went into
        bottles. For every 100 kg sold, that works out to{' '}
        {exact(collected, market)}, {exact(input, market)},{' '}
        {exact(output, market)} and {exact(uses.bottles, market)} kg. The 100 kg
        includes trays and film, so not all of it started as a bottle.
      </p>
      <p>
        ICIS wrote the report with groups that represent recyclers, PET makers
        and drinks companies. It calls its own flow chart illustrative. Some of
        the missing weight was never PET. Caps and labels make up about 10% of
        what gets collected, and there are leftovers and dirt too. Recyclers
        also buy some bales from abroad. A factory still has to melt the plastic
        into a product, and the report doesn’t count what gets lost then.
      </p>
      {typeof rate[0] === 'number' ? (
        <p>
          <b>Why does the symbol above say something else?</b> Eurostat counts
          all plastic packaging in the place you picked, in 2024. This report
          counts only PET, in 30 countries together, in {year}. They measure
          different things, so neither corrects the other.
        </p>
      ) : (
        <p>
          <b>Why is the symbol above blank?</b> Eurostat has no 2024 figure for
          plastic packaging here. This report counts only PET, in 30 countries
          together, in {year}, so it can’t fill that gap.
        </p>
      )}
      <Receipts ids={['petFlow', 'petYield', 'petEnds']} />
    </>
  )
}

// Follows PET past the point where the symbol above runs out of weights.
export function PetLoop({
  material,
  code,
  place,
}: {
  material: MaterialKey
  code: EuCode
  place: Place
}) {
  const us = useUS(),
    unit = mass(us)
  if (!showsPetLoop(us, material, code)) return null
  const clean = Math.round(
    us ? per(pet.us.flake, pet.us.market) : per(pet.eu.output, pet.eu.market),
  )
  return (
    <section
      className="pet-loop"
      id="pet-loop"
      aria-labelledby="pet-loop-title"
    >
      <h2 id="pet-loop-title">
        {us
          ? `In ${pet.us.year}, ${clean} of every 100\u00a0lb of PET bottles became clean plastic.`
          : `In ${pet.eu.year}, Europe’s recyclers made ${clean}\u00a0kg of clean plastic for every 100\u00a0kg of PET packaging sold.`}
      </h2>
      <p className="pet-scope">
        {us ? (
          `NAPCOR, an industry group, counted the PET bottles that went on sale in the US in ${pet.us.year}. We couldn’t find a newer report that goes this far.`
        ) : (
          <>
            Industry groups estimated what happened to the PET packaging sold in
            the EU, the UK, Norway and Switzerland in {pet.eu.year}.{' '}
            <b>
              {place.country === 'EU27_2020'
                ? 'That is more than the EU alone.'
                : `These numbers combine 30 countries, so they don’t describe ${place.country === 'NL' ? 'the ' : ''}${place.name} alone.`}
            </b>
          </>
        )}
      </p>
      <ol className="pet-bars">
        {steps(us).map((step) => (
          <li
            key={step.label}
            className={'slice' in step ? 'slice' : undefined}
          >
            <span>{step.label}</span>{' '}
            <b>
              {Math.round(step.share)} {unit}
            </b>
            <i aria-hidden="true">
              <i style={{ width: step.share + '%' }} />
            </i>
          </li>
        ))}
      </ol>
      <p className="pet-key">Red shows what didn’t make it that far.</p>
      <Uses us={us} />
      <details className="pet-math">
        <summary>
          How did we get {clean} {unit}? <ChevronDown size={16} />
        </summary>
        {us ? <HomesWeights /> : <EuropeWeights place={place} />}
      </details>
    </section>
  )
}
