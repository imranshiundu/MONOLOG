const $ = selector => document.querySelector(selector)
const header = $('header')
const nav = $('#navigation')
const viewer = $('#viewer')
const cards = [...document.querySelectorAll('.project')]
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Nairobi', hour: '2-digit', minute: '2-digit'
})

function tick() {
  $('time').textContent = clock.format(new Date())
}
tick()
setInterval(tick, 10000)

const sections = [...header.querySelectorAll('nav a[href^="#"]')].map(link => ({
  link, section: $(link.hash)
}))
function updateHeader() {
  header.classList.toggle('solid', window.scrollY > 48)
  for (const { link, section } of sections) {
    const { top, bottom } = section.getBoundingClientRect()
    if (top <= 90 && bottom > 90) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
updateHeader()
window.addEventListener('scroll', updateHeader, { passive: true })
window.addEventListener('resize', updateHeader)

$('.menu').onclick = () => nav.showModal()
nav.onclick = event => {
  if (event.target.closest('a, .close')) nav.close()
}
const modes = [...document.querySelectorAll('.switch button')]
modes.forEach((button, index) => {
  button.onclick = () => {
    $('.projects').classList.toggle('list', index === 1)
    modes.forEach(item => item.setAttribute('aria-pressed', String(button === item)))
  }
})

// One history entry for the entire gallery. Back returns to the opening card.
let current = 0
function showProject() {
  const index = cards.findIndex(card => card.hash === location.hash)
  if (index < 0) {
    if (viewer.open) viewer.close()
    return
  }
  current = index
  const card = cards[current]
  const source = card.querySelector('img')
  const image = $('.slide img')
  image.src = source.src
  image.alt = source.alt
  $('#title').textContent = card.querySelector('h3').textContent
  $('.slide span').textContent = card.querySelector('span').textContent + ' · Concept'
  $('.slide p').textContent = card.querySelector('p').textContent
  $('#position').textContent = (current + 1) + ' / ' + cards.length
  if (!viewer.open) viewer.showModal()
  viewer.scrollTop = 0
}
for (const link of [...cards, $('.feature')]) {
  link.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    history.pushState({ gallery: true }, '', link.hash)
    showProject()
  }
}
function step(direction) {
  const next = (current + direction + cards.length) % cards.length
  history.replaceState(history.state, '', cards[next].hash)
  showProject()
}
function closeViewer() {
  if (history.state?.gallery) history.back()
  else {
    history.replaceState(null, '', '#work')
    viewer.close()
    $('#work').scrollIntoView({ behavior: 'instant' })
    cards[current].focus()
  }
}
$('.next').onclick = () => step(1)
$('.prev').onclick = () => step(-1)
$('#viewer .close').onclick = closeViewer
viewer.oncancel = event => {
  event.preventDefault()
  closeViewer()
}
viewer.onkeydown = event => {
  if (event.key === 'ArrowRight') step(1)
  if (event.key === 'ArrowLeft') step(-1)
}
let start
$('.slide img').onpointerdown = event => {
  if (event.isPrimary) start = event
}
$('.slide img').onpointerup = event => {
  if (event.pointerId !== start?.pointerId) return
  const distance = event.clientX - start.clientX
  if (Math.abs(distance) > 50 && Math.abs(distance) > Math.abs(event.clientY - start.clientY)) {
    step(distance < 0 ? 1 : -1)
  }
  start = null
}
window.addEventListener('hashchange', showProject)
showProject()

let reset
$('#copy').onclick = async () => {
  const message = $('[role=status]')
  try {
    await navigator.clipboard.writeText($('.email a').textContent.trim())
    message.textContent = 'Email copied'
  } catch {
    const selection = window.getSelection()
    selection.selectAllChildren($('.email a'))
    message.textContent = 'Address selected. Use your device’s Copy command.'
  }
  clearTimeout(reset)
  reset = setTimeout(() => { message.textContent = '' }, 4000)
}
