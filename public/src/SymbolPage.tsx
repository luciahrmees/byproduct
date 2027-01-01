import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import europe from '../data/europe.json'
import { Arrows, ArrowShapes, usePixels } from './Arrows'
import { items } from './catalog'
import { PetLoop, showsPetLoop } from './PetLoop'
import { country, places, type Place } from './rules'
import { statusText } from './Stats'
import { SymbolMath, SymbolTable } from './SymbolMath'
import {
  amounts,
  countries,
  euShares,
  groups,
  materials,
  thicker,
  TILE_HAIRLINE,
  trueFrom,
  usShares,
  type EuCode,
  type MaterialKey,
  type Share,
  type Shares,
} from './symbol'
import { mass, useUS } from './units'

const path = '/materials/symbol'
const promise: Shares = [1, 1, 1]
const steps = {
  us: ['collected', 'sold for recycling', 'made into new things'],
  eu: ['collected', 'fed into recycling', 'made into new things'],
}
const missed = {
  us: ['in the trash', 'never sold'],
  eu: ['', 'never got there'],
}

const article = (name: string) =>
  (/^office/i.test(name) ? '' : /^[aeiou]/i.test(name) ? 'an ' : 'a ') +
  name.toLowerCase()

export function SymbolLink() {
  return (
    <a className="symbol-link" href={path}>
      <ArrowShapes />
      <Arrows shares={usShares('pet')} />
      Symbol, to scale
      <ArrowRight size={18} />
    </a>
  )
}

function Steps({ shares, theory }: { shares: Shares; theory?: boolean }) {
  const us = useUS(),
    unit = mass(us)
  const market = us ? 'us' : 'eu'
  const printed = amounts(shares)
  return (
    <ol className="steps">
      {steps[market].map((step, i) => {
        const amount = printed[i]
        return (
          <li key={step}>
            <b>
              {amount ? amount.kept : '?'}
              {amount && <small> {unit}</small>}
            </b>{' '}
            <span>{step}</span>{' '}
            {!amount ? (
              <i className="uncounted">
                {!us && i === 1 ? 'No 2024 figure' : 'Not counted'}
              </i>
            ) : theory ? null : amount.lost == null ? (
              <i>More than was thrown out</i>
            ) : (
              <i>
                {amount.lost} {unit} {missed[market][i]}
              </i>
            )}
          </li>
        )
      })}
    </ol>
  )
}
function Practice({ shares }: { shares: Shares }) {
  const [ref, pixels] = usePixels<HTMLDivElement>()
  const most = Math.max(...shares.map((share) => thicker(share, pixels)))
  return (
    <div className="stage" ref={ref}>
      <Arrows shares={shares} />
      <Steps shares={shares} />
      {/* Always there, so only a replay can hold it back and a pick cannot. */}
      <p className="widened">
        {most > 1 && `Blue drawn up to ${most}× too thick, so you can see it.`}
      </p>
    </div>
  )
}

function Tile({
  group,
  name,
  share,
  shares,
  checked,
  pick,
}: {
  group: string
  name: string
  share: Share
  shares: Shares
  checked: boolean
  pick: () => void
}) {
  const amount = amounts([null, share, null])[1]
  return (
    <label className="tile">
      <input
        type="radio"
        name={group}
        checked={checked}
        onChange={pick}
        aria-label={amount ? undefined : name + ', no figure'}
      />
      <Arrows shares={shares} hairline={TILE_HAIRLINE} />
      <b className={amount && !amount.lost ? 'worse' : ''}>
        {amount ? amount.kept + '%' : '?'}
      </b>{' '}
      <span>{name}</span>
    </label>
  )
}
// A wall widens thin lines at its own size, so it needs its own note.
function Wall({
  className,
  legend,
  shares,
  children,
}: {
  className: string
  legend: string
  shares: Shares[]
  children: ReactNode
}) {
  const [ref, pixels] = usePixels<HTMLFieldSetElement>()
  const thin = shares.some((s) =>
    s.some((share) => thicker(share, pixels, TILE_HAIRLINE) > 1),
  )
  const limit = Math.ceil(100 * trueFrom(pixels, TILE_HAIRLINE))
  return (
    <fieldset className={'wall ' + className} ref={ref}>
      <legend>{legend}</legend>
      {children}
      {thin && (
        <p className="widened">
          Blue lines under {limit}% are drawn thicker than true.
        </p>
      )}
    </fieldset>
  )
}

export function SymbolPage({
  place,
  setPlace,
}: {
  place: Place
  setPlace: (p: Place) => void
}) {
  const us = place.region === 'US'
  const [material, setMaterial] = useState<MaterialKey>('pet')
  const [run, replay] = useState(0)
  const pair = useRef<HTMLDivElement>(null)
  const picked = materials.find((m) => m.key === material)!
  const code = picked.eu
  const group = groups.find((g) => g.code === code)!
  const shares = us ? usShares(material) : euShares(code, place.country)
  const name = us ? picked.name : group.name + ' packaging'
  const item = picked.items[0]
  const mark = us
    ? ''
    : europe[place.country as keyof typeof europe][code].rate[1]
  // "i" only says to read the metadata, so it waits in the math.
  const flag = mark === 'i' ? '' : statusText(mark)

  useEffect(() => {
    const asked = new URLSearchParams(location.search).get('material')
    const found = materials.find((m) => m.key === asked)
    if (found) setMaterial(found.key)
  }, [])
  function choose(key: MaterialKey) {
    setMaterial(key)
    const url = new URL(location.href)
    url.searchParams.set('material', key)
    // A jump to the PET section must not stick to another material's address.
    url.hash = ''
    if (!us) url.searchParams.set('place', place.key)
    history.replaceState(null, '', url)
  }
  // A tap far down the wall changes a symbol that has scrolled away. Arrow keys
  // also click the radio itself, and those readers keep their place.
  function reveal(e: MouseEvent) {
    const top = pair.current!.getBoundingClientRect().top
    if (e.target instanceof HTMLInputElement || top > -120) return
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth'
    // Safari drops a scroll that starts before the new symbol is laid out.
    requestAnimationFrame(() => pair.current?.scrollIntoView({ behavior }))
  }
  const chooseGroup = (next: EuCode) => {
    if (next !== code) choose(materials.find((m) => m.eu === next)!.key)
  }
  return (
    <main className="wrap sub symbol-page">
      <ArrowShapes />
      <a href="/materials" className="return">
        <ArrowLeft size={17} />
        All materials
      </a>
      <h1>The recycling symbol, to scale.</h1>
      <p className="subject" aria-live="polite">
        <b>
          100 {mass(us)} of {name.toLowerCase()}
        </b>{' '}
        {us
          ? 'US homes. Modeled estimates, 2024 report.'
          : shares[1] == null
            ? `${place.name}, 2024. Eurostat has no figure.`
            : `${place.name}, 2024. Reported to Eurostat${flag && ` (${flag})`}.`}
      </p>
      <div className="pair" ref={pair}>
        <section className="theory">
          <h2>Theory</h2>
          <div className="stage">
            <Arrows shares={promise} />
            <Steps shares={promise} theory />
          </div>
        </section>
        <section className="practice">
          <h2>
            Practice
            <button
              className="replay"
              aria-label="Replay from theory to practice"
              title="Replay"
              onClick={() => replay(run + 1)}
            >
              <RotateCcw size={19} />
            </button>
          </h2>
          <Practice key={place.region + run} shares={shares} />
        </section>
      </div>
      {showsPetLoop(us, material, code) && (
        <a className="pet-jump" href="#pet-loop">
          See what happens to PET after that <ArrowDown size={16} />
        </a>
      )}
      <div className="split symbol-market">
        <div role="group" aria-label="Market">
          <button aria-pressed={us} onClick={() => setPlace(places[0])}>
            US homes
          </button>
          <button
            aria-pressed={!us}
            onClick={() => us && setPlace(country('EU27_2020'))}
          >
            EU packaging
          </button>
        </div>
        <p>{us ? '% sold for recycling' : '% fed into recycling'}</p>
      </div>
      <div onClick={reveal}>
        {us ? (
          <Wall
            key="us"
            className="homes"
            legend="Share sold for recycling, by item"
            shares={materials.map((m) => usShares(m.key))}
          >
            {materials.map((m) => (
              <Tile
                key={m.key}
                group="material"
                name={m.name}
                shares={usShares(m.key)}
                share={usShares(m.key)[1]}
                checked={m.key === material}
                pick={() => choose(m.key)}
              />
            ))}
          </Wall>
        ) : (
          <>
            <Wall
              key="eu"
              className="groups"
              legend="Share fed into recycling, by material"
              shares={groups.map((g) => euShares(g.code, place.country))}
            >
              {groups.map((g) => (
                <Tile
                  key={g.code}
                  group="group"
                  name={g.name}
                  shares={euShares(g.code, place.country)}
                  share={euShares(g.code, place.country)[1]}
                  checked={g.code === code}
                  pick={() => chooseGroup(g.code)}
                />
              ))}
            </Wall>
            <Wall
              key="nations"
              className="nations"
              legend="Share fed into recycling, by country"
              shares={countries(code).map((p) => euShares(code, p.country))}
            >
              {[country('EU27_2020'), ...countries(code)].map((p) => (
                <Tile
                  key={p.key}
                  group="country"
                  name={p.name}
                  shares={euShares(code, p.country)}
                  share={euShares(code, p.country)[1]}
                  checked={p.key === place.key}
                  pick={() => setPlace(p)}
                />
              ))}
            </Wall>
          </>
        )}
      </div>
      <PetLoop material={material} code={code} place={place} />
      {us && item && (
        <a className="link" href={'/check/' + item}>
          Check {article(items[item].name)} <ArrowRight size={16} />
        </a>
      )}
      <SymbolMath material={material} code={code} place={place} />
      <SymbolTable us={us} />
    </main>
  )
}
