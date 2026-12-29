import { Action } from '../components/Action'
import { FitStack } from '../components/FitStack'
import { site } from '../site'

export function Star() {
  return (
    <section className="star" id="star">
      <FitStack label="Like it? (give it a star)" lines={[{ text: 'Like it?', face: 'wide' }, { text: '(give it a star)', face: 'tall' }]} />
      <p className="lede">Lunalgo is free, and all its code is on GitHub. If it helped you, star the repository so other students can find it too.</p>
      <Action to={site.repo}>Star it on GitHub</Action>
    </section>
  )
}
