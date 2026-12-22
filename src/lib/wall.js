export const colours = {
  bleu: { painted: '#4a6182', tint: '#4f9bff' },
  orange: { painted: '#7f5643', tint: '#ff9440' },
  ocre: { painted: '#725c46', tint: '#ffb52e' },
  petrole: { painted: '#4d6370', tint: '#3cc0f0' },
  mauve: { painted: '#765764', tint: '#f08dba' },
  rouge: { painted: '#81544c', tint: '#ff6a4d' },
  brique: { painted: '#7a5851', tint: '#e58a72' },
  violet: { painted: '#645a81', tint: '#a883ff' },
}

export const strokePattern = /^(?:[01]|0?\.\d+),(?:[01]|0?\.\d+)(?: (?:[01]|0?\.\d+),(?:[01]|0?\.\d+))+$/

const stopTilts = [-2, 1.6, -1.1, 1.3, -1.5, 1, -1.8, 0.6]

export const stopTilt = index => stopTilts[index % stopTilts.length]

export function stopLayout(index, ratio) {
  if (index === 0) return 'tall'
  if (ratio < 1) return 'tall flip'
  if (ratio > 1.6) return 'full'
  return index % 2 ? 'right' : 'left'
}

export function tilt(index, least, most) {
  const noise = Math.sin(index * 12.9898 + 4.1) * 43758.5453
  const part = noise - Math.floor(noise)
  const side = Math.floor(part * 1000) % 2 ? 1 : -1
  return Number((side * (least + part * (most - least))).toFixed(1))
}

export function cropSize(width, height, ratio, most) {
  const cropped = Math.min(most, width, Math.round(height * ratio))
  return { width: cropped, height: Math.round(cropped / ratio) }
}
