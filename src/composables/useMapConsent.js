import { ref } from 'vue'
import { FEATURES } from '@/config'

// The map tiles come from OpenStreetMap's servers, which see the visitor's IP address.
// They are only loaded after the person allows it; the choice is remembered on the device.
const KEY = 'anthroposophia-map-consent'

function read() {
  try {
    return localStorage.getItem(KEY) === 'yes'
  } catch {
    return false
  }
}

// without the consent step (src/config.js) the map is always allowed
const allowed = ref(!FEATURES.mapConsent || read())

export function useMapConsent() {
  function allow() {
    allowed.value = true
    try {
      localStorage.setItem(KEY, 'yes')
    } catch {
      // storage unavailable: allowed for this visit only
    }
  }

  function revoke() {
    allowed.value = !FEATURES.mapConsent
    try {
      localStorage.removeItem(KEY)
    } catch {
      // ignore
    }
  }

  return { allowed, allow, revoke }
}
