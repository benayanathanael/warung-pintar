<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Download, LogOut, Pencil, Plus, Trash2 } from '@lucide/vue'
import ProductForm from '../components/ProductForm.vue'
import ProductImage from '../components/ProductImage.vue'
import { useAuth } from '../composables/useAuth.js'
import { useLive } from '../composables/useLive.js'
import { salesCsv } from '../lib/csv.js'
import { dayKey } from '../lib/date.js'
import { db, deleteProduct } from '../lib/db.js'
import { rupiah } from '../lib/format.js'

const router = useRouter()
const { user, logout } = useAuth()
const all = useLive(() => db.products.toArray(), [])
const products = computed(() => all.value.filter((p) => !p.deleted).sort((a, b) => a.name.localeCompare(b.name)))

const form = ref(null)
const confirm = ref(null)
const target = ref(null)
const keluarDialog = ref(null)
const belumTerkirim = ref(0)

function tanyaHapus(product) {
  target.value = product
  confirm.value.showModal()
}

async function hapus() {
  await deleteProduct(target.value.id)
  confirm.value.close()
  toast.success('Barang dihapus')
}

async function ekspor(days) {
  try {
    const today = new Date()
    const csv = salesCsv(await db.sales.toArray(), today, days)
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: `penjualan-${days}-hari-${dayKey(today)}.csv` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (e) {
    console.error(e)
    toast.error('Laporan gagal dibuat')
  }
}

const panduan = async () => (await import('../lib/tour.js')).startTour(router)

async function keluar() {
  if (!user.value.demo) {
    const counts = await Promise.all(
      ['products', 'sales', 'stock_moves'].map((t) => db.table(t).where('synced').equals(0).count()),
    )
    belumTerkirim.value = counts.reduce((a, b) => a + b, 0)
    if (belumTerkirim.value) return keluarDialog.value.showModal()
  }
  keluarSekarang()
}

function keluarSekarang() {
  logout()
  router.push('/masuk')
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <h1 class="text-2xl font-extrabold">Atur</h1>

    <section class="rounded-box border border-base-300 p-4">
      <div class="mb-2 flex items-center justify-between gap-3">
        <h2 class="font-bold">Barang ({{ products.length }})</h2>
        <button class="btn btn-primary" @click="form.open()"><Plus class="size-5" aria-hidden="true" /> Tambah</button>
      </div>
      <p v-if="!products.length" class="text-base-content/70">Belum ada barang.</p>
      <ul class="divide-y divide-base-300">
        <li v-for="p in products" :key="p.id" class="flex items-center gap-3 py-2">
          <ProductImage :product="p" class="size-11 shrink-0" />
          <span class="min-w-0 flex-1">
            <span class="block truncate font-semibold">{{ p.name }}</span>
            <span class="text-sm text-base-content/70">{{ rupiah(p.price) }} / {{ p.unit }}</span>
          </span>
          <button class="btn btn-square" :aria-label="`Ubah ${p.name}`" @click="form.open(p)"><Pencil class="size-5" /></button>
          <button class="btn btn-square" :aria-label="`Hapus ${p.name}`" @click="tanyaHapus(p)"><Trash2 class="size-5" /></button>
        </li>
      </ul>
    </section>

    <section class="rounded-box border border-base-300 p-4">
      <h2 class="mb-2 font-bold">Laporan penjualan (Excel/CSV)</h2>
      <div class="flex flex-wrap gap-2">
        <button class="btn" @click="ekspor(7)"><Download class="size-5" aria-hidden="true" /> 7 hari</button>
        <button class="btn" @click="ekspor(30)"><Download class="size-5" aria-hidden="true" /> 30 hari</button>
      </div>
    </section>

    <section class="rounded-box border border-base-300 p-4">
      <h2 class="font-bold">{{ user?.shopName }}</h2>
      <p class="mb-2 text-sm text-base-content/70">{{ user?.demo ? 'Mode demo' : 'Akun warung' }}</p>
      <button class="btn mr-2" @click="panduan">Lihat panduan</button>
      <button class="btn" @click="keluar"><LogOut class="size-5" aria-hidden="true" /> Keluar</button>
    </section>

    <ProductForm ref="form" />
    <dialog ref="keluarDialog" class="modal modal-bottom sm:modal-middle" aria-labelledby="keluar-judul">
      <div class="modal-box">
        <h2 id="keluar-judul" class="text-xl font-extrabold">Keluar sekarang?</h2>
        <p class="py-2">{{ belumTerkirim }} data belum terkirim. Data tetap tersimpan di HP ini dan dikirim saat Anda masuk lagi.</p>
        <div class="flex gap-2">
          <button class="btn btn-primary flex-1" @click="keluarSekarang">Keluar</button>
          <button class="btn flex-1" @click="keluarDialog.close()">Batal</button>
        </div>
      </div>
    </dialog>
    <dialog ref="confirm" class="modal modal-bottom sm:modal-middle" aria-labelledby="hapus-judul">
      <div class="modal-box">
        <h2 id="hapus-judul" class="text-xl font-extrabold">Hapus {{ target?.name }}?</h2>
        <p class="py-2">Barang hilang dari kasir dan stok. Riwayat penjualannya tetap ada.</p>
        <div class="flex gap-2">
          <button class="btn btn-error flex-1" @click="hapus">Hapus</button>
          <button class="btn flex-1" @click="confirm.close()">Batal</button>
        </div>
      </div>
    </dialog>
  </div>
</template>
