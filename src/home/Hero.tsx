import { Action, Bracketed } from '../components/Action'
import { FitStack } from '../components/FitStack'
import { MoonSlot } from './MoonDrop'
import { photo } from '../lib/asset'

const tiles = [
  { img: 'cards', cut: 'ticket' },
  { img: 'dictionary', cut: 'scallop' },
  { img: 'map', cut: 'flag' },
  { img: 'dolls', cut: 'pillow' },
]

export function Hero() {
  return (
    <section className="hero">
      {tiles.map(({ img, cut }, i) => (
        <div key={img} className={`tile tile-${i + 1}`}>
          <div className={`cut cut-${cut}`}><img {...photo(img, '(max-width: 860px) 32vw, 250px')} alt="" /></div>
        </div>
      ))}
      <div className="hero-center">
        <Bracketed>See every</Bracketed>
        <FitStack
          as="h1"
          label="See every algorithm (step by step)"
          lines={[
            { text: <>Alg<MoonSlot at="from" />rithm</>, face: 'wide' },
            { text: '(step by step)', face: 'tall' },
          ]}
        />
        <div className="actions">
          <Action to="/recurrence-relations">Recurrence Relations Solver</Action>
          <Action to="/algorithms">Algorithms</Action>
        </div>
      </div>
    </section>
  )
}
