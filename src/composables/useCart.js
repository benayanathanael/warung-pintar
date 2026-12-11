import { computed, ref } from 'vue'
import { addSale } from '../lib/db.js'

// Satu keranjang untuk seluruh aplikasi, supaya tidak hilang saat pindah halaman.
const items = ref([])
const busy = ref(false)
const total = computed(() => items.value.reduce((s, i) => s + i.price * i.qty, 0))
const count = computed(() => items.value.reduce((s, i) => s + i.qty, 0))

function add(product, qty = 1) {
  const row = items.value.find((i) => i.product_id === product.id)
  if (row) row.qty += qty
  else items.value.push({ product_id: product.id, name: product.name, price: product.price, qty })
}

function dec(id) {
  const row = items.value.find((i) => i.product_id === id)
  if (!row) return
  row.qty -= 1
  if (row.qty <= 0) items.value = items.value.filter((i) => i !== row)
}

const clear = () => {
  items.value = []
}

async function checkout(payment) {
  if (busy.value || !items.value.length) return null
  busy.value = true
  // Dikosongkan dulu supaya ketukan berikutnya masuk transaksi baru.
  const sold = items.value
  items.value = []
  try {
    return await addSale(sold, payment)
  } catch (error) {
    for (const i of sold) add({ id: i.product_id, name: i.name, price: i.price }, i.qty)
    throw error
  } finally {
    busy.value = false
  }
}

export const useCart = () => ({ items, busy, total, count, add, dec, clear, checkout })
