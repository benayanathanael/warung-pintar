<script setup>
import { computed, ref } from 'vue'
import { toast } from 'vue-sonner'
import { Search, ShoppingCart } from '@lucide/vue'
import CartPanel from '../components/CartPanel.vue'
import ProductImage from '../components/ProductImage.vue'
import { useCart } from '../composables/useCart.js'
import { useStockRows } from '../composables/useStockRows.js'
import { rupiah } from '../lib/format.js'

const rows = useStockRows()
const { items, total, count, busy, add, checkout } = useCart()
const cari = ref('')
const sheet = ref(null)

// Urut nama supaya posisi kartu tidak berpindah saat stok berubah.
const shown = computed(() =>
  rows.value
    .filter((r) => r.product.name.toLowerCase().includes(cari.value.trim().toLowerCase()))
    .sort((a, b) => a.product.name.localeCompare(b.product.name)),
)
const inCart = computed(() => new Map(items.value.map((i) => [i.product_id, i.qty])))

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
  <div class="pb-24 lg:grid lg:grid-cols-[1fr_20rem] lg:gap-6 lg:pb-0">
    <section>
      <div class="sticky top-0 z-20 flex flex-col gap-2 bg-base-100 pb-3">
        <p class="text-xl font-extrabold" aria-live="polite">Total {{ rupiah(total) }} · {{ count }} barang</p>
        <label class="input w-full">
          <Search class="size-5 text-base-content/60" aria-hidden="true" />
          <input v-model="cari" type="search" placeholder="Cari barang…" aria-label="Cari barang" />
        </label>
      </div>

      <p v-if="!rows.length" class="py-10 text-center text-base-content/70">
        Belum ada barang. <RouterLink to="/pengaturan" class="link link-primary">Tambah di menu Atur</RouterLink>.
      </p>
      <ul data-tour="produk" class="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5">
        <li v-for="r in shown" :key="r.product.id">
          <button
            class="relative flex h-full w-full flex-col items-center gap-1 rounded-box border border-base-300 p-2 text-center active:scale-95"
            :class="{ 'border-2 border-primary': inCart.get(r.product.id) }"
            @click="add(r.product)"
          >
            <span v-if="inCart.get(r.product.id)" class="badge badge-primary absolute top-1 right-1">
              {{ inCart.get(r.product.id) }}
            </span>
            <span v-if="r.stock <= 0" class="badge badge-error badge-sm absolute top-1 left-1">Habis</span>
            <ProductImage :product="r.product" class="size-16" />
            <span class="line-clamp-2 text-sm leading-tight font-semibold">{{ r.product.name }}</span>
            <span class="text-sm font-bold text-primary">{{ rupiah(r.product.price) }}</span>
          </button>
        </li>
      </ul>
    </section>

    <aside class="hidden lg:block">
      <CartPanel class="sticky top-4 rounded-box border border-base-300 p-4" @checkout="selesai" />
    </aside>

    <div class="fixed inset-x-0 bottom-[calc(4rem+1px)] z-20 flex gap-2 border-t border-base-300 bg-base-100 p-2 lg:hidden">
      <button class="btn btn-lg btn-square" aria-label="Lihat keranjang" :disabled="!count" @click="sheet.showModal()">
        <ShoppingCart class="size-6" />
      </button>
      <button class="btn btn-primary btn-lg flex-1" :disabled="!count || busy" @click="selesai">
        Selesai · {{ rupiah(total) }}
      </button>
    </div>

    <dialog ref="sheet" class="modal modal-bottom lg:hidden" aria-label="Keranjang">
      <div class="modal-box">
        <CartPanel @checkout="selesai" />
        <form method="dialog" class="mt-2"><button class="btn btn-ghost w-full">Tutup</button></form>
      </div>
    </dialog>
  </div>
</template>
