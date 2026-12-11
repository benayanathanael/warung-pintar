<script setup>
import { tr } from '../lib/i18n.js'
import { computed, ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import { toast } from 'vue-sonner'
import { Plus, Search, ShoppingCart } from '@lucide/vue'
import BayarDialog from '../components/BayarDialog.vue'
import CartPanel from '../components/CartPanel.vue'
import ProductImage from '../components/ProductImage.vue'
import Struk from '../components/Struk.vue'
import { useCart } from '../composables/useCart.js'
import { useStockRows } from '../composables/useStockRows.js'
import { CARA_BAYAR, rupiah } from '../lib/format.js'
import { fly, reduced, swing } from '../motion/index.js'

const rows = useStockRows()
const { items, total, count, busy, add, checkout } = useCart()
const cari = ref('')
const sheet = ref(null)
const bayar = ref(null)
const struk = ref(null) // { id, items, total, payment, kembalian } selama struk beranimasi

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

// pintasan laptop: "/" mencari, Enter menambah hasil teratas, Ctrl+Enter membayar
const kotakCari = ref(null)
function tambahTeratas() {
  if (!cari.value.trim() || !shown.value.length) return
  add(shown.value[0].product)
  cari.value = ''
}
useEventListener('keydown', (e) => {
  if (e.repeat || document.querySelector('dialog[open], .driver-popover')) return
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) selesai()
  else if (e.key === '/' && !e.target.closest('input, textarea, select')) kotakCari.value?.focus()
  else return
  e.preventDefault()
})

// tombol Selesai baru menanyakan cara bayar; transaksi disimpan setelah dipilih
function selesai() {
  if (count.value && !busy.value) bayar.value.open()
}

async function simpan(payment, kembalian) {
  const isi = items.value.map((i) => ({ ...i })) // checkout mengosongkan keranjang
  try {
    const sale = await checkout(payment)
    if (!sale) return
    sheet.value?.close()
    if (!reduced()) struk.value = { id: sale.id, items: isi, total: sale.total, payment, kembalian }
    toast.success(`${tr('Tersimpan')} · ${rupiah(sale.total)} · ${tr(CARA_BAYAR[payment])}${kembalian ? ` · ${tr('kembali')} ${rupiah(kembalian)}` : ''}`)
  } catch (e) {
    console.error(e)
    toast.error(tr('Gagal menyimpan. Keranjang tetap ada, coba lagi.'))
  }
}
</script>

<template>
  <Teleport defer to="#header-tools">
    <div class="flex flex-col gap-2 px-4 pb-3 sm:flex-row sm:items-center">
      <p class="tabular text-xl font-extrabold whitespace-nowrap sm:min-w-72" aria-hidden="true">{{ tr('Total {total} · {n} barang', { total: rupiah(total), n: count }) }}</p>
      <p class="sr-only" aria-live="polite">{{ tr('Total {total} · {n} barang', { total: rupiah(total), n: count }) }}</p>
      <label class="input w-full border-0 text-base-content">
        <Search class="size-5 opacity-60" aria-hidden="true" />
        <input ref="kotakCari" v-model="cari" type="search" :placeholder="tr('Cari barang…')" :aria-label="tr('Cari barang')" aria-keyshortcuts="/" @keydown.enter.exact.prevent="tambahTeratas" />
        <kbd class="kbd hidden lg:inline-flex" aria-hidden="true">/</kbd>
      </label>
    </div>
  </Teleport>

  <div class="pb-20 lg:grid lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-6 lg:pb-0">
    <section>
      <p v-if="!rows.length" class="panel p-8 text-center">
        {{ tr('Belum ada barang.') }} <RouterLink to="/pengaturan" class="link link-primary">{{ tr('Tambah di menu Atur') }}</RouterLink>.
      </p>
      <p v-else-if="!shown.length" class="panel p-8 text-center">{{ tr('Barang "{cari}" tidak ditemukan.', { cari }) }}</p>
      <ul data-tour="produk" class="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-4 gap-y-3 overflow-x-clip lg:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] lg:gap-y-5">
        <li v-for="r in shown" :key="r.product.id" class="gantung flex flex-col">
          <span class="renteng__clip" style="--clip: 1rem" aria-hidden="true" />
          <button
            class="flex flex-1 origin-top cursor-pointer text-left transition-[rotate,scale] duration-500 ease-[cubic-bezier(0.3,1.8,0.5,1)] hover:rotate-2 active:scale-95"
            @click="tambah(r.product, $event)"
          >
            <span class="kartu gerigi relative flex w-full flex-col" :class="inCart.get(r.product.id) ? 'bg-[#f9d9cf]' : 'bg-base-100'">
            <ProductImage :product="r.product" class="aspect-4/3 w-full" />
            <span v-if="inCart.get(r.product.id)" class="badge badge-primary badge-lg absolute top-4 right-2 font-bold">
              {{ inCart.get(r.product.id) }}
            </span>
            <span v-if="r.stock <= 0" class="badge badge-error absolute top-4 left-2">{{ tr('Habis') }}</span>
            <span class="flex flex-1 flex-col gap-1 p-3 pb-5">
              <span class="line-clamp-2 leading-tight font-bold">{{ r.product.name }}</span>
              <span class="text-sm text-base-content/80">{{ tr('Stok') }} {{ r.stock }} {{ r.product.unit }}</span>
              <span class="mt-auto flex items-center justify-between gap-2">
                <span class="font-extrabold text-primary">{{ rupiah(r.product.price) }}</span>
                <span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-white" aria-hidden="true">
                  <Plus class="size-5" />
                </span>
              </span>
            </span>
            </span>
          </button>
        </li>
      </ul>
    </section>

    <aside class="sticky top-[calc(var(--header)+1.5rem)] hidden lg:block">
      <!-- mulut printer, keranjangnya adalah struk yang sedang dicetak -->
      <div class="relative z-[1] h-4 rounded-full bg-[var(--c-ink)] shadow-md" aria-hidden="true" />
      <div class="mx-2 -mt-2">
        <CartPanel class="gerigi h-[calc(100dvh-var(--header)-4.5rem)] bg-base-100 px-4 pt-8 pb-7" :products="products" @checkout="selesai" />
      </div>
    </aside>

    <div class="fixed inset-x-0 bottom-16 z-20 flex gap-2 bg-base-100 p-2 shadow-[0_-2px_12px_rgb(28_59_45/0.12)] lg:hidden">
      <button data-cart-target class="btn btn-lg btn-square" :aria-label="tr('Lihat keranjang')" :disabled="!count" @click="sheet.showModal()">
        <ShoppingCart class="size-6" />
      </button>
      <button class="btn btn-secondary btn-lg flex-1 font-extrabold" :disabled="!count || busy" @click="selesai">
        {{ tr('Selesai') }} · <span class="tabular">{{ rupiah(total) }}</span>
      </button>
    </div>

    <Struk v-if="struk" :key="struk.id" :items="struk.items" :total="struk.total" :payment="struk.payment" :kembalian="struk.kembalian" @done="struk = null" />

    <BayarDialog ref="bayar" :total="total" @bayar="simpan" />

    <dialog ref="sheet" class="modal modal-bottom lg:hidden" :aria-label="tr('Keranjang')">
      <div class="modal-box">
        <CartPanel :products="products" @checkout="selesai" />
        <form method="dialog" class="mt-2"><button class="btn btn-ghost w-full">{{ tr('Tutup') }}</button></form>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.kartu::before { content: ''; position: absolute; inset: 0 0 auto; z-index: 1; height: 0.8rem; background: repeating-linear-gradient(90deg, rgb(0 0 0 / 0.16) 0 1px, transparent 1px 4px), rgb(255 255 255 / 0.7); }
</style>