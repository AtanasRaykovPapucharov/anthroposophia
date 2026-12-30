# Security and data protection

This app handles personal data and, potentially, health information. This file explains what
protects that data today, how to switch on end-to-end encryption, and what to do when a server is added.

> The privacy policy (`/privacy`) is a carefully written draft, not legal advice. Have it reviewed
> by a data-protection specialist before publishing, and update the date in
> `src/pages/PrivacyPage.vue` (`UPDATED`) whenever the text changes.

## What is in place

| Measure                                             | Where                                                                | What it does                                                                                                                                                                                  |
| --------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No server, no accounts, no analytics                | whole app                                                            | Nothing about patients is stored by the app.                                                                                                                                                  |
| End-to-end encryption of booking requests (OpenPGP) | `src/services/cryptoService.js`, `src/composables/usePracticeKey.js` | Requests are encrypted in the patient's browser with the practice's public key. E-mail and messenger providers only see encrypted text. Active once a key is added (see below).               |
| Key pinning                                         | `pgpFingerprint` in `src/data/doctor.js`                             | The app refuses a key whose fingerprint does not match, a private key, an expired key, or no fingerprint.                                                                                     |
| No personal data in e-mail subjects when encrypted  | `DoctorPage.vue`                                                     | Subjects are never encrypted, so the app writes a neutral subject.                                                                                                                            |
| Self-hosted fonts                                   | `src/boot/fonts.js`                                                  | No visitor IP addresses go to Google Fonts.                                                                                                                                                   |
| Map consent (switchable)                            | `FEATURES.mapConsent` in `src/config.js`, `useMapConsent.js`         | Off by default: the map loads directly and the privacy policy says so. Set to `true` to ask first. Tiles send only the site's origin as referrer, which OpenStreetMap's tile policy requires. |
| Location stays local                                | `MapPage.vue`                                                        | "Near me" sorts the list in the browser; the position is never stored or sent.                                                                                                                |
| Security headers                                    | `vercel.json`, `public/_headers`                                     | Content-Security-Policy (only the app's own scripts), HSTS, no referrer, no framing, no camera/microphone, location only for the app itself.                                                  |
| Cryptographically random IDs                        | `src/services/chatService.js`                                        | `crypto.randomUUID()` instead of `Math.random()`.                                                                                                                                             |
| Privacy policy in five languages                    | `src/pages/PrivacyPage.vue`, `privacy.*` in `src/i18n`               | Linked from the menu, the About page, the booking form and the map.                                                                                                                           |

---

## Включване на криптирането / Turning on encryption

### Български

Криптирането работи с **ключова двойка**: _публичен ключ_ (влиза в приложението, може да се показва на
всеки) и _частен ключ_ (остава само на компютъра на д-р Докова и никога не се изпраща и не се поставя
в приложението). Най-лесно е с безплатната програма **Thunderbird**, която работи с всеки имейл адрес,
включително bg@aetheomed.net.

1. **Създаване на ключа.** Thunderbird → _Настройки на акаунта_ → bg@aetheomed.net →
   _Криптиране от край до край_ → _Добавяне на ключ…_ → _Създаване на нов OpenPGP ключ_.
   Изберете тип _ECC (елиптична крива)_ и валидност 2 години → _Генериране на ключ_.
2. **Пръстов отпечатък.** В _Мениджър на OpenPGP ключове_ отворете ключа – там е показан
   _пръстовият отпечатък_ (40 знака).
3. **Публичният ключ.** В мениджъра: десен бутон върху ключа → _Експортиране на публичен ключ във
   файл_. Отворете файла с текстов редактор и копирайте всичко – от
   `-----BEGIN PGP PUBLIC KEY BLOCK-----` до `-----END PGP PUBLIC KEY BLOCK-----`.
4. **В приложението.** В `src/data/doctor.js` поставете ключа между обратни кавички и отпечатъка:
   ```js
   pgpPublicKey: `-----BEGIN PGP PUBLIC KEY BLOCK-----
   ...
   -----END PGP PUBLIC KEY BLOCK-----`,
   pgpFingerprint: 'AB12 CD34 ...',
   ```
   Публикувайте нова версия на приложението. Върху формуляра ще се появи зелен катинар.
5. **Публикувайте отпечатъка** на aetheomed.net (напр. в „Контакти“), за да могат пациентите да го
   сравнят с показания в приложението.
6. **Резервно копие.** В мениджъра: _Резервно копие на таен ключ във файл_, със силна парола.
   Пазете файла офлайн (напр. USB в сейф). Без частния ключ получените заявки не могат да се прочетат.
7. **Четене на заявките.** Ако криптираният текст е в тялото на имейла, Thunderbird го декриптира
   автоматично. Ако пристигне като файл `request.asc` или чрез Telegram, отворете файла/текста в
   **Kleopatra** (Gpg4win, Windows) → _Бележник_ → _Декриптиране/Проверка_, или с
   `gpg --decrypt request.asc`.
8. **Подновяване.** Преди изтичането създайте нов ключ, сменете ключа и отпечатъка в приложението и на
   сайта. Пазете стария частен ключ, за да можете да четете по-стари заявки.

**Никога** не поставяйте частния ключ в приложението, не го изпращайте по имейл и не го качвайте в
облак. Приложението само отказва частен ключ, но по-важното е той изобщо да не напуска компютъра.

### English

Encryption uses a **key pair**: a _public key_ (goes into the app, may be shown to anyone) and a _private key_
(stays only on Dr Dokova's computer; never sent, never put in the app). The free **Thunderbird** works with any
address, including bg@aetheomed.net.

1. Thunderbird → _Account Settings_ → the address → _End-To-End Encryption_ → _Add Key…_ →
   _Create a new OpenPGP Key_, type _ECC (Elliptic Curve)_, expiry 2 years → _Generate key_.
2. _OpenPGP Key Manager_ → open the key to see its **fingerprint** (40 characters).
3. Right-click the key → _Export Public Key(s) To File_; copy the whole block including the BEGIN/END lines.
4. Put the block (between backticks) in `pgpPublicKey` and the fingerprint in `pgpFingerprint` in
   `src/data/doctor.js`, then deploy. A green lock appears on the booking form.
5. Publish the fingerprint on aetheomed.net so patients can compare it with the one shown in the app.
6. _Backup Secret Key(s) To File_ with a strong passphrase and keep it offline.
7. Reading requests: Thunderbird decrypts encrypted text in the body automatically. For an attached
   `request.asc` or text from Telegram use Kleopatra (Gpg4win) → _Notepad_ → _Decrypt/Verify_, or
   `gpg --decrypt request.asc`.
8. Before the key expires, create a new one and update the app and the website. Keep the old private key
   to read older requests.

---

## Security headers

`vercel.json` (Vercel) and `public/_headers` (Netlify, Cloudflare Pages) set the same headers. If you host
elsewhere, configure them on that server. Adjust them when features change:

- **A server or API is added:** add its address to `connect-src` (and `wss://…` for WebSockets).
- **Real video calls are added:** change `camera=()` and `microphone=()` to `camera=(self)` and
  `microphone=(self)` in `Permissions-Policy`.
- **Another map tile provider:** replace `https://*.tile.openstreetmap.org` in `img-src`.
- Never add `'unsafe-eval'` or external script hosts to `script-src`.

Check the headers after each deployment, e.g. with securityheaders.com or the browser's developer tools.

## When a server is added

- Host in Switzerland or the EU and sign a data processing agreement with every provider.
- HTTPS only; encrypt the database and disk; encrypt sensitive fields in the application with
  separate keys kept in a key management service (envelope encryption, AES-256-GCM).
- Keep booking requests end-to-end encrypted: the server should store only the encrypted blocks.
- Chat: use an established end-to-end protocol (e.g. Matrix/Olm, Signal protocol); never invent one.
- Calls: WebRTC (encrypted with DTLS-SRTP), own TURN server in CH/EU, no recording without consent.
- Patients sign in with one-time codes; staff with two-factor authentication; least-privilege access.
- Delete booking requests automatically after a set period; keep clinical content in the practice's
  medical record system, not in the app.
- No personal data in URLs or logs. Written breach plan (GDPR: authority within 72 hours; Switzerland:
  FDPIC as soon as possible). Data protection impact assessment and a security test before launch.

## Routine

- `node scripts/check-i18n.mjs` after editing texts; `npm audit` and dependency updates regularly.
- Pin new dependency versions that are at least two weeks old.
- Never commit private keys (`.gitignore` blocks common file names, but check before every commit).
