// Turns the source photos into palette-only images: wine -> red -> blush.
import sharp from 'sharp'

const WINE = [0x26, 0x02, 0x12]
const RED = [0xe1, 0x06, 0x00]
const BLUSH = [0xff, 0xc7, 0xc6]

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const ramp = (stops) => (v) => {
  for (let i = 1; i < stops.length; i++) {
    const [p0, c0] = stops[i - 1]
    const [p1, c1] = stops[i]
    if (v <= p1) return mix(c0, c1, (v - p0) / (p1 - p0))
  }
  return stops.at(-1)[1]
}
const PHOTO = ramp([[0, WINE], [0.5, RED], [1, BLUSH]])
const MOON = ramp([[0, WINE], [0.32, [0xb0, 0x5c, 0x66]], [0.68, BLUSH], [1, [255, 255, 255]]])

async function tone(pipeline, map, out) {
  const { data, info } = await pipeline.greyscale().normalise().raw().toBuffer({ resolveWithObject: true })
  const px = Buffer.alloc(info.width * info.height * 3)
  for (let i = 0; i < info.width * info.height; i++) {
    const c = map(data[i * info.channels] / 255)
    px[i * 3] = c[0]; px[i * 3 + 1] = c[1]; px[i * 3 + 2] = c[2]
  }
  return sharp(px, { raw: { width: info.width, height: info.height, channels: 3 } })
}

const SRC = 'assets-src/originals/'
const photos = [
  ['cards1', 'cards', { left: 420, top: 190, width: 860, height: 860 }],
  ['dict1', 'dictionary', { left: 330, top: 0, width: 1000, height: 890 }],
  ['map2', 'map', { left: 380, top: 60, width: 1100, height: 960 }],
  ['dolls', 'dolls', { left: 290, top: 0, width: 960, height: 1060 }],
]

await Promise.all(photos.map(async ([src, name, box]) => {
  // The small one is for the hero and phones, the large one for sharp screens.
  for (const width of [480, 900]) {
    const img = await tone(sharp(SRC + src + '.jpg').extract(box).resize({ width }), PHOTO)
    await img.webp({ quality: 72, effort: 6 }).toFile(`public/img/${name}-${width}.webp`)
  }
}))

// The moon: find the lit disc, crop to it, cut everything outside the circle.
const { data, info } = await sharp(SRC + 'moon1.jpg').greyscale().raw().toBuffer({ resolveWithObject: true })
let x0 = info.width, x1 = 0, y0 = info.height, y1 = 0
for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
  if (data[(y * info.width + x) * info.channels] > 60) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y)
  }
}
const inset = 6
const size = Math.min(x1 - x0, y1 - y0) - inset * 2
const S = 360
const moon = await tone(sharp(SRC + 'moon1.jpg').extract({
  left: Math.round((x0 + x1 - size) / 2), top: Math.round((y0 + y1 - size) / 2), width: size, height: size,
}).resize(S, S), MOON)
const disc = Buffer.from(`<svg width="${S}" height="${S}"><circle cx="${S / 2}" cy="${S / 2}" r="${S / 2 - 1}"/></svg>`)
await sharp(await moon.png().toBuffer()).composite([{ input: disc, blend: 'dest-in' }]).webp({ quality: 86 }).toFile('public/img/moon.webp')
await sharp('public/img/moon.webp').resize(64, 64).png().toFile('public/favicon.png')
console.log('moon box', x0, x1, y0, y1)
