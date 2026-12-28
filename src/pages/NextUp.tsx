import type { ReactNode } from 'react'
import { Action } from '../components/Action'
import { FitStack } from '../components/FitStack'
import { useTitle } from '../lib/useTitle'

export function NextUp({ title, aside, back = { to: '/', label: 'Back to home' }, children }: {
  title: string
  aside: string
  back?: { to: string; label: string }
  children: ReactNode
}) {
  useTitle(title)
  return (
    <section className="next-up">
      <FitStack key={title} as="h1" label={`${title} ${aside}`} lines={[{ text: title, face: 'tall' }, { text: aside, face: 'wide' }]} />
      <p className="lede">{children}</p>
      <Action to={back.to}>{back.label}</Action>
    </section>
  )
}

export const NotFound = () => (
  <NextUp title="No such page" aside="(404)">
    Nothing lives at this address. The home page has links to everything.
  </NextUp>
)
