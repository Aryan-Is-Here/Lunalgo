import { DISC } from './Disc'
import { surround, type Box } from './layout'

export type Spot = { x: number; y: number }
type Pair = { u: number; v: number }

/** How far a ring of vertices reaches to the side, and up and down. */
export type Ring = { rx: number; ry: number }
const RING: Ring = { rx: 205, ry: 138 }
/** How far two edges between the same vertices bow apart. */
const BOW = 34

/** Places around an ellipse, the first at the left. With `middle`, the last one goes in the center. */
export function ringSpots(n: number, middle: boolean, { rx, ry } = RING): Spot[] {
  const around = middle ? n - 1 : n
  const spots = Array.from({ length: around }, (_, i) => {
    const angle = Math.PI + (2 * Math.PI * i) / around
    return { x: Math.cos(angle) * rx, y: Math.sin(angle) * ry }
  })
  return middle ? [...spots, { x: 0, y: 0 }] : spots
}

const side = (p: Spot, q: Spot, r: Spot) => Math.sign(Math.round((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)))

function distance(p: Spot, a: Spot, b: Spot) {
  const [dx, dy] = [b.x - a.x, b.y - a.y]
  const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy)
}

/** Whether two edges cross, or lie on the same line. Meeting at a shared end is fine. */
export function crossing(spots: Spot[], a: Pair, b: Pair) {
  const [p, q, r, s] = [spots[a.u], spots[a.v], spots[b.u], spots[b.v]]
  if (a.u === b.u || a.u === b.v || a.v === b.u || a.v === b.v) {
    const same = side(p, q, r) === 0 && side(p, q, s) === 0
    return same && [a.u, a.v, b.u, b.v].some((i) => [a, b].some((e) => e.u !== i && e.v !== i && distance(spots[i], spots[e.u], spots[e.v]) < 1))
  }
  return side(p, q, r) !== side(p, q, s) && side(r, s, p) !== side(r, s, q)
}

/** Whether an edge runs through, or right past, a vertex it doesn't belong to. */
export const blocked = (spots: Spot[], { u, v }: Pair) =>
  spots.some((spot, i) => i !== u && i !== v && distance(spot, spots[u], spots[v]) < DISC + 8)

function* orders(items: number[]): Generator<number[]> {
  if (!items.length) yield []
  for (const [i, item] of items.entries()) {
    for (const rest of orders([...items.slice(0, i), ...items.slice(i + 1)])) yield [item, ...rest]
  }
}

/** Tries every order around the ring, with and without a vertex in the middle, and keeps the clearest one. */
function arrange(n: number, edges: Pair[], ring: Ring): Spot[] {
  const links = edges.filter((e, i) => !edges.slice(0, i).some((f) => f.u === e.v && f.v === e.u))
  let best: Spot[] = []
  let least = Infinity
  for (const middle of n > 4 ? [false, true] : [false]) {
    const places = ringSpots(n, middle, ring)
    for (const order of orders(Array.from({ length: n - 1 }, (_, i) => i + 1))) {
      const spots: Spot[] = [places[0]]
      order.forEach((vertex, i) => { spots[vertex] = places[i + 1] })
      let cost = 0
      for (const [i, a] of links.entries()) {
        cost += Math.hypot(spots[a.u].x - spots[a.v].x, spots[a.u].y - spots[a.v].y) / 5000
        if (blocked(spots, a)) cost += 5
        for (let j = 0; j < i; j++) if (crossing(spots, a, links[j])) cost += 1
        if (cost >= least) break
      }
      if (cost < least - 1e-9) {
        least = cost
        best = spots
      }
    }
  }
  return best
}

export type Curve = { from: Spot; bend: Spot; to: Spot }

export function pointOn({ from, bend, to }: Curve, t: number): Spot {
  const [a, b, c] = [(1 - t) ** 2, 2 * t * (1 - t), t * t]
  return { x: a * from.x + b * bend.x + c * to.x, y: a * from.y + b * bend.y + c * to.y }
}

export type GraphLayout = { spots: Spot[]; curves: Curve[]; labels: Spot[]; box: Box }

function build(n: number, edges: Pair[], ring: Ring): GraphLayout {
  const spots = arrange(n, edges, ring)
  const curves = edges.map((edge) => {
    const [from, to] = [spots[edge.u], spots[edge.v]]
    const twin = edges.some((e) => e.u === edge.v && e.v === edge.u)
    const long = Math.hypot(to.x - from.x, to.y - from.y)
    const bow = twin ? BOW / long : 0
    return { from, to, bend: { x: (from.x + to.x) / 2 - (to.y - from.y) * bow, y: (from.y + to.y) / 2 + (to.x - from.x) * bow } }
  })

  // Each weight sits on its edge, wherever it is farthest from everything else.
  const samples = curves.map((curve) => Array.from({ length: 21 }, (_, i) => pointOn(curve, i / 20)))
  const labels: Spot[] = []
  curves.forEach((curve, i) => {
    let best = pointOn(curve, 0.5)
    let room = -1
    for (const t of [0.5, 0.44, 0.56, 0.38, 0.62, 0.32, 0.68, 0.27, 0.73]) {
      const p = pointOn(curve, t)
      const gap = (q: Spot) => Math.hypot(p.x - q.x, p.y - q.y)
      const free = Math.min(34, ...labels.map((q) => gap(q) - 10), ...spots.map((q) => gap(q) - DISC), ...samples.flatMap((points, j) => (j === i ? [] : points.map(gap))))
      if (free > room + 0.5) {
        room = free
        best = p
      }
    }
    labels.push(best)
  })
  const box = surround(spots.map(around))
  return { spots, curves, labels, box }
}

/** The space a vertex takes, with its note. */
export const around = ({ x, y }: Spot): Box => ({ x: x - 34, y: y - 32, width: 68, height: 60 })

// Every frame of a run draws the same graph, so the last layout is worth keeping.
let last: { key: string; layout: GraphLayout } | null = null

export function layoutGraph(n: number, edges: Pair[], ring = RING): GraphLayout {
  const key = `${n} ${ring.rx} ${ring.ry} ${edges.map((e) => `${e.u}-${e.v}`).join()}`
  if (last?.key !== key) last = { key, layout: build(n, edges, ring) }
  return last.layout
}
