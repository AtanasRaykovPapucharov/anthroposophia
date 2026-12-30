import { ref } from 'vue'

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

const allowed = ref(read())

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
    allowed.value = false
    try {
      localStorage.removeItem(KEY)
    } catch {
      // ignore
    }
  }

  return { allowed, allow, revoke }
}
