import { startInput } from '../../graph'
import { example, randomTreeGraph, treeRules } from '../kruskal/input'

/** The same example as Kruskal, so the two trees can be compared. */
export const input = startInput(treeRules, { ...example, start: 0 }, randomTreeGraph)
