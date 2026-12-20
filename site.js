const $ = selector => document.querySelector(selector)
const $$ = selector => document.querySelectorAll(selector)
const all = videos.episodes.concat(videos.shorts)
const url = ([id, , duration]) => 'https://www.youtube.com/' + (duration ? 'watch?v=' : 'shorts/') + id
let format = 'episodes', expanded = false, current = ''
function render() {
  const short = format === 'shorts'
  $('#videoHeading').innerHTML = short ? 'Featured <span class="underline">Shorts</span>' : 'Latest <span class="underline">episodes</span>'
  $('#cards').classList.toggle('short', short)
  $('#cards').replaceChildren()
  videos[format].slice(0, expanded || short ? undefined : 3).forEach(row => {
    const [id, title, duration] = row
    const card = document.createElement('a')
    card.href = url(row)
    card.dataset.video = id
    card.innerHTML = '<div class="thumb"><img loading="lazy" alt=""><span></span><i><svg aria-hidden="true"><use href="#play"/></svg></i></div><h3></h3>'
    card.querySelector('img').src = 'media/' + id + '.jpg'
    card.querySelector('h3').textContent = title
    card.querySelector('span').textContent = duration || 'Short'
    $('#cards').append(card)
  })
  $('#more').hidden = short
  $('#playlist').hidden = !short && !expanded
  $('#playlist').href = 'https://youtube.com/playlist?list=' + (short ? 'PLMC0omaqXrVU' : 'PLXCclk1Cie8w')
  $('#more').textContent = expanded ? 'Show fewer episodes' : 'Show all episodes'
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
  else $('#cards a:nth-child(4)').focus({preventScroll:true})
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
  $$('#nav a').forEach(a => {
    if ($(a.hash).getBoundingClientRect().top < innerHeight * 0.36) section = a.hash
  })
  if (innerHeight + scrollY >= document.body.offsetHeight-5) section = '#suggest'
  $$('#nav a').forEach(a => a.hash === section ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'))
}
addEventListener('scroll', highlight, {passive:true})
highlight()
$('#combo').onsubmit = e => {
  e.preventDefault()
  const flavor = $('#flavor').value
  const chips = flavor === 'Dad’s choice' ? 'Dad’s favorite Doritos' : flavor + ' Doritos'
  $('#idea').value = 'Try ' + chips + ' with ' + $('#food').value.trim() + '! Does it Dorito?'
  $('#result').textContent = ''
  $('#combo').hidden = true
  $('#comment').hidden = false
  $('#copy').focus({preventScroll:true})
}
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText($('#idea').value)
    $('#result').textContent = 'Copied! Paste it in the YouTube comments.'
  } catch {
    $('#idea').focus()
    $('#idea').select()
    $('#result').textContent = 'Use Copy on the selected text.'
  }
}
$('#idea').oninput = () => $('#result').textContent = ''
$('.edit').onclick = () => {
  $('#comment').hidden = true
  $('#combo').hidden = false
  $('#food').focus()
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
