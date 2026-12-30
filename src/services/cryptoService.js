// ============================================================================
//  End-to-end encryption of appointment requests (OpenPGP, RFC 9580 / 4880)
// ============================================================================
//  The request is encrypted in the patient's browser with the PRACTICE'S PUBLIC
//  KEY. Only the practice's private key — which never leaves the doctor's own
//  computer — can decrypt it. E-mail providers, Telegram, WhatsApp, Viber or a
//  future server only ever see the encrypted text.
//
//  • Library: openpgp.js (well-audited, used by Proton Mail). Loaded on demand, so
//    it does not slow down the rest of the app.
//  • The key is pinned: its fingerprint must match the one written in
//    src/data/doctor.js, otherwise nothing is encrypted with it.
//  • Private keys are rejected — a private key must never be shipped in the app.
//  • Never write your own cryptography; keep using this library or Web Crypto.
// ============================================================================

let openpgpModule = null
async function lib() {
  openpgpModule ??= await import('openpgp')
  return openpgpModule
}

export class KeySetupError extends Error {
  constructor(code) {
    super(code)
    this.code = code // 'invalidKey' | 'privateKey' | 'fingerprintMissing' | 'fingerprintMismatch' | 'noEncryptionKey'
  }
}

export const normalizeFingerprint = (fp = '') => fp.replace(/[^0-9a-f]/gi, '').toUpperCase()
export const formatFingerprint = (fp = '') =>
  normalizeFingerprint(fp)
    .match(/.{1,4}/g)
    ?.join(' ') ?? ''

/**
 * Reads and checks the practice's public key.
 * @returns {{ key, fingerprint: string, expires: Date | null }}
 */
export async function loadPracticeKey(armoredKey, expectedFingerprint) {
  const openpgp = await lib()
  let key
  try {
    key = await openpgp.readKey({ armoredKey })
  } catch {
    throw new KeySetupError('invalidKey')
  }
  if (key.isPrivate()) throw new KeySetupError('privateKey')

  const fingerprint = normalizeFingerprint(key.getFingerprint())
  const expected = normalizeFingerprint(expectedFingerprint)
  if (!expected) throw new KeySetupError('fingerprintMissing')
  if (expected !== fingerprint) throw new KeySetupError('fingerprintMismatch')

  try {
    await key.getEncryptionKey() // fails if the key is expired, revoked or cannot encrypt
  } catch {
    throw new KeySetupError('noEncryptionKey')
  }

  const expiration = await key.getExpirationTime()
  return {
    key,
    fingerprint,
    expires: expiration instanceof Date ? expiration : null,
  }
}

/** Encrypts a text for the practice and returns an ASCII-armored PGP message. */
export async function encryptForPractice(text, key) {
  const openpgp = await lib()
  return openpgp.encrypt({
    message: await openpgp.createMessage({ text }),
    encryptionKeys: key,
    format: 'armored',
  })
}
