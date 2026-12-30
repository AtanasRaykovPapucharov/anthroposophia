<script setup>
import { ref, computed } from 'vue'
import PageIntro from '@/components/PageIntro.vue'
import YearCircle from '@/components/YearCircle.vue'
import { FESTIVALS } from '@/data/festivals'
import {
  festivalDate,
  nextOccurrence,
  daysUntil,
  activeSeason,
  festivalYear,
} from '@/composables/useFestivalDates'
import { upcomingEvents } from '@/data/events'
import { CENTERS } from '@/data/centers'
import { useContent } from '@/composables/useContent'
import { useDateRange } from '@/composables/useDateRange'

const { t, locale, pick } = useContent()

// this year and the next; from the Holy Nights on, the coming year is shown first
const thisYear = new Date().getFullYear()
const years = [thisYear, thisYear + 1]
const year = ref(festivalYear())
const season = activeSeason()

const upcomingId = computed(() => {
  const list = FESTIVALS.map((f) => ({ id: f.id, date: nextOccurrence(f.id) }))
  list.sort((a, b) => a.date - b.date)
  return list[0].id
})

const selected = ref(season?.id ?? upcomingId.value)

const fmt = computed(
  () => new Intl.DateTimeFormat(locale.value, { weekday: 'short', day: 'numeric', month: 'long' }),
)

const rows = computed(() =>
  FESTIVALS.map((f) => {
    const date = festivalDate(f.id, year.value)
    const next = nextOccurrence(f.id)
    return { ...f, date, label: fmt.value.format(date), days: daysUntil(next) }
  }),
)

const current = computed(() => rows.value.find((r) => r.id === selected.value))

function select(id) {
  selected.value = id
}

const dayMonth = computed(
  () => new Intl.DateTimeFormat(locale.value, { day: 'numeric', month: 'long' }),
)

function daysText(days) {
  if (days === 0) return t('home.today')
  if (days === 1) return t('home.tomorrow')
  return t('home.inDays', { n: days })
}

// ------------------------------------------------------------ conferences
const events = upcomingEvents()
const formatRange = useDateRange({ day: 'numeric', month: 'long', year: 'numeric' })
const eventDates = (e) => formatRange(e.startDate, e.endDate)
// ', Dornach, Switzerland' after the linked centre name, or just the place
const placeText = (e) => (e.centre ? ', ' : '') + t(`events.places.${e.place}`)
const centreCat = (id) => CENTERS.find((c) => c.id === id)?.cat
const centreName = (id) => pick(CENTERS.find((c) => c.id === id)?.name ?? '')
</script>

<template>
  <q-page>
    <div class="page-wrap">
      <PageIntro
        :title="t('festivals.title')"
        :lead="t('festivals.lead')"
        icon="sym_r_calendar_month"
        :colors="['#e0b04a', '#3b4a8c', '#6f9e6a', '#b5517a']"
        :seed="4"
      />

      <section class="year-grid">
        <div class="circle-wrap">
          <div class="years" role="group" :aria-label="t('festivals.chooseYear')">
            <button
              v-for="y in years"
              :key="y"
              type="button"
              class="year-chip"
              :class="{ 'is-on': year === y }"
              :aria-pressed="year === y"
              @click="year = y"
            >
              {{ y }}
            </button>
          </div>
          <YearCircle v-model="selected" :year="year" />
          <p class="small muted circle-hint">{{ t('festivals.circleHint') }}</p>
        </div>

        <article
          v-if="current"
          class="detail"
          :style="{ '--tint': current.color }"
          aria-live="polite"
        >
          <q-icon :name="current.icon" size="36px" class="detail-icon" />
          <h2 class="detail-title">{{ t(`festivals.items.${current.id}.title`) }}</h2>
          <p class="detail-date">
            {{ current.label
            }}<template v-if="current.movable">, {{ t('festivals.movable') }}</template>
          </p>
          <p class="prose">{{ t(`festivals.items.${current.id}.text`) }}</p>
          <p class="detail-custom">
            <strong>{{ t('festivals.customs') }}</strong>
            {{ t(`festivals.items.${current.id}.customs`) }}
          </p>
          <p v-if="season && current.id === season.id" class="detail-next">
            {{ t('home.nowUntil', { date: dayMonth.format(season.until) }) }}
          </p>
          <p v-else-if="current.id === upcomingId" class="detail-next">
            {{ daysText(current.days) }}
          </p>
        </article>
      </section>

      <section aria-labelledby="list-title">
        <h2 id="list-title">{{ t('festivals.listTitle', { year }) }}</h2>
        <ol class="flist">
          <li v-for="r in rows" :key="r.id">
            <button
              type="button"
              class="frow"
              :class="{ 'is-active': selected === r.id }"
              :style="{ '--tint': r.color }"
              @click="select(r.id)"
            >
              <span class="frow-dot" />
              <span class="frow-title">{{ t(`festivals.items.${r.id}.title`) }}</span>
              <span class="frow-date">{{ r.label }}</span>
            </button>
          </li>
        </ol>
      </section>

      <section id="events" class="events" aria-labelledby="events-title">
        <h2 id="events-title">{{ t('events.title') }}</h2>
        <p class="lead small-lead">{{ t('events.lead') }}</p>
        <p v-if="!events.length" class="muted">{{ t('events.empty') }}</p>
        <ol class="elist">
          <li v-for="e in events" :key="e.id" class="event">
            <div class="event-date">{{ eventDates(e) }}</div>
            <div class="event-body">
              <h3 class="event-title">{{ t(`events.items.${e.id}.title`) }}</h3>
              <p class="event-text">{{ t(`events.items.${e.id}.text`) }}</p>
              <p class="event-meta">
                <span
                  ><q-icon name="sym_r_groups" size="18px" />
                  {{ t(`events.organisers.${e.organiser}`) }}</span
                >
                <span>
                  <q-icon name="sym_r_pin_drop" size="18px" />
                  <span>
                    <router-link
                      v-if="e.centre"
                      :to="{ path: '/map', query: { cat: centreCat(e.centre) } }"
                      >{{ centreName(e.centre) }}</router-link>{{ placeText(e) }}
                  </span>
                </span>
              </p>
              <a :href="e.url" target="_blank" rel="noopener noreferrer" class="event-link">
                {{ t('events.details') }} <q-icon name="sym_r_open_in_new" size="16px" />
              </a>
            </div>
          </li>
        </ol>
        <p class="small muted">{{ t('events.source') }}</p>
      </section>

      <section class="reading notes">
        <h2>{{ t('festivals.soulCalendar.title') }}</h2>
        <p>{{ t('festivals.soulCalendar.text') }}</p>
        <h2>{{ t('festivals.south.title') }}</h2>
        <p>{{ t('festivals.south.text') }}</p>
      </section>
    </div>
  </q-page>
</template>

<style scoped lang="scss">
.year-grid {
  display: grid;
  gap: 28px;
  align-items: center;
}

@media (min-width: 860px) {
  .year-grid {
    grid-template-columns: minmax(300px, 420px) 1fr;
    gap: 48px;
  }
}

.years {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 10px;
}

.year-chip {
  appearance: none;
  font: inherit;
  cursor: pointer;
  padding: 6px 18px;
  min-height: 40px;
  border-radius: 999px;
  border: 1px solid var(--app-border);
  background: var(--app-surface);
  color: var(--app-text);
  font-variant-numeric: lining-nums;

  &.is-on {
    background: var(--app-surface-tint);
    border-color: var(--q-primary);
    font-weight: 700;
  }
}

.small-lead {
  font-size: 1.12rem;
  margin-bottom: 18px;
}

.events {
  margin-top: 16px;
  scroll-margin-top: 80px;
}

.elist {
  list-style: none;
  margin: 0 0 12px;
  padding: 0;
  display: grid;
  gap: 2px;
  max-width: 820px;
}

.event {
  display: grid;
  grid-template-columns: 11em 1fr;
  gap: 20px;
  padding: 16px 0;
  border-top: 1px solid var(--app-border);
}

.event-date {
  font-family: var(--font-serif);
  font-size: 1.1rem;
  line-height: 1.3;
  color: var(--app-muted);
  font-variant-numeric: lining-nums;
}

.event-title {
  font-size: 1.25rem;
  margin: 0 0 4px;
}

.event-text {
  margin: 0 0 8px;
  line-height: 1.5;
  color: var(--app-muted);
}

.event-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  margin: 0 0 6px;
  font-size: 0.95rem;

  span {
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }
}

.event-link {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  font-size: 0.95rem;
}

@media (max-width: 560px) {
  .event {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}

.circle-hint {
  text-align: center;
  margin-top: 8px;
}

.detail {
  padding: 26px 26px 18px;
  border-radius: 40px 8px 40px 8px;
  background:
    radial-gradient(
      120% 120% at 100% 0%,
      color-mix(in srgb, var(--tint) 30%, transparent),
      transparent 65%
    ),
    var(--app-surface);
  border: 1px solid var(--app-border);
}

.detail-icon {
  color: var(--tint);
  filter: brightness(0.85) saturate(1.3);
}

.detail-title {
  margin: 8px 0 4px;
}

.detail-date {
  color: var(--app-muted);
  margin-bottom: 14px;
}

.detail-custom {
  line-height: 1.55;
}

.detail-next {
  font-family: var(--font-serif);
  font-style: italic;
  color: var(--app-muted);
}

.flist {
  list-style: none;
  padding: 0;
  margin: 0;
  max-width: 720px;
}

.frow {
  appearance: none;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  width: 100%;
  cursor: pointer;
  text-align: left;
  display: grid;
  grid-template-columns: 16px 1fr auto;
  gap: 14px;
  align-items: center;
  padding: 12px 12px;
  border-bottom: 1px solid var(--app-border);

  &.is-active {
    background: color-mix(in srgb, var(--tint) 16%, transparent);
    border-radius: 16px 4px 16px 4px;
  }
}

.frow-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--tint);
}

.frow-title {
  font-family: var(--font-serif);
  font-size: 1.2rem;
}

.frow-date {
  color: var(--app-muted);
  font-size: 0.95rem;
  text-align: right;
}

.notes {
  margin-top: 16px;
}
</style>
