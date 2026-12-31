import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { algorithm } from '../src/algorithms/sorting/merge-sort'
import { stops } from '../src/visualizer/Guide'
import { Visualizer } from '../src/visualizer/Visualizer'

test('every part the guide points at is in the visualizer, once', () => {
  const html = renderToStaticMarkup(createElement(Visualizer, { algorithm }))
  const classes = [...html.matchAll(/class="([^"]*)"/g)].flatMap(([, names]) => names.split(' '))
  for (const { part } of stops) expect(classes.filter((name) => `.${name}` === part), part).toHaveLength(1)
})
