/** Irregular cut-out shapes, as clip paths scaled to whatever box uses them. */
const scallop = (() => {
  const points: string[] = []
  for (let i = 0; i < 144; i++) {
    const t = (i / 144) * Math.PI * 2
    const r = 0.462 + 0.036 * Math.cos(8 * t)
    points.push(`${(0.5 + r * Math.cos(t)).toFixed(4)} ${(0.5 + r * Math.sin(t)).toFixed(4)}`)
  }
  return `M${points.join('L')}Z`
})()

const shapes: Record<string, string> = {
  scallop,
  ticket:
    'M.15 .01Q.5 .045 .85 .01Q.87 .12 .99 .15Q.955 .5 .99 .85Q.87 .88 .85 .99Q.5 .955 .15 .99Q.13 .88 .01 .85Q.045 .5 .01 .15Q.13 .12 .15 .01Z',
  pillow:
    'M.02 .05C.2 .0 .32 .075 .5 .045S.82 .0 .98 .04C1.01 .2 .94 .34 .96 .5S1 .82 .97 .96C.8 1 .68 .93 .5 .955S.18 1 .03 .95C-.01 .8 .06 .66 .04 .5S0 .2 .02 .05Z',
  flag:
    'M.01 .07C.18 .03 .34 .01 .52 .03S.84 .08 .99 .02C.965 .3 .97 .62 1 .93C.82 .99 .66 .99 .48 .965S.16 .93 .02 .99C.045 .66 .035 .36 .01 .07Z',
  arch: 'M0 .07Q.3 .055 .5 0Q.7 .055 1 .07Q.985 .5 1 .94Q.7 .95 .5 1Q.3 .95 0 .94Q.015 .5 0 .07Z',
}

export function ShapeDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {Object.entries(shapes).map(([id, d]) => (
          <clipPath key={id} id={`cut-${id}`} clipPathUnits="objectBoundingBox">
            <path d={d} />
          </clipPath>
        ))}
      </defs>
    </svg>
  )
}
