<script setup>
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'
import { Plus, Search, ShoppingCart } from '@lucide/vue'
import CartPanel from '../components/CartPanel.vue'
import ProductImage from '../components/ProductImage.vue'
import { useCart } from '../composables/useCart.js'
import { useStockRows } from '../composables/useStockRows.js'
import { rupiah } from '../lib/format.js'
import { fly, swing } from '../motion/index.js'
import { useRolling } from '../motion/rolling.js'

const rows = useStockRows()
const { items, total, count, busy, add, checkout } = useCart()
const cari = ref('')
const sheet = ref(null)
const totalBergulir = useRolling(total)

// kartu berayun, fotonya terbang ke keranjang yang sedang tampil (panel laptop atau tombol HP)
function tambah(product, e) {
  add(product)
  const card = e.currentTarget
  swing(card)
  fly(card.querySelector('img'), [...document.querySelectorAll('[data-cart-target]')].find((el) => el.getClientRects().length))
}

// Urut nama supaya posisi kartu tidak berpindah saat stok berubah.
const shown = computed(() =>
  rows.value
    .filter((r) => r.product.name.toLowerCase().includes(cari.value.trim().toLowerCase()))
    .sort((a, b) => a.product.name.localeCompare(b.product.name)),
)
const inCart = computed(() => new Map(items.value.map((i) => [i.product_id, i.qty])))
const products = computed(() => new Map(rows.value.map((r) => [r.product.id, r.product])))

async function selesai() {
  try {
    const sale = await checkout()
    if (!sale) return
    sheet.value?.close()
    toast.success(`Tersimpan · ${rupiah(sale.total)}`)
  } catch (e) {
    console.error(e)
    toast.error('Gagal menyimpan. Keranjang tetap ada, coba lagi.')
  }
}
</script>

<template>
  <Teleport defer to="#header-tools">
    <div class="flex flex-col gap-2 px-4 pb-3 sm:flex-row sm:items-center">
      <p class="tabular text-xl font-extrabold whitespace-nowrap sm:min-w-72" aria-hidden="true">Total {{ rupiah(totalBergulir) }} · {{ count }} barang</p>
      <p class="sr-only" aria-live="polite">Total {{ rupiah(total) }}, {{ count }} barang</p>
      <label class="input w-full border-0 text-base-content">
        <Search class="size-5 opacity-60" aria-hidden="true" />
        <input v-model="cari" type="search" placeholder="Cari barang…" aria-label="Cari barang" />
      </label>
    </div>
  </Teleport>

  <div class="pb-20 lg:grid lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-6 lg:pb-0">
    <section>
      <p v-if="!rows.length" class="panel p-8 text-center">
        Belum ada barang. <RouterLink to="/pengaturan" class="link link-primary">Tambah di menu Atur</RouterLink>.
      </p>
      <p v-else-if="!shown.length" class="panel p-8 text-center">Barang "{{ cari }}" tidak ditemukan.</p>
      <ul data-tour="produk" class="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3 lg:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] lg:gap-4">
        <li v-for="r in shown" :key="r.product.id">
          <button
            class="panel relative flex h-full w-full cursor-pointer flex-col overflow-hidden text-left transition-[translate,scale,box-shadow] hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
            :class="{ 'outline-3 outline-primary': inCart.get(r.product.id) }"
            @click="tambah(r.product, $event)"
          >
            <ProductImage :product="r.product" class="aspect-4/3 w-full" />
            <span v-if="inCart.get(r.product.id)" class="badge badge-primary badge-lg absolute top-2 right-2 font-bold">
              {{ inCart.get(r.product.id) }}
            </span>
            <span v-if="r.stock <= 0" class="badge badge-error absolute top-2 left-2">Habis</span>
            <span class="flex flex-1 flex-col gap-1 p-3">
              <span class="line-clamp-2 leading-tight font-bold">{{ r.product.name }}</span>
              <span class="text-sm text-base-content/60">Stok {{ r.stock }} {{ r.product.unit }}</span>
              <span class="mt-auto flex items-center justify-between gap-2">
                <span class="font-extrabold text-primary">{{ rupiah(r.product.price) }}</span>
                <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-white" aria-hidden="true">
                  <Plus class="size-5" />
                </span>
              </span>
            </span>
          </button>
        </li>
      </ul>
    </section>

    <aside class="sticky top-[calc(var(--header)+1.5rem)] hidden lg:block">
      <CartPanel class="panel h-[calc(100dvh-var(--header)-3rem)] p-4" :products="products" @checkout="selesai" />
    </aside>

    <div class="fixed inset-x-0 bottom-16 z-20 flex gap-2 bg-base-100 p-2 shadow-[0_-2px_12px_rgb(28_25_23/0.1)] lg:hidden">
      <button data-cart-target class="btn btn-lg btn-square" aria-label="Lihat keranjang" :disabled="!count" @click="sheet.showModal()">
        <ShoppingCart class="size-6" />
      </button>
      <button class="btn btn-primary btn-lg flex-1" :disabled="!count || busy" @click="selesai">
        Selesai · <span class="tabular">{{ rupiah(totalBergulir) }}</span>
      </button>
    </div>

    <dialog ref="sheet" class="modal modal-bottom lg:hidden" aria-label="Keranjang">
      <div class="modal-box">
        <CartPanel :products="products" @checkout="selesai" />
        <form method="dialog" class="mt-2"><button class="btn btn-ghost w-full">Tutup</button></form>
      </div>
    </dialog>
  </div>
</template>
