// ============================================================================
//  Conferences and events
// ============================================================================
//  Dates as published by the organisers (checked on 30 December 2026):
//  goetheanum.ch/en/calendar, medicalsection.goetheanum.ch/events and
//  sektion-landwirtschaft.org. Titles and descriptions: i18n events.items.<id>.
//  Past events are hidden automatically. Add new ones here — keep the list sorted.
//
//  start / end: 'YYYY-MM-DD' (inclusive) · organiser: i18n events.organisers.<key>
//  place: i18n events.places.<key> · centre: id in data/centers.js (map link)
// ============================================================================

export const EVENTS = [
  {
    id: 'artsTherapy2027',
    start: '2027-01-07',
    end: '2027-01-10',
    organiser: 'medical',
    place: 'goetheanum',
    centre: 'goetheanum',
    url: 'https://medicalsection.goetheanum.ch/events',
  },
  {
    id: 'agriStudyWeek2027',
    start: '2027-01-25',
    end: '2027-01-29',
    organiser: 'agriculture',
    place: 'goetheanum',
    centre: 'goetheanum',
    url: 'https://www.sektion-landwirtschaft.org/en/sv/intensive-study-week-2027',
  },
  {
    id: 'agriConference2027',
    start: '2027-02-03',
    end: '2027-02-06',
    organiser: 'agriculture',
    place: 'goetheanum',
    centre: 'goetheanum',
    url: 'https://www.sektion-landwirtschaft.org/en/sv/call-for-contributions-for-the-agriculture-conference-2027',
  },
  {
    id: 'eurythmy2027',
    start: '2027-03-24',
    end: '2027-03-28',
    organiser: 'performingArts',
    place: 'goetheanum',
    centre: 'goetheanum',
    url: 'https://goetheanum.ch/en/calendar',
  },
  {
    id: 'teachers2027',
    start: '2027-03-30',
    end: '2027-04-03',
    organiser: 'pedagogical',
    place: 'goetheanum',
    centre: 'goetheanum',
    url: 'https://goetheanum.ch/en/calendar',
  },
  {
    id: 'agm2027',
    start: '2027-04-16',
    end: '2027-04-18',
    organiser: 'society',
    place: 'goetheanum',
    centre: 'goetheanum',
    url: 'https://goetheanum.ch/en/calendar',
  },
  {
    id: 'mas2027',
    start: '2027-04-30',
    end: '2027-05-02',
    organiser: 'mathAstro',
    place: 'goetheanum',
    centre: 'goetheanum',
    url: 'https://goetheanum.ch/en/calendar',
  },
  {
    id: 'nursingHavelhoehe2027',
    start: '2027-06-04',
    end: '2027-06-05',
    organiser: 'havelhoehe',
    place: 'havelhoehe',
    centre: 'havelhoehe',
    url: 'https://medicalsection.goetheanum.ch/events',
  },
  {
    id: 'paintingTherapy2027',
    start: '2027-09-06',
    end: '2027-09-13',
    organiser: 'partner',
    place: 'dornach',
    url: 'https://medicalsection.goetheanum.ch/events',
  },
  {
    id: 'medicalConference2027',
    start: '2027-09-15',
    end: '2027-09-19',
    organiser: 'medical',
    place: 'tba',
    url: 'https://medicalsection.goetheanum.ch/events',
  },
]

const toDate = (s) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Events that have not ended yet, with Date objects, soonest first. */
export function upcomingEvents(from = new Date()) {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  return EVENTS.map((e) => ({ ...e, startDate: toDate(e.start), endDate: toDate(e.end) }))
    .filter((e) => e.endDate >= today)
    .sort((a, b) => a.startDate - b.startDate)
}
