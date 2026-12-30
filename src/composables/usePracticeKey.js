import { ref, readonly } from 'vue'
import { DOCTOR } from '@/data/doctor'
import { loadPracticeKey, encryptForPractice } from '@/services/cryptoService'

// One shared state for the whole app: the key is read and checked once.
const status = ref('idle') // idle | none | loading | ready | error
const fingerprint = ref('')
const expires = ref(null)
const errorCode = ref('')
let key = null
let loading = null

export function usePracticeKey() {
  async function init() {
    const { pgpPublicKey, pgpFingerprint } = DOCTOR.contact
    if (!pgpPublicKey?.trim()) {
      status.value = 'none'
      return
    }
    if (loading) return loading
    status.value = 'loading'
    loading = loadPracticeKey(pgpPublicKey, pgpFingerprint)
      .then((res) => {
        key = res.key
        fingerprint.value = res.fingerprint
        expires.value = res.expires
        status.value = 'ready'
      })
      .catch((e) => {
        errorCode.value = e.code || 'invalidKey'
        status.value = 'error'
        // for the person maintaining the app
        console.error('[encryption] practice key not usable:', errorCode.value)
      })
    return loading
  }

  async function encrypt(text) {
    if (status.value !== 'ready' || !key) return null
    return encryptForPractice(text, key)
  }

  return {
    status: readonly(status),
    fingerprint: readonly(fingerprint),
    expires: readonly(expires),
    errorCode: readonly(errorCode),
    init,
    encrypt,
  }
}
