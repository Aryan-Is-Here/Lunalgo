import { classify, type Recurrence } from '../src/solver/model'
import { parseRecurrence } from '../src/solver/parse'

export function read(text: string): Recurrence {
  const parsed = parseRecurrence(text)
  if (!parsed.ok) throw new Error(`${text}: ${parsed.error}`)
  const result = classify(parsed.value)
  if (!result.ok) throw new Error(`${text}: ${result.error}`)
  return result.value
}

// Textbook answers, written by hand.
export const textbook: [string, string][] = [
  // Master Theorem case 1
  ['9T(n/3) + n', 'n^{2}'],
  ['8T(n/2) + 100n^2', 'n^{3}'],
  ['7T(n/2) + n^2', 'n^{\\log_{2} 7}'],
  ['2T(n/2)', 'n'],
  ['4T(n/2) + n log n', 'n^{2}'],
  ['T(n/2) + 1/n', '1'],
  // Case 2, including the extended powers of log
  ['T(n/2) + 1', '\\log n'],
  ['T(2n/3) + 1', '\\log n'],
  ['2T(n/2) + n', 'n\\,\\log n'],
  ['2T(n/2) + n log n', 'n\\,\\log^{2} n'],
  ['2T(n/2) + n/log n', 'n\\,\\log\\log n'],
  ['2T(n/2) + n/log^2 n', 'n'],
  ['2T(n/4) + sqrt(n)', '\\sqrt{n}\\,\\log n'],
  ['4T(n/2) + n^2 sqrt(log n)', 'n^{2}\\,\\left(\\log n\\right)^{3/2}'],
  // Case 3
  ['3T(n/4) + n log n', 'n\\,\\log n'],
  ['2T(n/2) + n^2', 'n^{2}'],
  ['T(n/2) + 2^n', '2^{n}'],
  ['2T(n/2) + n!', 'n!'],
  ['3T(n/3) + n^1.5/log n', '\\frac{n^{3/2}}{\\log n}'],
  // Subtract
  ['T(n-1) + 1', 'n'],
  ['T(n-1) + n', 'n^{2}'],
  ['T(n-1) + log n', 'n\\,\\log n'],
  ['T(n-1) + 1/n', '\\log n'],
  ['T(n-1) + 1/(n log n)', '\\log\\log n'],
  ['T(n-1) + 1/n^2', '1'],
  ['T(n-1) + 2^n', '2^{n}'],
  ['T(n-1)', '1'],
  ['T(n-2) + n^2', 'n^{3}'],
  ['2T(n-1) + 1', '2^{n}'],
  ['2T(n-1) + n', '2^{n}'],
  ['3T(n-2) + n^2', '3^{n/2}'],
  ['4T(n-2) + n', '2^{n}'],
  ['2T(n-1) + 2^n', 'n\\,2^{n}'],
  ['2T(n-1) + n 2^n', 'n^{2}\\,2^{n}'],
  ['2T(n-1) + 2^n/n^2', '2^{n}'],
  ['2T(n-1) + 3^n', '3^{n}'],
  // Uneven splits
  ['T(n/3) + T(2n/3) + n', 'n\\,\\log n'],
  ['T(n/5) + T(7n/10) + n', 'n'],
  ['T(n/2) + T(n/4) + n^2', 'n^{2}'],
  ['T(n/2) + T(n/4) + T(n/8) + n', 'n'],
  ['T(n/3) + T(2n/3) + 1', 'n'],
  ['T(9n/10) + T(n/10) + n log n', 'n\\,\\log^{2} n'],
  ['2T(n/4) + T(n/2) + 1', 'n'],
  ['T(n/2) + 2T(n/4) + n', 'n\\,\\log n'],
  ['T(n/2) + T(n/4) + 1', 'n^{0.694\\ldots}'],
  // Fibonacci style
  ['T(n-1) + T(n-2) + 1', '\\left(\\frac{1+\\sqrt{5}}{2}\\right)^{n}'],
  ['T(n-1) + T(n-2)', '\\left(\\frac{1+\\sqrt{5}}{2}\\right)^{n}'],
  ['T(n-1) + 2T(n-2) + n', '2^{n}'],
  ['T(n-1) + 2T(n-2) + 2^n', 'n\\,2^{n}'],
  ['2T(n-1) + T(n-2) + 1', '\\left(1+\\sqrt{2}\\right)^{n}'],
  ['T(n-1) + T(n-3) + 1', '(1.465\\ldots)^{n}'],
  ['T(n-1) + T(n-2) + 2^n', '2^{n}'],
  // Roots
  ['T(sqrt(n)) + 1', '\\log\\log n'],
  ['2T(sqrt(n)) + log n', '\\log n\\,\\log\\log n'],
  ['2T(sqrt(n)) + 1', '\\log n'],
  ['4T(sqrt(n)) + log^2 n', '\\log^{2} n\\,\\log\\log n'],
  ['T(sqrt(n)) + log n', '\\log n'],
  ['2T(sqrt(n)) + n', 'n'],
  ['3T(n^(1/3)) + log n', '\\log n\\,\\log\\log n'],
  ['3T(sqrt(n)) + 1', '\\left(\\log n\\right)^{\\log_{2} 3}'],
  // Factorial
  ['nT(n-1) + n^2', 'n!'],
  ['n T(n-1) + 1', 'n!'],
  ['(n-1)T(n-1) + n', '(n-1)!'],
  ['nT(n-1) + n!', 'n\\cdot n!'],
  ['nT(n-1)', 'n!'],
]
