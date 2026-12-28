import { recorder } from '../../../engine/recorder'
import type { Frame, Vars } from '../../../engine/types'
import type { Point } from './input'

/** Points are referred to by their position in `points`, which is sorted from left to right. */
export type HullState = {
  points: Point[]
  /** The line being worked on, from p to q. */
  line: [number, number] | null
  /** The points outside that line. */
  set: number[]
  peak: number | null
  measuring: number | null
  triangle: [number, number, number] | null
  corners: number[]
  edges: [number, number][]
  /** Known to be inside, or on an edge. */
  dropped: number[]
}

export const letter = (i: number) => String.fromCharCode(65 + i)
export const cross = (p: Point, q: Point, r: Point) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)

const list = (items: number[]) => {
  const names = items.map(letter)
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
}

export function quickHullFrames(input: Point[]): Frame<HullState>[] {
  const points = [...input].sort((p, q) => p.x - q.x || p.y - q.y)
  const corners: number[] = []
  /** Corners in the order the code collects them. */
  const hull: number[] = []
  const edges: [number, number][] = []
  const dropped: number[] = []
  const counts = { 'distances measured': 0 }
  const { frames, push } = recorder<HullState>()
  const area = (p: number, q: number, r: number) => cross(points[p], points[q], points[r])

  const show = (tag: string, message: string, state: Partial<HullState> = {}, vars: Vars = {}) => {
    const { line = null, peak = null, measuring = null } = state
    const name = (i: number | null) => (i === null ? null : letter(i))
    push({
      state: { points, line, set: [], peak, measuring, triangle: null, corners, edges, dropped, ...state },
      vars: { p: name(line?.[0] ?? null), q: name(line?.[1] ?? null), r: name(measuring), peak: name(peak), area: null, ...vars },
      counts,
      tag,
      message,
    })
  }

  function findHull(set: number[], p: number, q: number) {
    const line: [number, number] = [p, q]
    if (!set.length) {
      edges.push(line)
      show('edge', `No points lie outside ${letter(p)}${letter(q)}, so it is an edge of the hull.`, { line })
      return
    }
    let peak = set[0]
    for (const r of set) {
      counts['distances measured']++
      const [now, best] = [area(p, q, r), area(p, q, peak)]
      const wins = now > best
      const before = peak
      if (wins) peak = r
      show('measure', r === before
        ? `Measure from the line ${letter(p)}${letter(q)}. ${letter(r)} is the first, so it is the farthest so far.`
        : wins
          ? `${letter(r)} is farther from ${letter(p)}${letter(q)} than ${letter(before)} was. It takes the lead.`
          : `${letter(r)} is ${now === best ? 'just as far as' : 'closer than'} ${letter(before)}, so ${letter(before)} keeps the lead.`,
        { line, set, measuring: r, peak }, { area: now })
    }

    corners.push(peak)
    const before = set.filter((r) => area(p, peak, r) > 0)
    const after = set.filter((r) => area(peak, q, r) > 0)
    const inside = set.filter((r) => r !== peak && !before.includes(r) && !after.includes(r))
    dropped.push(...inside)
    show('split', `${letter(peak)} is the farthest, so it must be a corner. ${inside.length
      ? `${list(inside)} ${inside.length === 1 ? 'is' : 'are'} inside the triangle and can’t be ${inside.length === 1 ? 'one' : 'corners'}.`
      : 'The triangle holds no other points.'}`, { line, set: [...before, ...after], peak, triangle: [p, peak, q] })

    show('before', `Next, what lies outside ${letter(p)}${letter(peak)}: ${before.length ? list(before) : 'nothing'}.`, { line: [p, peak], set: before })
    findHull(before, p, peak)
    hull.push(peak)
    show('corner', `That side is done, so add ${letter(peak)} to the hull after ${letter(hull.at(-2)!)}.`, { line, peak })
    show('after', `Now what lies outside ${letter(peak)}${letter(q)}: ${after.length ? list(after) : 'nothing'}.`, { line: [peak, q], set: after })
    findHull(after, peak, q)
  }

  const everyone = points.map((_, i) => i)
  const last = points.length - 1
  show('sort', `Sort the ${points.length} points from left to right, and name them A to ${letter(last)}.`)
  corners.push(0, last)
  show('ends', `The leftmost point, A, and the rightmost, ${letter(last)}, have to be corners.`, { line: [0, last] })

  const above = everyone.filter((r) => area(0, last, r) > 0)
  const below = everyone.filter((r) => area(0, last, r) < 0)
  dropped.push(...everyone.filter((r) => r !== 0 && r !== last && area(0, last, r) === 0))
  show('sides', `The line A${letter(last)} splits the rest: ${above.length || 'none'} above and ${below.length || 'none'} below${dropped.length ? `. ${list(dropped)} ${dropped.length === 1 ? 'is' : 'are'} on the line itself, so not a corner` : ''}.`,
    { line: [0, last], set: [...above, ...below] })

  hull.push(0)
  show('above', `Start above the line, with ${above.length ? list(above) : 'no points'}.`, { line: [0, last], set: above })
  findHull(above, 0, last)
  hull.push(last)
  show('below', `Now below the line, seen from ${letter(last)} back to A, with ${below.length ? list(below) : 'no points'}.`, { line: [last, 0], set: below })
  findHull(below, last, 0)

  corners.splice(0, corners.length, ...hull)
  show('done', hull.length > 2 ? `The hull has ${hull.length} corners: ${list(hull)}.` : `All points are on one line, so the hull is just ${list(hull)}.`)
  return frames
}
