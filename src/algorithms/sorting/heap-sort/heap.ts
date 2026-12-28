/** Sinks a[i] in place until neither child is larger. */
export function sink(a: number[], n: number, i: number) {
  for (;;) {
    let largest = i
    for (const child of [2 * i + 1, 2 * i + 2]) if (child < n && a[child] > a[largest]) largest = child
    if (largest === i) return
    ;[a[i], a[largest]] = [a[largest], a[i]]
    i = largest
  }
}

/** Heapifies every subtree rooted at `from` or later, last one first. */
export function heapFrom(numbers: number[], from = 0): number[] {
  const a = [...numbers]
  for (let i = Math.floor(a.length / 2) - 1; i >= from; i--) sink(a, a.length, i)
  return a
}
