<script setup>
import { locale, tr } from '../lib/i18n.js'
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import { CategoryScale, Chart, Filler, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js'
import { rupiah } from '../lib/format.js'
import { reduced } from '../motion/index.js'

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip)

const props = defineProps({ series: { type: Array, required: true } })

const data = computed(() => ({
  labels: props.series.map((d) => d.date.toLocaleDateString(locale(), { day: 'numeric', month: 'short' })),
  datasets: [
    {
      label: tr('Omzet'),
      data: props.series.map((d) => d.total),
      borderColor: '#ee3a24',
      backgroundColor: 'rgb(238 58 36 / 0.12)',
      fill: true,
      tension: 0.3,
    },
  ],
}))

const ringkas = new Intl.NumberFormat(locale(), { notation: 'compact' })
const options = {
  responsive: true,
  maintainAspectRatio: false,
  animation: reduced() ? false : { duration: 800, easing: 'easeOutQuart' },
  font: { family: 'Plus Jakarta Sans Variable' },
  plugins: { tooltip: { callbacks: { label: (c) => rupiah(c.parsed.y) } } },
  scales: { y: { beginAtZero: true, ticks: { callback: (v) => ringkas.format(v) } } },
}
</script>

<template>
  <div class="h-72 lg:h-96">
    <Line :data="data" :options="options" :aria-label="tr('Grafik omzet 14 hari terakhir')" />
  </div>
</template>