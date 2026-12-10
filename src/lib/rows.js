import { stockByProduct, dailySeries } from './stock.js'
import { forecast, adviceText, backtest } from './forecast.js'

const URUTAN = { merah: 0, kuning: 1, hijau: 2 }

/** Satu baris siap tampil per produk: stok, tebakan, kalimat saran, dan uji akurasi. */
export function buildRows(products, sales, moves, today) {
  const stocks = stockByProduct(moves, sales)
  return products
    .filter((p) => !p.deleted)
    .map((product) => {
      const series = dailySeries(sales, moves, product.id, today)
      const stock = stocks.get(product.id) ?? 0
      const f = forecast({
        series,
        stock,
        today,
        perishable: product.perishable,
        shelfLifeDays: product.shelf_life_days,
      })
      return { product, stock, f, advice: adviceText(f), bt: backtest(series) }
    })
    .sort((a, b) => URUTAN[a.f.label] - URUTAN[b.f.label] || a.product.name.localeCompare(b.product.name))
}
