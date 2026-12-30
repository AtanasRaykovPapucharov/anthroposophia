<script setup>
import { computed } from 'vue'
import { useQuasar } from 'quasar'
import PageIntro from '@/components/PageIntro.vue'
import { useContent } from '@/composables/useContent'
import { useDoctor } from '@/composables/useDoctor'
import { useMapConsent } from '@/composables/useMapConsent'
import { usePracticeKey } from '@/composables/usePracticeKey'
import { formatFingerprint } from '@/services/cryptoService'
import { FEATURES, PUBLISHER } from '@/config'

// Date of the last change to this policy — update it whenever the text changes
const UPDATED = new Date(2026, 11, 30)

const { t, locale } = useContent()
const { doctor } = useDoctor()
const $q = useQuasar()
const mapConsent = useMapConsent()
const practiceKey = usePracticeKey()
if (FEATURES.doctor) practiceKey.init()

// With the doctor module switched off there are no requests, chat or calls,
// so the policy only describes what the app itself does.
const sections = FEATURES.doctor
  ? [
      'controller',
      'noServer',
      'booking',
      'encryption',
      'purpose',
      'device',
      'chat',
      'map',
      'hosting',
      'retention',
      'rights',
      'security',
    ]
  : [
      'controllerApp',
      'noServer',
      'device',
      'map',
      'hosting',
      'retentionApp',
      'rightsApp',
      'security',
    ]

const params = computed(() => ({
  name: doctor.value.name,
  email: doctor.value.contact.email || '—',
  fingerprint: formatFingerprint(practiceKey.fingerprint.value) || '—',
  publisher: PUBLISHER.name || t('privacy.publisherFallback'),
}))

const updated = computed(() =>
  new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'long', year: 'numeric' }).format(
    UPDATED,
  ),
)

// the map text depends on whether the map asks first (src/config.js)
const textKey = (id) => (id === 'map' && !FEATURES.mapConsent ? 'mapDirect' : id)

function revokeMap() {
  mapConsent.revoke()
  $q.notify({ message: t('privacy.mapRevoked'), icon: 'sym_r_check', color: 'positive' })
}
</script>

<template>
  <q-page>
    <div class="page-wrap">
      <PageIntro
        :title="t('privacy.title')"
        :lead="t('privacy.lead')"
        icon="sym_r_shield_lock"
        :colors="['#3e8e9a', '#8a6bb8', '#6f9e6a', '#3b4a8c']"
        :seed="2"
      />

      <p class="small muted">{{ t('privacy.updated', { date: updated }) }}</p>

      <section v-for="id in sections" :key="id" class="reading block" :aria-labelledby="`p-${id}`">
        <h2 :id="`p-${id}`">{{ t(`privacy.sections.${id}.title`) }}</h2>
        <p>{{ t(`privacy.sections.${textKey(id)}.text`, params) }}</p>

        <p v-if="id === 'controllerApp' && PUBLISHER.email">
          {{ t('privacy.contactLine') }}
          <a :href="`mailto:${PUBLISHER.email}`">{{ PUBLISHER.email }}</a>
        </p>

        <p v-if="id === 'encryption' && practiceKey.status.value !== 'ready'" class="small muted">
          {{ t('privacy.encryptionInactive') }}
        </p>

        <q-btn
          v-if="id === 'map' && FEATURES.mapConsent && mapConsent.allowed.value"
          outline
          no-caps
          icon="sym_r_map"
          :label="t('privacy.mapRevoke')"
          class="ghost-btn"
          @click="revokeMap"
        />
      </section>
    </div>
  </q-page>
</template>

<style scoped>
.block h2 {
  font-size: var(--fs-h3);
  margin-top: 1.3em;
}

.ghost-btn {
  color: var(--app-text);
}
</style>
