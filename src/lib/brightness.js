import sharp from 'sharp'

export async function brightness(file) {
  const [value] = await sharp(file).resize(1, 1, { fit: 'fill' }).greyscale().raw().toBuffer()
  return value
}

export async function fromNightToDay(items, fileOf) {
  const ranked = await Promise.all(items.map(async item => ({ item, light: await brightness(fileOf(item)) })))
  return ranked.sort((a, b) => a.light - b.light).map(({ item }) => item)
}
