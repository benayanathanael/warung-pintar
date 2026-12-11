import 'fake-indexeddb/auto'
import { test, expect, beforeEach, vi } from 'vitest'
import { openShop, db, addSale, addMove, saveProduct, deleteProduct } from '../src/lib/db.js'
import { useCart } from '../src/composables/useCart.js'

let n = 0
beforeEach(() => openShop(`test-${++n}`))

const product = { id: 'p', name: 'Roti', price: 5000 }

test('checkout ganda hanya 1 transaksi', async () => {
  const cart = useCart()
  cart.clear()
  cart.add(product)
  cart.add(product)
  await Promise.all([cart.checkout('tunai'), cart.checkout('tunai')])
  expect(await db.sales.count()).toBe(1)
  expect((await db.sales.toArray())[0]).toMatchObject({ total: 10000, synced: 0 })
  expect(cart.items.value).toEqual([])
})

test('cara bayar ikut tersimpan', async () => {
  const cart = useCart()
  cart.clear()
  cart.add(product)
  await cart.checkout('qris')
  expect((await db.sales.toArray())[0].payment).toBe('qris')
})

test.each([undefined, 'utang', 'toString'])('cara bayar %s ditolak, keranjang tetap ada', async (payment) => {
  const cart = useCart()
  cart.clear()
  cart.add(product)
  await expect(cart.checkout(payment)).rejects.toThrow('cara bayar')
  expect(await db.sales.count()).toBe(0)
  expect(cart.count.value).toBe(1)
})

test('barang yang diketuk saat menyimpan tidak hilang', async () => {
  const cart = useCart()
  cart.clear()
  cart.add(product)
  const saving = cart.checkout('tunai')
  cart.add({ id: 'q', name: 'Mie', price: 3500 })
  await saving
  expect(cart.items.value.map((i) => i.name)).toEqual(['Mie'])
})

test('data antar-toko terpisah', async () => {
  openShop('warung-a')
  await saveProduct({ name: 'Roti', price: 5000 })
  openShop('warung-b')
  expect(await db.products.count()).toBe(0)
  openShop('warung-a')
  expect(await db.products.count()).toBe(1)
})

test.each([0, -1, 1.5, NaN, ''])('qty %s ditolak', async (qty) => {
  await expect(addSale([{ product_id: 'p', name: 'Roti', price: 5000, qty }], 'tunai')).rejects.toThrow()
  await expect(addMove('p', qty, 'masuk')).rejects.toThrow()
  expect(await db.sales.count()).toBe(0)
  expect(await db.stock_moves.count()).toBe(0)
})

test('arah gerakan stok mengikuti alasannya', async () => {
  await addMove('p', -2, 'buang')
  await addMove('p', -1, 'koreksi')
  await addMove('p', 3, 'koreksi')
  await expect(addMove('p', 2, 'buang')).rejects.toThrow()
  await expect(addMove('p', 0, 'koreksi')).rejects.toThrow()
  await expect(addMove('p', 1, 'curi')).rejects.toThrow()
})

test.each([
  ['', 1000],
  ['  ', 1000],
  ['Roti', -1],
  ['Roti', 1.5],
  ['Roti', ''],
])('produk tidak valid ditolak: %s %s', async (name, price) => {
  await expect(saveProduct({ name, price })).rejects.toThrow()
})

test('saveProduct dengan stok awal membuat move awal; ubah harga tidak menambah', async () => {
  const id = await saveProduct({ name: 'Roti', price: 5000 }, 12)
  await saveProduct({ id, name: 'Roti', price: 6000 })
  expect(await db.stock_moves.toArray()).toMatchObject([{ product_id: id, qty: 12, reason: 'awal', synced: 0 }])
  expect(await db.products.get(id)).toMatchObject({ price: 6000, deleted: false, synced: 0 })
  await deleteProduct(id)
  expect(await db.products.get(id)).toMatchObject({ deleted: true, synced: 0 })
})

test('angka yang ditolak server juga ditolak di HP', async () => {
  await expect(addMove('p', 3_000_000_000, 'masuk')).rejects.toThrow()
  await expect(addSale([{ product_id: 'p', name: 'Roti', price: 5000, qty: 1_000_001 }], 'tunai')).rejects.toThrow()
  await expect(saveProduct({ name: 'Roti', price: 1_000_000_001 })).rejects.toThrow()
  await expect(saveProduct({ name: 'x'.repeat(81), price: 1 })).rejects.toThrow()
  await expect(saveProduct({ name: 'Roti', price: 1 }, 1_000_001)).rejects.toThrow()
})

test('meminta penyimpanan permanen supaya data tidak dibuang HP', () => {
  const persist = vi.fn().mockResolvedValue(true)
  vi.stubGlobal('navigator', { storage: { persist } })
  openShop('warung-persist')
  vi.unstubAllGlobals()
  expect(persist).toHaveBeenCalled()
})
