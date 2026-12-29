import { FitStack } from '../components/FitStack'
import { usePopIn } from './usePopIn'
import { photo } from '../lib/asset'

const examples = [
  {
    img: 'cards', cut: 'ticket', act: 'Sorting a hand of cards', name: 'Insertion sort',
    how: 'Pick up a card and slide it left until it fits. Repeat until your hand is in order.',
    alt: 'A hand of playing cards, out of order',
  },
  {
    img: 'dictionary', cut: 'scallop', act: 'Looking up a word', name: 'Binary search',
    how: 'Open near the middle, decide which half the word is in, and ignore the other half.',
    alt: 'A dictionary open at words starting with D',
  },
  {
    img: 'map', cut: 'flag', act: 'Crossing a city', name: 'Shortest path',
    how: 'Many chains of streets connect here to there. Find the one that costs least.',
    alt: 'A paper street map of Berlin',
  },
  {
    img: 'dolls', cut: 'pillow', act: 'Opening nesting dolls', name: 'Recursion',
    how: 'Inside is the same problem, one size smaller. Stop at the doll that doesn’t open.',
    alt: 'Four nesting dolls lined up from largest to smallest',
  },
]

export function Everyday() {
  const ref = usePopIn<HTMLUListElement>()
  return (
    <section className="everyday">
      <FitStack
        label="You already run them"
        lines={[{ text: 'You already', face: 'wide' }, { text: 'run them', face: 'tall' }]}
      />
      <ul ref={ref} className="everyday-grid">
        {examples.map((e) => (
          <li key={e.name} className="pop">
            <div className={`cut cut-${e.cut}`}><img {...photo(e.img, '(max-width: 520px) 92vw, (max-width: 1100px) 45vw, 472px')} alt={e.alt} loading="lazy" /></div>
            <p className="act">{e.act}</p>
            <h3>{e.name}</h3>
            <p>{e.how}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
