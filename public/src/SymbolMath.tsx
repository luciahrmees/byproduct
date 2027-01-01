import { ChevronDown } from 'lucide-react'
import europe from '../data/europe.json'
import households from '../data/households.json'
import { Receipts } from './common'
import type { Id } from './catalog'
import { places, type Place } from './rules'
import { REPO } from './routes'
import { statusText, usa } from './Stats'
import {
  amounts,
  euShares,
  groups,
  materials,
  usShares,
  type EuCode,
  type MaterialKey,
  type Share,
} from './symbol'
import { number, plantMass } from './units'

// EPA rows that cover the same product. The other groups have no match.
const epaRow: Partial<Record<MaterialKey, Id>> = {
  cardboard: 'box',
  glass: 'glass',
  steel: 'steel',
  can: 'can',
  pet: 'bottle',
  jug: 'jug',
  film: 'bag',
}
// EPA 2018, table 5, p. 6. Thousand short tons generated and recycled.
const allPaper = ['Total paper and paperboard', 67390, 45970] as const
function epa(key: MaterialKey) {
  const id = epaRow[key]
  const [name, generated, recycled] =
    key === 'paper' ? allPaper : id ? usa[id]! : []
  return generated && recycled
    ? { name, rate: ((100 * recycled) / generated).toFixed(1) + '%' }
    : undefined
}
const lbs = (tons: number) => plantMass(tons, true)

function HomesMath({ material }: { material: MaterialKey }) {
  const { group, generated, sold, lost, sorts, deposit } = households[material]
  const known = epa(material)
  return (
    <>
      <p>
        The study calls this group {group}. US homes threw out {lbs(generated)}{' '}
        in a year. Buyers took {lbs(sold)}
        {deposit && ', including deposit returns'}.
      </p>
      <p>
        Collected adds back {lbs(lost)} lost at sorting plants. The study prints
        that loss as a bar without a number, so we measured the bar. It assumes
        plants sell on {Math.round(sorts * 100)}% of what they receive.
        {deposit &&
          ' Deposit returns skip the plant, so the study counts no loss for them.'}
      </p>
      <p>
        <b>Nobody weighed the national total.</b> The study averages samples of
        trash and recycling from homes in 33 cities and counties, taken in 2017
        to 2022, and multiplies by the number of US homes. The share collected
        comes from how many homes can recycle the item, how many take part and
        how much they put in. Some of those figures are assumptions. The study
        stops at the sale.
        {material === 'pet' &&
          ' The section above uses industry figures to follow bottles further.'}
        {material === 'film' && ' It does not track bags returned to stores.'}{' '}
        The Recycling Partnership, a nonprofit backed by more than 80 companies,
        published it in January 2024.
      </p>
      <p>
        <b>Why does EPA say something else?</b>{' '}
        {known
          ? `Its 2018 rate is ${known.rate} (${known.name}).`
          : 'Its 2018 tables have no matching rate for this group.'}{' '}
        EPA counts shops, offices and schools as well as homes, and builds its
        rates from industry production and recycling data.
        {material === 'steel' &&
          ' It also counts steel that magnets pull out at incinerators.'}{' '}
        This study counts homes only and starts at the bin. The years and the
        trash differ, so neither number corrects the other.
      </p>
      <Receipts
        ids={[
          'usres',
          'usresLoss',
          'usresMethod',
          'usresGroups',
          'usresFunds',
          'epa',
          'epaPackaging',
          'epaArrows',
        ]}
      />
    </>
  )
}
function EuropeMath({ code, place }: { code: EuCode; place: Place }) {
  const { rate, GEN, RCY } = europe[place.country as keyof typeof europe][code]
  const name = groups.find((g) => g.code === code)!.name.toLowerCase()
  return (
    <>
      <p>
        {typeof rate[0] !== 'number'
          ? `Eurostat has no 2024 figure for ${name} packaging here (${place.name}). A blank is not a zero.`
          : `${place.name}: ${number(Number(RCY[0]))} of ${number(Number(GEN[0]))} tonnes of ${name} packaging waste, or ${rate[0]}%.`}
        {Number(rate[0]) > 100 &&
          ' More recycled than thrown out cannot be a material yield, so the arrow is not drawn.'}
        {rate[1] && ` Eurostat flag: ${statusText(rate[1])}.`}
      </p>
      {place.country === 'EU27_2020' && (
        <p>
          Bulgaria, Hungary and Romania have no figures here, yet the EU total
          is larger than the other 24 countries add up to. It holds amounts that
          Eurostat does not print by country.
        </p>
      )}
      <p>
        Eurostat counts packaging where it enters a recycling process, at home
        or abroad. The table holds no weight collected before that and none for
        what comes out.
      </p>
      <p>
        These rates cover shops and factories as well as homes. The US study
        covers homes only and counts sales. Do not set one against the other.
      </p>
      <Receipts ids={['euroRate', 'euroMass', 'euroPoint', 'epaArrows']} />
    </>
  )
}
export function SymbolMath(props: {
  material: MaterialKey
  code: EuCode
  place: Place
}) {
  const us = props.place.region === 'US'
  return (
    <details className="symbol-math">
      <summary>
        Show the math <ChevronDown size={16} />
      </summary>
      {us ? <HomesMath {...props} /> : <EuropeMath {...props} />}
      <p>
        The blue line is as wide as the share that got through. Red is the rest.
        An empty arrow has no weight in these sources. The thinnest lines are
        widened so you can see them. Arrowheads only point the way. EPA reads
        the three arrows as collecting and sorting, manufacturing, and buying
        recycled goods. This page splits the first of those in two, because the
        counts stop there.
      </p>
      <p>
        <a href={REPO + '/pull/9'} target="_blank" rel="noreferrer">
          Visualization by tupizz
        </a>
      </p>
    </details>
  )
}

const cell = (share: Share) => {
  const [amount] = amounts([share, null, null])
  return amount ? amount.kept + '%' : 'No figure'
}
export function SymbolTable({ us }: { us: boolean }) {
  return (
    <details className="symbol-math">
      <summary>
        All the numbers <ChevronDown size={16} />
      </summary>
      {us ? (
        <table>
          <caption>
            Share of the weight US homes throw out. Modeled estimates, 2024
            report. Made into new things is not counted.
          </caption>
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col">Group in the study</th>
              <th scope="col">Collected</th>
              <th scope="col">Sold for recycling</th>
            </tr>
          </thead>
          <tbody>
            {materials.map(({ key, name }) => (
              <tr key={key}>
                <th scope="row">{name}</th>
                <td>{households[key].group}</td>
                <td>{cell(usShares(key)[0])}</td>
                <td>{cell(usShares(key)[1])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <table>
          <caption>
            Share of packaging waste fed into recycling, 2024. Collected and
            made into new things are not counted.
          </caption>
          <thead>
            <tr>
              <th scope="col">Country</th>
              {groups.map((g) => (
                <th scope="col" key={g.code}>
                  {g.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {places
              .filter((p) => p.region === 'EU')
              .map((p) => (
                <tr key={p.key}>
                  <th scope="row">{p.name}</th>
                  {groups.map((g) => (
                    <td key={g.code}>{cell(euShares(g.code, p.country)[1])}</td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      )}
    </details>
  )
}
