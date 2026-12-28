import { useEffect, useRef, useState, type ReactNode } from 'react'
import { FitStack } from '../components/FitStack'
import { Tabs } from '../components/Tabs'
import { duration, steps, type Quantity } from './growth'

const sizes = [10, 50, 100, 1000]

const classes: { name: ReactNode; key: string; example: string; count: (n: number) => number }[] = [
  { key: 'log', name: 'log n', example: 'Binary search', count: (n) => Math.log2(n) },
  { key: 'lin', name: 'n', example: 'Finding the largest item', count: (n) => n },
  { key: 'nlog', name: 'n log n', example: 'Merge sort', count: (n) => n * Math.log2(n) },
  { key: 'sq', name: <>n<sup>2</sup></>, example: 'Insertion sort', count: (n) => n * n },
  { key: 'exp', name: <>2<sup>n</sup></>, example: 'Trying every subset', count: (n) => 2 ** n },
]

const Amount = ({ value, suffix = '' }: { value: Quantity; suffix?: string }) => (
  <>{value.text}{value.power !== undefined && <sup>{value.power}</sup>}{suffix}</>
)

export function Cost() {
  const [size, setSize] = useState('50')
  const ref = useRef<HTMLElement>(null)
  const n = Number(size)

  // The whole page turns red while this section holds the middle of the screen.
  useEffect(() => {
    const root = document.documentElement
    const observer = new IntersectionObserver(
      ([entry]) => root.toggleAttribute('data-flood', entry.isIntersecting),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    observer.observe(ref.current!)
    return () => {
      observer.disconnect()
      root.removeAttribute('data-flood')
    }
  }, [])

  return (
    <section ref={ref} className="cost" id="cost">
      <FitStack
        label="What does it cost?"
        lines={[{ text: 'What does', face: 'tall' }, { text: 'it cost?', face: 'wide' }]}
      />
      <p className="lede">
        Analysis counts steps, not seconds, and asks how the count grows as the input does. Choose an input size and see what
        each growth rate costs on a machine doing a billion steps a second.
      </p>
      <Tabs
        className="pills" label="Input size" panel="growth" value={size} onChange={setSize}
        items={sizes.map((s) => ({ id: String(s), label: `n = ${s.toLocaleString('en-US')}` }))}
      />
      <div role="tabpanel" id="growth" aria-labelledby={`growth-${size}`}>
        <table className="growth">
          <thead>
            <tr><th scope="col">Growth</th><th scope="col">For example</th><th scope="col">Steps</th><th scope="col">Time</th></tr>
          </thead>
          <tbody>
            {classes.map((c) => {
              const count = c.count(n)
              const time = duration(count)
              return (
                <tr key={c.key}>
                  <th scope="row">{c.name}</th>
                  <td>{c.example}</td>
                  <td><Amount value={steps(count)} /></td>
                  <td><Amount value={time} suffix={time.power !== undefined ? ' years' : ''} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="lede">Memory is counted the same way. So before running anything, you can tell which algorithm will finish.</p>
    </section>
  )
}
