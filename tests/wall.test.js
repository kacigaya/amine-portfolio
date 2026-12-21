import assert from 'node:assert/strict'
import { test } from 'node:test'
import sharp from 'sharp'
import { fromNightToDay } from '../src/lib/brightness.js'
import { colours, cropSize, stopLayout, stopTilt, strokePattern, tilt } from '../src/lib/wall.js'

const channel = value => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
const luminance = hex => {
  const [r, g, b] = hex.match(/\w\w/g).map(pair => channel(parseInt(pair, 16) / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

test('every wall colour keeps light text readable', () => {
  for (const [name, { painted }] of Object.entries(colours)) {
    const contrast = (luminance('#f7f4ec') + 0.05) / (luminance(painted) + 0.05)
    assert.ok(contrast >= 4.5, `${name}: ${contrast.toFixed(2)}`)
  }
})

test('a stop is laid out from its position and the shape of its painting', () => {
  assert.equal(stopLayout(0, 1.3), 'tall')
  assert.equal(stopLayout(1, 0.8), 'tall flip')
  assert.equal(stopLayout(2, 1.26), 'left')
  assert.equal(stopLayout(3, 1.33), 'right')
  assert.equal(stopLayout(7, 1.69), 'full')
})

test('tilts stay small, vary, and never change between builds', () => {
  const tilts = Array.from({ length: 60 }, (_, index) => tilt(index, 0.4, 1.9))
  assert.ok(tilts.every(angle => Math.abs(angle) >= 0.4 && Math.abs(angle) <= 1.9))
  assert.ok(tilts.some(angle => angle > 0) && tilts.some(angle => angle < 0))
  assert.deepEqual(tilts, Array.from({ length: 60 }, (_, index) => tilt(index, 0.4, 1.9)))
  assert.equal(stopTilt(8), stopTilt(0))
})

test('the photo crop has the shape of the painting and is never enlarged', () => {
  assert.deepEqual(cropSize(2000, 1500, 0.8, 1600), { width: 1200, height: 1500 })
  assert.deepEqual(cropSize(2000, 1500, 1.6, 1600), { width: 1600, height: 1000 })
  assert.deepEqual(cropSize(500, 900, 1, 1600), { width: 500, height: 500 })
})

test('a brush stroke needs at least two points between 0 and 1', () => {
  for (const good of ['0.1,0.6 0.8,0.2', '0,1 1,0', '.5,.5 1,1 0,0']) assert.match(good, strokePattern)
  for (const bad of ['', '0.1,0.6', '2,0 1,1', '0.1 0.6', '0.1,0.6  0.8,0.2', 'a,b c,d']) assert.doesNotMatch(bad, strokePattern)
})

test('images are ordered from the darkest to the brightest', async () => {
  const shade = value => sharp({ create: { width: 4, height: 4, channels: 3, background: { r: value, g: value, b: value } } }).png().toBuffer()
  const items = await Promise.all([200, 10, 90].map(async value => ({ value, file: await shade(value) })))
  const ordered = await fromNightToDay(items, item => item.file)
  assert.deepEqual(ordered.map(item => item.value), [10, 90, 200])
})
