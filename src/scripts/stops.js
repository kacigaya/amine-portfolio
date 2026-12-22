const still = matchMedia('(prefers-reduced-motion:reduce)').matches
const COLS = 24, ROWS = 18, ENOUGH = .55

document.querySelectorAll('.pair').forEach((pair, index) => {
  const canvas = pair.querySelector('canvas')
  const box = pair.querySelector('.frame')
  const button = pair.querySelector('button')
  const brush = pair.querySelector('.brush')
  const mount = pair.querySelector('.mount')
  const heading = pair.querySelector('h2')
  const title = heading.textContent
  const ctx = canvas.getContext('2d')
  const photo = new Image()
  const seen = new Set()
  let bristles, inks, shown = 0, normal, travelled, last, frame, state = 'photo'

  const radius = () => canvas.width * .085
  const stop = document.querySelectorAll('.rail li')[index]
  const progress = p => { if (p === shown) return; shown = p; heading.style.setProperty('--p', p); stop.style.setProperty('--p', p) }
  const cover = () => { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(photo, 0, 0, canvas.width, canvas.height) }

  function load() {
    normal = null
    travelled = 0
    inks = Array.from({ length: 8 }, (_, i) => ({ w: .025 + Math.random() * .06, a: i < 3 ? Math.random() * .7 : .45 + Math.random() * .55 }))
    bristles = Array.from({ length: 64 }, (_, i) => {
      const o = (i / 63) * 2 - 1
      return { d: Math.random() ** 2 * 1.1, o: o + (Math.random() - .5) * .05, ink: inks[Math.abs(o) > .72 ? i % 3 : 3 + i % 5] }
    })
  }

  function stroke(a, b, total = Infinity) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy)
    if (len < 1) return
    const r = radius()
    let n = { x: -dy / len, y: dx / len }
    if (normal) {
      if (n.x * normal.x + n.y * normal.y < 0) n = { x: -n.x, y: -n.y }
      const mx = normal.x * .7 + n.x * .3, my = normal.y * .7 + n.y * .3, m = Math.hypot(mx, my) || 1
      n = { x: mx / m, y: my / m }
    }
    const from = normal || n
    const back = { x: a.x - dx / len * .6, y: a.y - dy / len * .6 }
    for (const t of bristles) {
      if (travelled < t.d * r || travelled > total - t.d * r) continue
      t.ink.path ??= new Path2D()
      t.ink.path.moveTo(back.x + from.x * t.o * r, back.y + from.y * t.o * r)
      t.ink.path.lineTo(b.x + n.x * t.o * r, b.y + n.y * t.o * r)
    }
    normal = n
    travelled += len
  }

  function wipe() {
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'butt'
    for (const ink of inks) {
      if (!ink.path) continue
      ctx.globalAlpha = ink.a
      ctx.lineWidth = ink.w * radius() * 2
      ctx.stroke(ink.path)
      ink.path = null
    }
  }

  const covered = () => seen.size / (COLS * ROWS)

  function mark(p) {
    const cw = canvas.width / COLS, ch = canvas.height / ROWS, r = radius()
    for (let c = 0; c < COLS; c++) for (let l = 0; l < ROWS; l++)
      if (Math.hypot((c + .5) * cw - p.x, (l + .5) * ch - p.y) < r) seen.add(l * COLS + c)
  }

  function along(points, ms, end) {
    const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y))
    const total = lengths.reduce((a, b) => a + b, 0)
    const at = d => {
      let i = 0
      while (i < lengths.length - 1 && d > lengths[i]) d -= lengths[i++]
      const k = Math.min(1, d / lengths[i])
      return { x: points[i].x + (points[i + 1].x - points[i].x) * k, y: points[i].y + (points[i + 1].y - points[i].y) * k }
    }
    const step = radius() * .35
    let done = 0, prev = points[0], start
    const advance = to => { while (done < to) { done = Math.min(to, done + step); const p = at(done); stroke(prev, p, total); prev = p } wipe() }
    load()
    if (!ms) { advance(total); end?.(); return }
    const tick = now => {
      start ??= now
      const k = Math.min(1, (now - start) / ms)
      advance(total * k)
      if (k < 1) frame = requestAnimationFrame(tick); else end?.()
    }
    frame = requestAnimationFrame(tick)
  }

  const teaser = ms => along(pair.dataset.stroke.split(' ').map(s => { const [x, y] = s.split(',').map(Number); return { x: x * canvas.width, y: y * canvas.height } }), ms)

  function setState(next) {
    state = next
    pair.classList.toggle('done', next === 'painting')
    stop.classList.toggle('done', next === 'painting')
    button.textContent = next === 'painting' ? 'Show photo' : 'Show painting'
  }

  function paint() {
    box.classList.remove('waiting')
    cancelAnimationFrame(frame)
    last = null
    setState('painting')
    progress(1)
    document.getElementById('status').textContent = title + ': the painting is showing'
    const w = canvas.width, h = canvas.height, r = radius(), rows = Math.ceil(h / (r * 1.25)), path = []
    for (let i = 0; i <= rows; i++) {
      const y = i * h / rows
      path.push(i % 2 ? { x: w * 1.05, y: y - r * .5 } : { x: -w * .05, y: y + r * .5 })
    }
    const finish = () => {
      if (still) { ctx.clearRect(0, 0, w, h); return }
      canvas.animate({ opacity: [1, 0] }, 350).onfinish = () => { if (state === 'painting') ctx.clearRect(0, 0, w, h) }
    }
    along(path, still ? 0 : 1500, finish)
  }

  function unpaint() {
    cancelAnimationFrame(frame)
    seen.clear()
    setState('photo')
    progress(0)
    document.getElementById('status').textContent = title + ': the photo is showing'
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    cover()
    teaser(0)
    if (!still) canvas.animate({ opacity: [0, 1] }, 450)
  }

  function resize() {
    const ratio = Math.min(2, devicePixelRatio || 1)
    const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio)
    if (!w || !h || (w === canvas.width && h === canvas.height)) return
    cancelAnimationFrame(frame)
    canvas.width = w
    canvas.height = h
    if (state === 'painting') return
    seen.clear()
    last = null
    progress(0)
    cover()
    teaser(0)
  }

  const locate = () => {
    const b = canvas.getBoundingClientRect(), angle = -(parseFloat(getComputedStyle(mount).rotate) || 0) * Math.PI / 180
    const cos = Math.cos(angle), sin = Math.sin(angle), width = canvas.clientWidth, height = canvas.clientHeight
    return (e, k = canvas.width / width) => {
      const x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2
      return { x: (x * cos - y * sin + width / 2) * k, y: (x * sin + y * cos + height / 2) * k }
    }
  }

  canvas.addEventListener('pointerdown', e => {
    if (e.button || state === 'painting' || box.classList.contains('waiting')) return
    e.preventDefault()
    cancelAnimationFrame(frame)
    canvas.setPointerCapture(e.pointerId)
    load()
    last = locate()(e)
  })
  canvas.addEventListener('pointermove', e => {
    const point = locate(), at = point(e, 1), long = canvas.clientWidth * .17
    const turn = last && normal ? Math.atan2(normal.y, normal.x) - Math.PI / 2 : 0
    brush.style.height = long + 'px'
    brush.style.transform = `translate(${at.x - 4}px,${at.y - long / 2}px) rotate(${turn}rad)`
    brush.classList.add('on')
    if (!last) return
    for (const move of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const p = point(move), steps = Math.ceil(Math.hypot(p.x - last.x, p.y - last.y) / (radius() * .4)), from = last
      for (let i = 1; i <= steps; i++) {
        const q = { x: from.x + (p.x - from.x) * i / steps, y: from.y + (p.y - from.y) * i / steps }
        stroke(last, q)
        mark(q)
        last = q
      }
    }
    wipe()
    progress(Math.min(1, Math.floor(covered() / ENOUGH * 20) / 20))
  })
  const lift = () => {
    if (!last) return
    last = null
    if (covered() >= ENOUGH) paint()
  }
  canvas.addEventListener('pointerleave', () => brush.classList.remove('on'))
  canvas.addEventListener('pointerup', lift)
  canvas.addEventListener('pointercancel', lift)
  button.addEventListener('click', () => state === 'painting' ? unpaint() : paint())

  photo.onload = () => {
    canvas.width = 0
    resize()
    box.classList.remove('waiting')
    if (index === 0 && !still && state === 'photo') { cover(); teaser(1100) }
    new ResizeObserver(resize).observe(canvas)
  }
  photo.onerror = () => box.classList.remove('waiting')
  box.classList.add('waiting')
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    near.disconnect()
    photo.src = canvas.dataset.src
  }, { rootMargin: '1200px' })
  near.observe(pair)

  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    document.querySelector('.rail [aria-current]')?.removeAttribute('aria-current')
    stop.firstElementChild.setAttribute('aria-current', 'location')
    stop.parentNode.style.setProperty('--at', index)
    document.querySelector('.now').textContent = stop.textContent.trim()
  }, { rootMargin: '-50% 0px -50% 0px' }).observe(pair)
})

function fitTitles() {
  for (const title of document.querySelectorAll('.pair:not(.tall) h2')) {
    title.classList.remove('long')
    title.style.setProperty('--fit', 10)
    const range = document.createRange()
    range.selectNodeContents(title)
    const oneLine = 9.8 * title.clientWidth / range.getBoundingClientRect().width
    const long = oneLine < 8
    title.classList.toggle('long', long)
    title.style.setProperty('--fit', (long ? Math.min(12, oneLine * 1.85) : oneLine).toFixed(2))
  }
}

document.fonts.ready.then(fitTitles)
addEventListener('resize', fitTitles)
