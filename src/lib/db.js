import { tr } from './i18n.js'
/** Database di HP (IndexedDB). Satu database per akun, plus satu untuk demo. */
import Dexie from 'dexie'
import { CARA_BAYAR } from './format.js'

export let db = null

const listeners = new Set()
export function onWrite(callback) {
  listeners.add(callback)
  return () => listeners.delete(callback)
}
const wrote = () => listeners.forEach((callback) => callback())

export function openShop(name) {
  if (db?.name === name && db.isOpen()) return db
  db?.close()
  db = new Dexie(name)
  db.version(1).stores({
    products: 'id, synced',
    sales: 'id, created_at, synced',
    stock_moves: 'id, product_id, synced',
    meta: 'key',
  })
  // data di HP adalah yang utama: minta jangan dibuang saat penyimpanan penuh
  navigator.storage?.persist?.().catch(() => {})
  db.open().catch((e) => console.error('Gagal membuka data di HP', e))
  return db
}

const stamp = () => {
  const at = new Date().toISOString()
  return { updated_at: at, deleted: false, synced: 0 }
}
const newRow = () => {
  const s = stamp()
  return { id: crypto.randomUUID(), created_at: s.updated_at, ...s }
}

function need(ok, message) {
  if (!ok) throw new Error(message)
}
// Batas atas: angka salah ketik yang ditolak server akan menyumbat pengiriman selamanya.
const MAX_QTY = 1_000_000
const isPrice = (n) => Number.isInteger(n) && n >= 0 && n <= 1_000_000_000
const isQty = (n) => Number.isInteger(n) && Math.abs(n) <= MAX_QTY

export async function addSale(items, payment) {
  need(items.length > 0, tr('Keranjang masih kosong'))
  need(Object.hasOwn(CARA_BAYAR, payment), tr('Pilih cara bayar dulu'))
  const clean = items.map(({ product_id, name, price, qty }) => ({ product_id, name, price, qty }))
  need(clean.every((i) => isQty(i.qty) && i.qty > 0 && isPrice(i.price)), tr('Jumlah barang tidak valid'))
  const sale = { ...newRow(), items: clean, total: clean.reduce((s, i) => s + i.price * i.qty, 0), payment }
  await db.sales.add(sale)
  wrote()
  return sale
}

const ARAH = { awal: 1, masuk: 1, buang: -1, koreksi: 0 }

export async function addMove(productId, qty, reason) {
  need(reason in ARAH, tr('Alasan tidak dikenal'))
  need(isQty(qty) && qty !== 0 && qty * ARAH[reason] >= 0, tr('Jumlah tidak valid'))
  await db.stock_moves.add({ ...newRow(), product_id: productId, qty, reason })
  wrote()
}

export async function saveProduct(data, initialStock = 0) {
  const name = String(data.name ?? '').trim()
  need(name, tr('Nama barang wajib diisi'))
  need(name.length <= 80, tr('Nama barang maksimal 80 huruf'))
  need(isPrice(data.price), tr('Harga harus angka bulat, minimal 0'))
  need(isQty(initialStock) && initialStock >= 0, tr('Stok awal tidak valid'))
  const perishable = !!data.perishable
  if (perishable && data.shelf_life_days != null) {
    need(isQty(data.shelf_life_days) && data.shelf_life_days >= 1, tr('Umur simpan minimal 1 hari'))
  }
  const product = {
    id: data.id ?? crypto.randomUUID(),
    name,
    price: data.price,
    unit: String(data.unit ?? '').trim() || 'pcs',
    perishable,
    shelf_life_days: perishable ? (data.shelf_life_days ?? null) : null,
    photo: data.photo ?? null,
    emoji: data.emoji ?? null,
    ...stamp(),
  }
  await db.transaction('rw', db.products, db.stock_moves, async () => {
    await db.products.put(product)
    if (!data.id && initialStock > 0) {
      await db.stock_moves.add({ ...newRow(), product_id: product.id, qty: initialStock, reason: 'awal' })
    }
  })
  wrote()
  return product.id
}

export async function deleteProduct(id) {
  await db.products.update(id, { ...stamp(), deleted: true })
  wrote()
}