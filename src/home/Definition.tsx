import { FitStack } from '../components/FitStack'
import { MoonSlot } from './MoonDrop'

export function Definition() {
  return (
    <section className="definition" id="definition">
      <FitStack
        label="What is an algorithm?"
        lines={[
          { text: 'What is an', face: 'tall' },
          { text: <>Alg<MoonSlot at="to" />rithm?</>, face: 'wide' },
        ]}
      />
      <p className="statement">
        A finite list of exact steps that takes an input, does something to it, and stops with the output you asked for.
      </p>
      <p className="lede">
        Code is one way to write an algorithm down. A recipe card, a flowchart or a page of math can hold the same one.
        The language changes, the steps don’t.
      </p>
    </section>
  )
}
