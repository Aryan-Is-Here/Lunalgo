import { Tex } from '../components/Tex'

/** Text in which anything between dollar signs is math. */
export function Rich({ children }: { children: string }) {
  const parts = children.split('$')
  // Punctuation after math stays on the same line as the math.
  const ending = (i: number) => /^[.,;:)’]*/.exec(parts[i] ?? '')![0]
  return (
    <>
      {parts.map((part, i) => (i % 2
        ? <span key={i} className="together"><Tex>{part}</Tex>{ending(i + 1)}</span>
        : part.slice(i ? ending(i).length : 0)))}
    </>
  )
}
