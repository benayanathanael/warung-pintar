import { tr } from './i18n.js'
const MAX_SIDE = 256
const MAX_BYTES = 40 * 1024

/** Kecilkan foto produk supaya hemat tempat di HP dan hemat kuota saat dikirim. */
export async function compressPhoto(file) {
  if (!file.type.startsWith('image/')) throw new Error(tr('File harus berupa foto'))
  const image = await createImageBitmap(file).catch(() => {
    throw new Error(tr('Foto tidak bisa dibaca'))
  })
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // JPEG tidak punya transparan
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  const url = canvas.toDataURL('image/jpeg', 0.7)
  // base64 kira-kira 4/3 dari ukuran asli
  if (url.length * 0.75 > MAX_BYTES) throw new Error(tr('Foto terlalu besar, coba foto lain'))
  return url
}