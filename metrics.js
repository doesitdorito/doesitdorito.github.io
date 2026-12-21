// Only public video metadata and fixed action names belong in analytics.
(() => {
  const catalog = new Map([...videos.episodes, ...videos.shorts].map(row => [row[0], row]))
  function report(action, fields) {
    try {
      const request = window.umami?.track(action, fields)
      request?.catch?.(() => {})
    } catch {
      // A blocked tracker must not interrupt playback or form confirmation.
    }
  }
  function reportVideo(id, source) {
    const row = catalog.get(id)
    if (!row) return
    report('Video selected', {video: row[1], id, type: row[2] ? 'Episode' : 'Short', source})
  }
  document.addEventListener('click', event => {
    const target = event.target
    const card = target.closest('[data-video]')
    if (card) {
      const source = card.closest('#cards') ? 'Gallery' : card.closest('#family') ? 'Family' : 'Featured'
      reportVideo(card.dataset.video, source)
    } else if (target.closest('.surprise')) {
      reportVideo(current, 'Surprise me')
    } else if (target.closest('a.sub')) {
      report('Subscribe clicked')
    }
  })
  document.addEventListener('combo-confirmed', () => report('Combo submitted'))
})()

// Keep page and referrer query strings and fragments out of the reports.
window.didMetricsFilter = function (type, payload) {
  if (type !== 'event' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return false
  let referrer = ''
  try {
    const source = new URL(payload.referrer)
    if (/^https?:$/.test(source.protocol) && source.hostname !== location.hostname) referrer = source.origin + '/'
  } catch {}
  return { ...payload, url: '/', referrer }
}

// Load independently of the player and suggestion form, on production only.
if (['doesitdorito.com', 'www.doesitdorito.com'].includes(location.hostname) &&
    !navigator.globalPrivacyControl && navigator.doNotTrack !== '1') {
  const tracker = document.createElement('script')
  tracker.async = true
  tracker.src = 'https://cloud.umami.is/script.js'
  tracker.referrerPolicy = 'no-referrer'
  Object.assign(tracker.dataset, {
    websiteId: '9b79d7ea-c9b3-49e9-9013-975ed13b1273',
    excludeSearch: 'true',
    excludeHash: 'true',
    doNotTrack: 'true',
    beforeSend: 'didMetricsFilter'
  })
  document.head.append(tracker)
}
