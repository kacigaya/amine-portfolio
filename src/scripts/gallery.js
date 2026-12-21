const gallery = document.querySelector('.tout')
const dialog = document.querySelector('dialog')
const cards = [...gallery.querySelectorAll('li')]
const shown = () => cards.filter(card => !card.hidden)
let open = 0

gallery.querySelector('.filter').addEventListener('click', e => {
  const choice = e.target.closest('button')
  if (!choice) return
  for (const b of choice.parentNode.children) b.setAttribute('aria-pressed', b === choice)
  gallery.dataset.show = choice.dataset.show
  for (const card of cards) card.hidden = !!choice.dataset.show && (card.dataset.kind === 'photo') !== (choice.dataset.show === 'photos')
})

function show(index) {
  const list = shown()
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
  dialog.classList.toggle('told', !!button.dataset.text)
  dialog.querySelector('span').textContent = (open + 1) + ' / ' + list.length
}

gallery.querySelector('ul').addEventListener('click', e => {
  const card = e.target.closest('li')
  if (!card) return
  show(shown().indexOf(card))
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
dialog.addEventListener('close', () => shown()[open].querySelector('button').focus())
