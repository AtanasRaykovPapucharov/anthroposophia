import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

/**
 * Formats a date range ("7–10 January 2027") in the current language.
 * Some browsers fall back to numeric dates for Japanese ranges, so Japanese
 * joins two fully written dates instead ("1月7日～1月10日").
 */
export function useDateRange(options) {
  const { locale } = useI18n()
  const fmt = computed(() => new Intl.DateTimeFormat(locale.value, options))
  return (start, end) => {
    if (locale.value === 'ja' || typeof fmt.value.formatRange !== 'function') {
      return `${fmt.value.format(start)}～${fmt.value.format(end)}`
    }
    return fmt.value.formatRange(start, end)
  }
}
