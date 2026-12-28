/** Address of a file in `public/`. The site lives under a sub-path on GitHub Pages. */
export const asset = (path: string) => import.meta.env.BASE_URL + path
