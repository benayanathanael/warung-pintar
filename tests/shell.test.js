import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

// index.html berisi salinan teks halaman depan untuk tampilan pertama; keduanya harus sama.
test('teks kerangka index.html sama dengan Masuk.vue', () => {
  const rapat = (s) => s.replace(/\s+/g, ' ')
  const masuk = rapat(readFileSync('src/pages/Masuk.vue', 'utf8'))
  const shell = rapat(readFileSync('index.html', 'utf8')).split('id="shell"')[1].split('<script')[0]
  const teks = [...shell.matchAll(/<(?:h1|h2|h3|p)(?: [^>]*)?>([^<]+)</g)].map((m) => m[1].trim()).filter((t) => t !== 'Membuka warung…')
  expect(teks.length).toBeGreaterThan(8)
  for (const t of teks) expect(masuk).toContain(t)
})
