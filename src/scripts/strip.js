const strip = document.querySelector('.seen ul')
let origin = null

strip?.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button) return
  strip.setPointerCapture(e.pointerId)
  origin = strip.scrollLeft + e.clientX
})
strip?.addEventListener('pointermove', e => {
  if (origin !== null) strip.scrollLeft = origin - e.clientX
})
strip?.addEventListener('lostpointercapture', () => (origin = null))
strip?.addEventListener('dragstart', e => e.preventDefault())
