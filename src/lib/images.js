// All images from the "image" cell, separated by |
export function getImages(activity) {
  return String(activity.image || '').split('|').map((s) => s.trim()).filter(Boolean)
}

// The image for the homepage card, chosen by the "cover" column:
// a number (1, 2, 3…) picks from the image list, a link is used as-is, empty = first image
export function getCover(activity) {
  const images = getImages(activity)
  const cover = String(activity.cover || '').trim()
  if (!cover) return images[0]
  if (/^\d+$/.test(cover)) return images[Number(cover) - 1] || images[0]
  return cover
}