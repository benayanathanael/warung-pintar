// Gerak bersama. Satu jam: semua animasi, goyang renteng, dan Lenis berjalan di gsap.ticker.
// Sebagian diadaptasi dari karya Julio (juliobsz), MIT: lihat LICENSE di folder ini.
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)

export { gsap, ScrollTrigger }
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const isTouch = () => matchMedia('(hover: none), (pointer: coarse)').matches
export const ease = { out: 'expo.out', inOut: 'expo.inOut', soft: 'power3.out' }

/** Smooth scroll untuk halaman depan. Mengembalikan fungsi untuk mematikannya. */
export function smoothScroll() {
  if (reduced()) return () => {}
  const lenis = new Lenis({ lerp: 0.1, anchors: true })
  const raf = (t) => lenis.raf(t * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  lenis.on('scroll', (l) => (wind.scroll = l.velocity))
  // paling dulu: menggeser layar setelah renteng menulis transform memaksa hitung ulang gaya
  gsap.ticker.add(raf, false, true)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(raf)
    gsap.ticker.lagSmoothing(500, 33)
    lenis.destroy()
  }
}

/** data-split="lines|words|chars|hang" (hang: kata jatuh lalu berayun dari atas), data-reveal="up|fade|clip", data-intro, data-delay. */
export function initReveals(root) {
  const intro = gsap.timeline({ paused: true })
  if (reduced()) return intro
  root.querySelectorAll('[data-split]').forEach((el) => {
    const type = el.dataset.split
    const isIntro = el.hasAttribute('data-intro')
    const s = { done: false, requested: false, tween: null }
    SplitText.create(el, {
      type: type === 'lines' ? 'lines' : type === 'hang' ? 'lines,words' : `lines,${type}`,
      mask: type === 'hang' ? undefined : 'lines',
      autoSplit: true,
      linesClass: 'split-line',
      onSplit(self) {
        gsap.set(el, { visibility: 'visible' })
        if (s.done) return
        if (type === 'hang') {
          s.tween = gsap.from(self.words, {
            y: -140, rotation: (i) => (i % 2 ? 22 : -22), autoAlpha: 0, transformOrigin: '50% -40%',
            duration: 2, stagger: 0.12, ease: 'elastic.out(1, 0.4)',
            onComplete: () => (s.done = true),
            scrollTrigger: { trigger: el, start: 'top 80%', once: true },
          })
          return s.tween
        }
        const targets = type === 'lines' ? self.lines : type === 'words' ? self.words : self.chars
        s.tween = gsap.from(targets, {
          yPercent: 115,
          rotate: type === 'chars' ? 0 : 3,
          duration: type === 'chars' ? 0.9 : 1.15,
          stagger: type === 'chars' ? 0.02 : type === 'words' ? 0.04 : 0.08,
          ease: ease.out,
          delay: parseFloat(el.dataset.delay || '0'),
          paused: isIntro && !s.requested,
          onComplete: () => (s.done = true),
          scrollTrigger: isIntro ? undefined : { trigger: el, start: 'top 88%', once: true },
        })
        return s.tween
      },
    })
    if (isIntro) intro.add(() => ((s.requested = true), s.tween?.play()), 0)
  })
  root.querySelectorAll('[data-reveal]').forEach((el) => {
    const isIntro = el.hasAttribute('data-intro')
    const from = el.dataset.reveal === 'clip' ? { clipPath: 'inset(100% 0% 0% 0%)' } : el.dataset.reveal === 'fade' ? {} : { y: 40 }
    gsap.set(el, { visibility: 'visible' })
    const t = gsap.from(el, {
      ...from,
      autoAlpha: 0,
      duration: 1.2,
      ease: ease.out,
      delay: parseFloat(el.dataset.delay || '0'),
      paused: isIntro,
      scrollTrigger: isIntro ? undefined : { trigger: el, start: 'top 90%', once: true },
    })
    if (isIntro) intro.add(() => t.play(), 0)
  })
  return intro
}

/** Tombol [data-fill]: isian mengalir dari sisi pointer masuk. CSS menangani sentuh dan reduced motion. */
export function initFill(root) {
  if (reduced() || isTouch()) return () => {}
  const off = []
  root.querySelectorAll('[data-fill]').forEach((btn) => {
    const fill = btn.querySelector('.fill')
    if (!fill) return
    const at = (e) => {
      const r = btn.getBoundingClientRect()
      return e ? `${e.clientX - r.left}px ${e.clientY - r.top}px` : '50% 50%'
    }
    let closed = true
    const open = (e) => {
      const p = at(e)
      if (closed) gsap.set(fill, { clipPath: `circle(0% at ${p})` })
      closed = false
      btn.classList.add('is-filled')
      gsap.to(fill, { clipPath: `circle(150% at ${p})`, duration: 0.6, ease: ease.soft, overwrite: true })
    }
    const close = (e) => {
      btn.classList.remove('is-filled')
      gsap.to(fill, { clipPath: `circle(0% at ${at(e)})`, duration: 0.5, ease: ease.soft, overwrite: true, onComplete: () => (closed = true) })
    }
    const focus = () => btn.matches(':focus-visible') && open()
    const blur = () => close()
    btn.addEventListener('pointerenter', open)
    btn.addEventListener('pointerleave', close)
    btn.addEventListener('focus', focus)
    btn.addEventListener('blur', blur)
    off.push(() => {
      btn.removeEventListener('pointerenter', open)
      btn.removeEventListener('pointerleave', close)
      btn.removeEventListener('focus', focus)
      btn.removeEventListener('blur', blur)
    })
  })
  return () => off.forEach((f) => f())
}

// Pointer bersama untuk angin renteng: posisi dan kecepatan, dihaluskan di ticker.
// `sy` = scrollY yang disimpan: membaca scrollY di ticker memaksa hitung ulang gaya sekali per renteng.
export const wind = { x: -1e4, y: -1e4, vx: 0, scroll: 0, sy: 0 }
let windOn = 0
const onMove = (e) => {
  wind.vx = wind.vx * 0.6 + (e.clientX - wind.x) * 0.4
  wind.x = e.clientX
  wind.y = e.clientY
}
const onScroll = () => (wind.sy = scrollY)
const decay = () => {
  const k = Math.pow(0.9, gsap.ticker.deltaRatio())
  wind.vx *= k
  wind.scroll *= k
}
export function useWind() {
  if (windOn++ === 0) {
    onScroll()
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('scroll', onScroll, { passive: true })
    gsap.ticker.add(decay)
  }
  return () => {
    if (--windOn === 0) {
      removeEventListener('pointermove', onMove)
      removeEventListener('scroll', onScroll)
      gsap.ticker.remove(decay)
    }
  }
}

/** Kartu berayun dari titik gantung di atas (umpan balik ketukan kasir). */
export function swing(el) {
  if (reduced() || !el) return
  gsap.fromTo(el, { rotation: -3.5 }, { rotation: 0, duration: 0.7, ease: 'elastic.out(1, 0.35)', transformOrigin: '50% 0%', overwrite: true })
}

/** Gambar terbang melengkung dari `from` ke `to`, lalu `to` membal. */
export function fly(from, to) {
  if (reduced() || !from || !to || !to.getClientRects().length) return
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  const ghost = from.cloneNode(true)
  ghost.setAttribute('aria-hidden', 'true')
  Object.assign(ghost.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    margin: 0, zIndex: 60, pointerEvents: 'none', borderRadius: '1rem', objectFit: 'cover',
  })
  document.body.appendChild(ghost)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  gsap.timeline({ onComplete: () => ghost.remove() })
    .to(ghost, { x: dx, duration: 0.6, ease: 'power1.inOut' }, 0)
    .to(ghost, { y: dy, duration: 0.6, ease: 'back.in(2.2)' }, 0)
    .to(ghost, { scale: 0.18, rotation: 24, borderRadius: '50%', duration: 0.6, ease: 'power2.in' }, 0)
    .fromTo(to, { scale: 1 }, { scale: 1.12, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'scale' }, 0.55)
}
