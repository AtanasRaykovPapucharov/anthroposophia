// ============================================================================
//  App switches — change here, rebuild, and the whole app follows
// ============================================================================

export const FEATURES = {
  // The module for Dr Dokova (appointments, groups, chat, call, the doctor's
  // profile and every link to it). Temporarily hidden: set to true to show it
  // again. Its data and photo stay in src/data/doctor.js and public/images.
  doctor: false,

  // Ask before loading the map from OpenStreetMap (whose servers then see the
  // visitor's IP address). false = the map shows straight away; the privacy
  // policy says so. true = a "Show the map" step comes first.
  mapConsent: false,
}

// Who publishes the app, shown in the privacy policy while the doctor module is
// hidden. Fill in before publishing — a privacy policy must name who is
// responsible and how to reach them.
export const PUBLISHER = {
  name: '',
  email: '',
}
