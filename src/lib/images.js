function splitLinks(value) {
  return String(value || '').split('|').map((s) => s.trim()).filter(Boolean)
}

export function getImages(activity) {
  return splitLinks(activity.image)
}

export function getPhotos(activity) {
  return splitLinks(activity.photos)
}

export function getAlbum(activity) {
  const photos = getPhotos(activity)
  return photos.length ? photos : getImages(activity)
}

export function getCover(activity) {
  const images = getImages(activity)
  const cover = String(activity.cover || '').trim()
  if (!cover) return images[0]
  if (/^\d+$/.test(cover)) return images[Number(cover) - 1] || images[0]
  return cover
}

export function toImageUrl(link) {
  const s = String(link || '').trim()
  const m = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/)
  return m ? `https://lh3.googleusercontent.com/d/${m[1]}=w1600` : s
}
