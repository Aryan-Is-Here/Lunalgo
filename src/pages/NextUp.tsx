import type { ReactNode } from 'react'
import { Action } from '../components/Action'
import { FitStack } from '../components/FitStack'

export function NextUp({ title, aside, children }: { title: string; aside: string; children: ReactNode }) {
  return (
    <section className="next-up">
      <FitStack as="h1" label={`${title} ${aside}`} lines={[{ text: title, face: 'tall' }, { text: aside, face: 'wide' }]} />
      <p className="lede">{children}</p>
      <Action to="/">Back to home</Action>
    </section>
  )
}
