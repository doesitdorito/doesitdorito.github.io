const $ = selector => document.querySelector(selector)
const $$ = selector => document.querySelectorAll(selector)
const all = videos.episodes.concat(videos.shorts)
for (const row of all) {
  // Keep trailing YouTube tags out of the card and player headings.
  if (row[3] === 'youtube') row[1] = row[1].replace(/(?:\s+#[^\s#]+)+$/u, '')
}
const url = ([id, , duration]) => 'https://www.youtube.com/' + (duration ? 'watch?v=' : 'shorts/') + id
let format = 'episodes', expanded = false, current = ''
function render() {
  const short = format === 'shorts'
  const limit = short ? 5 : 3
  $('#videoHeading').innerHTML = short ? 'Latest <span class="underline">Shorts</span>' : 'Latest <span class="underline">episodes</span>'
  $('#cards').classList.toggle('short', short)
  $('#cards').replaceChildren()
  videos[format].slice(0, expanded ? undefined : limit).forEach(row => {
    const [id, title, duration] = row
    const card = document.createElement('a')
    card.href = url(row)
    card.dataset.video = id
    card.innerHTML = '<div class="thumb"><img loading="lazy" alt=""><span></span><i><svg aria-hidden="true"><use href="#play"/></svg></i></div><h3></h3>'
    const image = card.querySelector('img')
    const remote = row[3] === 'youtube'
    const thumbnail = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'
    image.onerror = () => {
      image.onerror = () => { image.onerror = null; image.src = 'front_wordmark_red.png'; image.style.objectFit = 'contain' }
      image.src = thumbnail
    }
    image.src = remote ? 'https://i.ytimg.com/vi/' + id + '/sddefault.jpg' : 'media/' + id + '.jpg'
    card.querySelector('h3').textContent = title
    card.querySelector('span').textContent = duration || 'Short'
    $('#cards').append(card)
  })
  $('#more').hidden = videos[format].length <= limit
  $('#playlist').hidden = !expanded && !$('#more').hidden
  $('#playlist').href = 'https://youtube.com/playlist?list=' + (short ? 'PLMC0omaqXrVU' : 'PLXCclk1Cie8w')
  $('#more').textContent = (expanded ? 'Show fewer ' : 'Show all ') + (short ? 'Shorts' : 'episodes')
  $$('[data-format]').forEach(b => b.setAttribute('aria-pressed', b.dataset.format === format))
}
render()
$$('[data-format]').forEach(b => b.onclick = () => {
  if (format === b.dataset.format) return
  format = b.dataset.format
  expanded = false
  render()
})
$('#more').onclick = () => {
  expanded = !expanded
  render()
  if (!expanded) $('#episodes').scrollIntoView()
  else $$('#cards a')[format === 'shorts' ? 5 : 3]?.focus({preventScroll:true})
}
const modal = $('dialog')
function showVideo(row) {
  const [id, title, duration] = row
  current = id
  $('#nowPlaying').textContent = title
  $('#external').href = url(row)
  const frame = document.createElement('iframe')
  frame.referrerPolicy = 'strict-origin-when-cross-origin'
  frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0'
  frame.title = title
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
  frame.allowFullscreen = true
  modal.classList.toggle('vertical', !duration)
  $('#player').replaceChildren(frame)
  if (!modal.open) modal.showModal()
}
document.addEventListener('click', e => {
  const link = e.target.closest('[data-video]')
  if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
    e.preventDefault()
    showVideo(all.find(v => v[0] === link.dataset.video))
  }
  if (e.target.closest('.surprise')) {
    const choices = videos.episodes.filter(row => row[0] !== current && (modal.open || row[0] !== 'JUN71Y1Hx9k'))
    showVideo(choices[Math.floor(Math.random()*choices.length)])
  }
  if (!e.target.closest('.menu')) toggleMenu(false)
})
$('#close').onclick = () => modal.close()
modal.onclose = () => $('#player').replaceChildren()
modal.onclick = e => { if (e.target === modal) modal.close() }
function toggleMenu(open) {
  $('.menu').setAttribute('aria-expanded', open)
  $('#nav').classList.toggle('open', open)
}
$('.menu').onclick = () => toggleMenu(!$('#nav').classList.contains('open'))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#nav').classList.contains('open')) {
    toggleMenu(false)
    $('.menu').focus()
  }
})
function highlight() {
  let section = '#home'
  $$('#nav a[href^="#"]').forEach(a => {
    if ($(a.hash).getBoundingClientRect().top < innerHeight * 0.36) section = a.hash
  })
  if (innerHeight + scrollY >= document.body.offsetHeight-5) section = '#suggest'
  $$('#nav a[href^="#"]').forEach(a => a.hash === section ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'))
}
addEventListener('scroll', highlight, {passive:true})
highlight()
const combo = $('#combo')
const sendButton = $('#sendCombo')
const statusLine = $('#sendStatus')
combo.onsubmit = async event => {
  event.preventDefault()
  if (sendButton.disabled) return
  const flavor = $('#flavor').value
  const food = $('#food').value.trim()
  if (!food) {
    statusLine.textContent = 'Add a food to pair with your chips.'
    $('#food').focus()
    return
  }
  const data = new FormData()
  data.set('subject', 'DID | New Combo Request')
  data.set('Doritos flavor', flavor)
  data.set('Food pairing', food)
  data.set('_gotcha', $('#leaveEmpty').value)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  for (const el of [sendButton, $('#flavor'), $('#food')]) el.disabled = true
  statusLine.textContent = 'Sending your combo…'
  try {
    const response = await fetch(combo.action, {
      method: 'POST', body: data, headers: { Accept: 'application/json' },
      signal: controller.signal, credentials: 'omit'
    })
    if (!response.ok) {
      statusLine.textContent = response.status === 429
        ? 'Too many suggestions at once. Please try again later.'
        : 'The form couldn’t accept your combo. Please try later or leave it in our YouTube comments.'
      return
    }
    const receipt = await response.json()
    if (!receipt || receipt.ok === false || receipt.errors?.length) throw new Error('No confirmation')
    combo.reset()
    combo.hidden = true
    $('#thanks').hidden = false
    $('#thanksTitle').focus({preventScroll:true})
    document.dispatchEvent(new Event('combo-confirmed'))
    statusLine.textContent = ''
  } catch {
    statusLine.textContent = 'We couldn’t confirm your submission. Your idea is still here. Check your connection and try again later.'
  } finally {
    clearTimeout(timer)
    for (const el of [sendButton, $('#flavor'), $('#food')]) el.disabled = false
  }
}
$('#anotherCombo').onclick = () => {
  $('#thanks').hidden = true
  combo.hidden = false
  $('#flavor').focus()
}
const moon = $('.moon')
function setNight(enabled) {
  document.documentElement.classList.toggle('night', enabled)
  moon.setAttribute('aria-pressed', String(enabled))
  moon.title = enabled ? 'Return to daylight' : 'After dark'
  $('meta[name=theme-color]').content = enabled ? '#191429' : '#fff8e9'
}
try { setNight(localStorage.getItem('did-night') === 'yes') } catch {}
moon.onclick = () => {
  const active = !document.documentElement.classList.contains('night')
  setNight(active)
  try { localStorage.setItem('did-night', active ? 'yes' : 'no') } catch {}
}
