import { useMemo, useRef, useState, type ReactNode } from 'react'
import { Tabs } from '../components/Tabs'
import { Tex } from '../components/Tex'
import { usePlayer } from '../engine/usePlayer'
import { derive, methodNames, type Solved } from '../solver'
import { costSteps, type Cost } from '../solver/costs'
import type { Growth } from '../solver/growth'
import { answerTex, formNames, recurrenceTex } from '../solver/model'
import { tree } from '../solver/tree'
import type { MethodId, Step } from '../solver/types'
import { levelShape } from '../solver/values'
import { Controls } from '../visualizer/Controls'
import { GuessPanel, CostPanel, LevelPanel, RatioPanel } from './panels'
import { Sheet } from './Sheet'
import { TreeView } from './TreeView'

/** Reading takes longer than watching. */
const PACE = 2800

function Player({ steps, side, labelledBy }: { steps: Step[]; side: (row: number) => ReactNode; labelledBy?: string }) {
  const player = usePlayer(steps.length, { pace: PACE })
  const area = useRef<HTMLDivElement>(null)
  const beside = side(steps[player.index].row ?? 0)
  return (
    <div className="solve" ref={area} id="method" role={labelledBy && 'tabpanel'} aria-labelledby={labelledBy} data-solo={beside ? undefined : true}>
      <Sheet steps={steps} player={player} />
      <Controls player={player} area={area} />
      {beside && <div className="solve-side">{beside}</div>}
    </div>
  )
}

export function Solution({ solved }: { solved: Solved }) {
  const { recurrence, answer, methods } = solved
  const [method, setMethod] = useState<MethodId>(() => methods.find((m) => derive(recurrence, m).applies)!)
  const [guess, setGuess] = useState<{ text: string; growth: Growth } | null>(null)
  const refocus = useRef(false)
  const result = useMemo(
    () => derive(recurrence, method, method === 'substitution' ? guess?.growth : undefined),
    [recurrence, method, guess],
  )
  const drawing = useMemo(() => (method === 'tree' ? tree(recurrence).drawing : null), [recurrence, method])

  const shape = useMemo(() => levelShape(recurrence), [recurrence])

  const side = (row: number) => {
    if (drawing) return <div className="solve-tree"><TreeView drawing={drawing} row={row} /></div>
    if (method === 'characteristic') return <RatioPanel recurrence={recurrence} />
    if (method === 'substitution') return <GuessPanel recurrence={recurrence} guess={guess} onGuess={(next) => { refocus.current = next?.text !== guess?.text; setGuess(next) }} refocus={refocus} />
    return shape && <LevelPanel shape={shape} />
  }

  return (
    <section aria-label="Solution">
      <div className="verdict">
        <div><p>{formNames[recurrence.shape.form]}</p><Tex>{recurrenceTex(recurrence)}</Tex></div>
        <div><p>Answer</p><Tex>{answerTex(answer)}</Tex></div>
      </div>
      {recurrence.notes.length > 0 && <ul className="read-notes">{recurrence.notes.map((note) => <li key={note}>{note}</li>)}</ul>}
      <Tabs className="methods" label="Method" panel="method" items={methods.map((id) => ({ id, label: methodNames[id] }))} value={method} onChange={(id) => setMethod(id as MethodId)} />
      {result.applies ? (
        // A new method or guess starts over at the first line.
        <Player key={`${method} ${guess?.text ?? ''}`} steps={result.steps} side={side} labelledBy={`method-${method}`} />
      ) : (
        <div className="no-fit" id="method" role="tabpanel" aria-labelledby={`method-${method}`}>
          <h3>Doesn’t apply here</h3>
          <p>{result.reason}</p>
          <button type="button" className="ctl ctl-play" onClick={() => setMethod(result.instead)}>Use {methodNames[result.instead].toLowerCase()}</button>
        </div>
      )}
    </section>
  )
}

export function CostSolution({ cost }: { cost: Cost }) {
  const steps = useMemo(() => costSteps(cost), [cost])
  return <section aria-label="Cost derivation"><Player steps={steps} side={(row) => <CostPanel cost={cost} row={row} />} /></section>
}
