// Khusus landing page: produk pilihan, animasi GSAP + ScrollTrigger, smooth scroll Lenis.
// Jika GSAP gagal dimuat atau pengguna memilih "kurangi animasi", semua konten tetap tampil biasa.

// Memecah teks judul menjadi kata-kata (<span class="w">) tanpa merusak tag di dalamnya (misal .hl)
function splitWords(el) {
  el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
  const words = [];
  (function walk(node) {
    Array.from(node.childNodes).forEach(ch => {
      if (ch.nodeType === 3) {
        const frag = document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
          const s = document.createElement("span");
          s.className = "w"; s.setAttribute("aria-hidden", "true"); s.textContent = part;
          frag.appendChild(s); words.push(s);
        });
        node.replaceChild(frag, ch);
      } else if (ch.nodeType === 1) walk(ch);
    });
  })(el);
  return words;
}

// Produk pilihan diambil dari PRODUCTS (js/products.js): 1 produk dari tiap kategori, maksimal 4
function renderFeatured() {
  const grid = document.getElementById("featuredGrid");
  if (!grid || typeof PRODUCTS === "undefined") return;
  const seen = new Set(), picks = [];
  PRODUCTS.forEach(p => { if (!seen.has(p.category) && picks.length < 4) { seen.add(p.category); picks.push(p); } });
  grid.innerHTML = picks.map(p => `
    <article class="pcard rv">
      <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src=CONFIG.placeholder">
      <div class="pcard-body">
        <span class="tag">${p.category}</span>
        <h3>${p.name}</h3>
        <p class="muted">Lokasi: ${p.location}</p>
        <a class="btn btn-outline" href="shop.html">Lihat di Shop</a>
      </div>
    </article>`).join("");
}

function initLenis() {
  if (typeof Lenis === "undefined") return null;
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  // tombol/link anchor (#cara-kerja, dll.) tetap bekerja bersama Lenis
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -70 });
  }));
  return lenis;
}

function initHero() {
  const title = document.querySelector("[data-hero-title]");
  const words = splitWords(title);
  gsap.set(title, { visibility: "visible" });
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .fromTo(words, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.07 })
    .fromTo(".hero-desc", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, "-=0.3")
    .fromTo(".hero-actions", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, "-=0.35")
    .fromTo(".hero-visual", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.9 }, 0.2);
}

function initScrollAnimations() {
  // Judul tiap section muncul per kata; ulang lagi saat discroll kembali ke atas lalu turun lagi
  document.querySelectorAll("[data-split]").forEach(h => {
    const words = splitWords(h);
    gsap.set(h, { visibility: "visible" });
    gsap.fromTo(words, { opacity: 0, y: 24 }, {
      opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out",
      scrollTrigger: { trigger: h, start: "top 85%", toggleActions: "play none none reverse" }
    });
  });
  // Kartu dan blok lain muncul bertahap
  [[".feat-grid", ".feat"], [".steps4", ".steps4 li"], ["#featuredGrid", ".pcard"], [".cta-box", ".cta-box > .rv"]].forEach(([wrap, items]) => {
    const w = document.querySelector(wrap);
    if (!w) return;
    gsap.fromTo(w.matches(items) ? w : document.querySelectorAll(items), { opacity: 0, y: 30 }, {
      opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: "power3.out",
      scrollTrigger: { trigger: w, start: "top 85%", toggleActions: "play none none none" }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderFeatured();
  const root = document.documentElement;
  const ready = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
  if (!ready || !root.classList.contains("anim")) { root.classList.remove("anim"); return; }
  gsap.registerPlugin(ScrollTrigger);
  initLenis();
  initHero();
  initScrollAnimations();
  window.addEventListener("load", () => ScrollTrigger.refresh());
});
