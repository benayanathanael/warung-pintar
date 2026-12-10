// Tirai antara halaman depan dan aplikasi: untaian turun menutup, lalu terangkat di halaman baru.
import { gsap, ease, reduced } from './index.js'

let covered = false
const el = () => document.getElementById('curtain')

export function cover() {
  const c = el()
  if (!c) return Promise.resolve()
  covered = true
  gsap.set(c, { autoAlpha: 1 })
  if (reduced()) return gsap.fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.2 }).then()
  return gsap.fromTo(c.children, { yPercent: -105 }, { yPercent: 0, duration: 0.75, stagger: 0.05, ease: ease.inOut }).then()
}

export function uncover() {
  const c = el()
  if (!covered || !c) return
  covered = false
  if (reduced()) return gsap.to(c, { autoAlpha: 0, duration: 0.2 })
  gsap.to(c.children, {
    yPercent: -105, duration: 0.8, stagger: { each: 0.05, from: 'end' }, ease: ease.inOut, delay: 0.1,
    onComplete: () => gsap.set(c, { autoAlpha: 0 }),
  })
}
