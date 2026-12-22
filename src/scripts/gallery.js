const gallery = document.querySelector('.tout')
const dialog = document.querySelector('dialog')
const cards = [...gallery.querySelectorAll('li')]
const groups = { painting: 'works', drawing: 'works', digital: 'digital', photo: 'photos' }
const inGroup = name => cards.filter(card => !name || groups[card.dataset.kind] === name)
let list = cards
let open = 0
let opener

gallery.querySelector('.filter').addEventListener('click', e => {
  const choice = e.target.closest('button')
  if (!choice) return
  for (const b of choice.parentNode.children) b.setAttribute('aria-pressed', b === choice)
  gallery.dataset.show = choice.dataset.show
  const visible = inGroup(choice.dataset.show)
  for (const card of cards) card.hidden = !visible.includes(card)
})

function show(index) {
  open = (index + list.length) % list.length
  const button = list[open].querySelector('button'), source = button.firstElementChild
  const image = dialog.querySelector('img'), title = dialog.querySelector('b')
  image.width = button.dataset.width
  image.height = button.dataset.height
  image.src = button.dataset.full
  image.alt = source.alt
  title.textContent = button.dataset.title || ''
  title.lang = button.dataset.lang || 'fr'
  dialog.querySelector('small').textContent = button.dataset.info || ''
  dialog.querySelector('q').textContent = button.dataset.text || ''
  dialog.querySelector('q').lang = button.dataset.lang || 'fr'
  dialog.classList.toggle('hung', list[open].matches('[data-kind=painting]'))
  dialog.classList.toggle('lit', list[open].matches('[data-kind=digital]'))
  dialog.classList.toggle('told', !!button.dataset.text)
  dialog.querySelector('span').textContent = (open + 1) + ' / ' + list.length
}

gallery.querySelector('ul').addEventListener('click', e => {
  const card = e.target.closest('li')
  if (!card) return
  list = cards.filter(other => !other.hidden)
  opener = null
  show(list.indexOf(card))
  dialog.showModal()
})
document.querySelector('.digital')?.addEventListener('click', e => {
  opener = e.target.closest('button')
  if (!opener) return
  list = inGroup('digital')
  show(list.findIndex(card => card.firstElementChild.dataset.id === opener.dataset.work))
  dialog.showModal()
})
dialog.addEventListener('click', e => {
  if (e.target.dataset.step) show(open + Number(e.target.dataset.step))
  if ('close' in e.target.dataset) dialog.close()
})
dialog.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') show(open - 1)
  if (e.key === 'ArrowRight') show(open + 1)
})
dialog.addEventListener('close', () => (opener ?? list[open].querySelector('button')).focus())
