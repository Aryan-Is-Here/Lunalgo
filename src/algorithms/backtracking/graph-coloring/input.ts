import { parseNumber, randomInt } from '../../../engine/input'
import type { InputSpec } from '../../../engine/types'
import { graphInput, randomGraph, type Graph, type GraphRules } from '../../graph'
import { followable, LONGEST } from '../search'
import { coloringFrames } from './steps'

export type ColoringInput = Graph & { colors: number }

const rules: GraphRules = { directed: false, weighted: false, vertices: 7, edges: 14, low: 0, high: 0 }
const edge = (name: string) => ({ u: name.charCodeAt(0) - 65, v: name.charCodeAt(1) - 65, w: 0 })
const initial: ColoringInput = { n: 6, edges: ['AD', 'AE', 'AF', 'BC', 'BE', 'CD', 'CE', 'DE', 'EF'].map(edge), colors: 3 }

const base = graphInput(rules, initial, () => {
  const n = randomInt(5, 7)
  return randomGraph({ n, edges: randomInt(n, 2 * n - 2), weight: () => 0 })
})

export const input: InputSpec<ColoringInput> = {
  fields: [...base.fields, { id: 'colors', label: 'Colors', hint: '1 to 4', short: true }],
  initial,
  format: (graph) => ({ ...base.format(graph), colors: `${graph.colors}` }),
  parse: (values) => {
    const graph = base.parse(values)
    if (!graph.ok) return graph
    const colors = parseNumber('The number of colors', values.colors, 1, 4)
    if (!colors.ok) return colors
    const value = { ...graph.value, colors: colors.value }
    if (!followable(() => coloringFrames(value))) return { ok: false, error: `Trying everything here takes more than ${LONGEST} steps. Use fewer edges, or another number of colors.` }
    return { ok: true, value }
  },
  random: () => {
    for (;;) {
      const value = { ...base.random(), colors: Math.random() < 0.3 ? 2 : 3 }
      if (followable(() => coloringFrames(value))) return value
    }
  },
}
