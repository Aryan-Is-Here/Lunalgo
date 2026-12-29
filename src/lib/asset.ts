/** Address of a file in `public/`. The site lives under a sub-path on GitHub Pages. */
export const asset = (path: string) => import.meta.env.BASE_URL + path

/** A photo in both sizes made by `scripts/duotone.mjs`. The browser picks one from how wide it is shown. */
export const photo = (name: string, sizes: string) => ({
  src: asset(`img/${name}-480.webp`),
  srcSet: [480, 900].map((width) => `${asset(`img/${name}-${width}.webp`)} ${width}w`).join(', '),
  sizes,
})
