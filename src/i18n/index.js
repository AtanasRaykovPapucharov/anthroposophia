// Each language is a separate file that is downloaded only when it is used,
// so visitors load one language instead of all five.
export const LOADERS = {
  'en-US': () => import('./en-US/index.js'),
  bg: () => import('./bg/index.js'),
  ru: () => import('./ru/index.js'),
  de: () => import('./de/index.js'),
  ja: () => import('./ja/index.js'),
}
