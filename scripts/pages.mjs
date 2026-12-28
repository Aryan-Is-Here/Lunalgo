// GitHub Pages serves files, not routes. After a build this writes an
// index.html for every known address, so opening or refreshing an inner page
// works, plus a 404.html that shows the site's own "No such page".
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { sections } from '../src/algorithms/catalog.ts'

const dist = new URL('../dist/', import.meta.url)
const shell = await readFile(new URL('index.html', dist), 'utf8')

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function page(title, description) {
  const html = shell
    .replace(/<title>.*?<\/title>/s, () => `<title>${escape(title)} | Lunalgo</title>`)
    .replace(/(<meta name="description" content=").*?(")/s, (_, open, close) => open + escape(description) + close)
  if (!html.includes(`<title>${escape(title)} |`)) throw new Error('index.html has no title to replace')
  return html
}

const pages = [
  ['recurrence-relations', 'Recurrence relations', 'Solve a recurrence relation line by line.'],
  ['algorithms', 'Algorithms', 'Step through algorithms on your own input, with the running line of code highlighted.'],
  ...sections.flatMap((section) => [
    [`algorithms/${section.id}`, section.name, section.idea],
    ...section.entries.map((entry) => [`algorithms/${section.id}/${entry.id}`, entry.name, entry.job]),
  ]),
]

await Promise.all(pages.map(async ([path, title, description]) => {
  const folder = new URL(`${path}/`, dist)
  await mkdir(folder, { recursive: true })
  await writeFile(new URL('index.html', folder), page(title, description))
}))
await writeFile(new URL('404.html', dist), page('No such page', 'Nothing lives at this address.'))

console.log(`Wrote ${pages.length} pages and 404.html`)
