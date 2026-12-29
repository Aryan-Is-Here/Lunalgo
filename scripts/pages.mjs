// GitHub Pages serves files, not routes. After a build this writes an
// index.html for every known address, so opening or refreshing an inner page
// works, plus a 404.html that shows the site's own "No such page".
// Each page also names the files it needs up front. Otherwise the browser
// finds out one download at a time.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { sections } from '../src/algorithms/catalog.ts'

const dist = new URL('../dist/', import.meta.url)
const shell = await readFile(new URL('index.html', dist), 'utf8')
const manifest = JSON.parse(await readFile(new URL('manifest.json', dist), 'utf8'))
const base = shell.match(/href="(.*?)favicon\.png"/)[1]

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function entry(key) {
  if (!manifest[key]) throw new Error(`The build has no file for ${key}`)
  return manifest[key]
}

const fonts = ['archivo/files/archivo-latin-standard-normal', 'anton/files/anton-latin-400-normal'].map((name) => {
  const key = Object.keys(manifest).find((k) => k.endsWith(`${name}.woff2`))
  return `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}${entry(key).file}">`
})

/** Links to modules loaded on demand, with everything they import. The main file is in the page already. */
function preloads(modules) {
  const scripts = new Set()
  const styles = new Set()
  const add = (key) => {
    const { file, css = [], imports = [], isEntry } = entry(key)
    if (isEntry || scripts.has(file)) return
    scripts.add(file)
    css.forEach((sheet) => styles.add(sheet))
    imports.forEach(add)
  }
  modules.forEach(add)
  return [
    ...[...styles].map((file) => `<link rel="preload" as="style" crossorigin href="${base}${file}">`),
    ...[...scripts].map((file) => `<link rel="modulepreload" crossorigin href="${base}${file}">`),
  ]
}

const withLinks = (html, links) => html.replace('</title>', () => ['</title>', ...links].join('\n    '))

function page(title, description, modules = []) {
  const html = shell
    // Set here too, or the page would start in the home page's colors.
    .replace('<html lang="en">', '<html lang="en" data-theme="inner">')
    .replace(/<title>.*?<\/title>/s, () => `<title>${escape(title)} | Lunalgo</title>`)
    .replace(/(<meta name="description" content=").*?(")/s, (_, open, close) => open + escape(description) + close)
  if (!html.includes(`<title>${escape(title)} |`)) throw new Error('index.html has no title to replace')
  if (!html.includes('data-theme="inner"')) throw new Error('index.html has no <html lang="en"> to replace')
  return withLinks(html, [...fonts, ...preloads(modules)])
}

const listing = ['src/pages/Listing.tsx']
const pages = [
  ['recurrence-relations', 'Recurrence relations', 'Solve a recurrence relation line by line.', ['src/pages/SolverPage.tsx']],
  ['algorithms', 'Algorithms', 'Step through algorithms on your own input, with the running line of code highlighted.', listing],
  ...sections.flatMap((section) => [
    [`algorithms/${section.id}`, section.name, section.idea, listing],
    ...section.entries.map(({ id, name, job }) => [
      `algorithms/${section.id}/${id}`, name, job,
      ['src/pages/AlgorithmPage.tsx', `src/algorithms/${section.id}/${id}/index.ts`],
    ]),
  ]),
]

await Promise.all(pages.map(async ([path, ...rest]) => {
  const folder = new URL(`${path}/`, dist)
  await mkdir(folder, { recursive: true })
  await writeFile(new URL('index.html', folder), page(...rest))
}))
await writeFile(new URL('404.html', dist), page('No such page', 'Nothing lives at this address.'))
await writeFile(new URL('index.html', dist), withLinks(shell, fonts))
await rm(new URL('manifest.json', dist))

console.log(`Wrote ${pages.length} pages and 404.html`)
