import { randomInt, shuffled } from '../engine/input'
import { letter } from '../engine/text'
import type { InputSpec, Parsed } from '../engine/types'
import { blocked, crossing, ringSpots } from '../views/graph'

export type Edge = { u: number; v: number; w: number }
/** Vertices are 0 to n - 1, shown as A, B, C and so on. */
export type Graph = { n: number; edges: Edge[] }

export type GraphRules = {
  directed: boolean
  /** Set to false for a graph without weights. */
  weighted?: boolean
  /** The most vertices and edges, and the weights allowed. */
  vertices: number
  edges: number
  low: number
  high: number
  /** Added when a weight is too low. */
  tooLow?: string
  /** Anything else that has to hold. */
  check?: (graph: Graph) => string | null
}

export const edgeName = ({ u, v }: { u: number; v: number }, directed: boolean) => `${letter(u)}${directed ? '→' : '–'}${letter(v)}`

const pattern = /([a-z])\s*(?:-*>|→|[-–])?\s*([a-z])\s*[:=]?\s*\(?\s*([+-]?\d+)\s*\)?/gi
const bare = /([a-z])\s*(?:-*>|→|[-–])?\s*([a-z])/gi

export function parseGraph(text: string, rules: GraphRules): Parsed<Graph> {
  const { directed, weighted = true, vertices, low, high } = rules
  const fail = (error: string): Parsed<Graph> => ({ ok: false, error })
  const shape = weighted ? pattern : bare
  const example = `A${directed ? '>' : '-'}B${weighted ? ' 4' : ''}`

  const edges: Edge[] = [...text.matchAll(shape)].map(([, u, v, w]) => ({
    u: u.toUpperCase().charCodeAt(0) - 65,
    v: v.toUpperCase().charCodeAt(0) - 65,
    w: Number(w) || 0,
  }))
  const rest = text.replace(shape, ' ').split(/[\s,;]+/).find(Boolean)
  if (rest) return fail(`Can’t read “${rest}”. Write each edge as two letters${weighted ? ' and a weight' : ''}, like ${example}.`)
  if (!edges.length) return fail(`Enter at least one edge, like ${example}.`)
  if (edges.length > rules.edges) return fail(`That’s ${edges.length} edges. Use up to ${rules.edges} so the drawing stays readable.`)

  const seen = new Set<string>()
  for (const edge of edges) {
    const { u, v, w } = edge
    const name = edgeName(edge, directed)
    if (Math.max(u, v) >= vertices) return fail(`Use the letters A to ${letter(vertices - 1)}. ${letter(Math.max(u, v))} is past that.`)
    if (u === v) return fail(`${name} starts and ends at the same place. An edge needs two different letters.`)
    if (weighted && w < low) return fail(`${name} has weight ${w}. ${rules.tooLow ?? `Use ${low} to ${high}.`}`)
    if (weighted && w > high) return fail(`${name} has weight ${w}. Use ${low} to ${high}.`)
    const key = directed || u < v ? `${u} ${v}` : `${v} ${u}`
    if (seen.has(key)) return fail(`${name} is in the list twice.`)
    seen.add(key)
  }
  const graph = { n: Math.max(...edges.flatMap(({ u, v }) => [u, v])) + 1, edges }
  const problem = rules.check?.(graph)
  return problem ? fail(problem) : { ok: true, value: graph }
}

export const formatGraph = ({ edges }: Graph, directed: boolean, weighted = true) =>
  edges.map(({ u, v, w }) => `${letter(u)}${directed ? '>' : '-'}${letter(v)}${weighted ? ` ${w}` : ''}`).join(', ')

/** Which vertices can be reached from `start`. */
export function reachable({ n, edges }: Graph, start: number, directed: boolean) {
  const seen = new Set([start])
  for (let round = 0; round < n; round++) {
    for (const { u, v } of edges) {
      if (seen.has(u)) seen.add(v)
      if (!directed && seen.has(v)) seen.add(u)
    }
  }
  return seen
}

/**
 * A connected graph that can be drawn without crossings: fill a ring with edges
 * that don't cross, then take some away again.
 */
export function randomGraph({ n, edges: wanted, weight }: { n: number; edges: number; weight: () => number }): Graph {
  const spots = ringSpots(n, n > 4)
  const pairs = shuffled(spots.flatMap((_, u) => spots.slice(u + 1).map((__, k) => ({ u, v: u + 1 + k, w: 0 }))))
  let edges: Edge[] = []
  for (const pair of pairs) {
    if (!blocked(spots, pair) && edges.every((edge) => !crossing(spots, pair, edge))) edges.push(pair)
  }
  for (const edge of shuffled(edges)) {
    if (edges.length <= wanted) break
    const without = edges.filter((e) => e !== edge)
    if (reachable({ n, edges: without }, 0, false).size === n) edges = without
  }
  // A stays at the left, where the drawing puts it.
  const names = [0, ...shuffled(spots.slice(1).map((_, i) => i + 1))]
  return {
    n,
    edges: edges
      .map(({ u, v }) => [names[u], names[v]].sort((a, b) => a - b))
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
      .map(([u, v]) => ({ u, v, w: weight() })),
  }
}

/** Points most edges away from A, so that most vertices can be reached from it. */
export function randomDirected(options: Parameters<typeof randomGraph>[0], turned = 0.25): Graph {
  const graph = randomGraph(options)
  const steps = Array<number>(graph.n).fill(graph.n)
  steps[0] = 0
  for (let round = 0; round < graph.n; round++) {
    for (const { u, v } of graph.edges) {
      steps[v] = Math.min(steps[v], steps[u] + 1)
      steps[u] = Math.min(steps[u], steps[v] + 1)
    }
  }
  const edges = graph.edges.map((edge) => {
    const outward = steps[edge.u] < steps[edge.v] || (steps[edge.u] === steps[edge.v] && Math.random() < 0.5)
    return outward !== Math.random() < turned ? edge : { ...edge, u: edge.v, v: edge.u }
  })
  return { n: graph.n, edges: edges.sort((a, b) => a.u - b.u || a.v - b.v) }
}

const size = ({ vertices, edges }: GraphRules) => `up to ${letter(vertices - 1)}, ${edges} edges at most`

/** A box for the edges. */
export function graphInput(rules: GraphRules, initial: Graph, random: () => Graph): InputSpec<Graph> {
  const { directed, weighted = true } = rules
  const sign = directed ? '>' : '-'
  return {
    fields: [{ id: 'edges', label: 'Your edges', hint: `A${sign}B${weighted ? ' 4' : ''} ${directed ? 'goes from A to B' : 'joins A and B'}${weighted ? ' with weight 4' : ''}, ${size(rules)}` }],
    initial,
    format: (graph) => ({ edges: formatGraph(graph, directed, weighted) }),
    parse: ({ edges }) => parseGraph(edges, rules),
    random,
  }
}

export type StartInput = Graph & { start: number }

/** A box for the edges and one for the vertex to start from. */
export function startInput(rules: GraphRules, initial: StartInput, random: () => Graph): InputSpec<StartInput> {
  const base = graphInput(rules, initial, random)
  return {
    fields: [...base.fields, { id: 'start', label: 'Start', hint: 'one letter', short: true }],
    initial,
    format: (graph) => ({ ...base.format(graph), start: letter(graph.start) }),
    parse: (values) => {
      const graph = base.parse(values)
      if (!graph.ok) return graph
      const name = values.start.trim().toUpperCase()
      const start = name.charCodeAt(0) - 65
      if (name.length !== 1 || !(start >= 0 && start < graph.value.n)) return { ok: false, error: `Start has to be a letter from A to ${letter(graph.value.n - 1)}.` }
      return { ok: true, value: { ...graph.value, start } }
    },
    random: () => ({ ...random(), start: 0 }),
  }
}

export const randomSize = (low: number, high: number, extra: [number, number], weight: () => number) => {
  const n = randomInt(low, high)
  return { n, edges: n - 1 + randomInt(...extra), weight }
}
