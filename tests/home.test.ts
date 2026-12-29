import { expect, test } from 'vitest'
import { findSection } from '../src/algorithms/catalog'
import { families } from '../src/home/Families'

test('every algorithm card on the home page opens a page that exists', () => {
  for (const { page, name } of families.flatMap((family) => family.algorithms)) {
    const [section, id] = page.split('/')
    const entry = findSection(section)?.entries.find((e) => e.id === id)
    expect(entry?.load, name).toBeDefined()
    // The same algorithm, give or take the kind of dash and capitals.
    const plain = (text: string) => text.toLowerCase().replace(/\W/g, '')
    expect(plain(entry!.name)).toBe(plain(name))
  }
})
