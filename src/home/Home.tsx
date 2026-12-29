import { useTitle } from '../lib/useTitle'
import { Cost } from './Cost'
import { Definition } from './Definition'
import { Everyday } from './Everyday'
import { Families } from './Families'
import { Hero } from './Hero'
import { MoonDrop } from './MoonDrop'
import { Rules } from './Rules'
import { Star } from './Star'
import { Tools } from './Tools'

export function Home() {
  useTitle()
  return (
    <>
      <MoonDrop>
        <Hero />
        <Definition />
      </MoonDrop>
      <Everyday />
      <Rules />
      <Families />
      <Cost />
      <Tools />
      <Star />
    </>
  )
}
