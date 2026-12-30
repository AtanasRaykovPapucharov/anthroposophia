import { defineBoot } from '#q-app'
import { ICONS } from '@/icons.generated'

// Icons are written as 'sym_r_<name>' throughout the app (Material Symbols Rounded).
// This maps them to inline SVG, so no icon web font has to be downloaded.
export default defineBoot(({ app }) => {
  const $q = app.config.globalProperties.$q
  $q.iconMapFn = (name) => {
    if (name.startsWith('sym_r_')) {
      const icon = ICONS[name.slice(6)]
      if (icon !== undefined) return { icon }
    }
  }
})
