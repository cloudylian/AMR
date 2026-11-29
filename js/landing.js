/* ===== AMR Shop - Landing Page (khusus index.html) =====
   Tidak menyentuh robot.js, rosbridge, atau alur pemesanan. */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lenis = null;

  /* ---------- 1. Menu mobile ---------- */
  var toggle = document.getElementById("navToggle");
  var menu = document.getElementById("navMenu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---------- 2. Popular Products dari js/products.js ---------- */
  function getProducts() {
    // Mencoba beberapa nama variabel yang umum dipakai.
    var data = null;
    try { if (typeof products !== "undefined") data = products; } catch (e) {}
    try { if (!data && typeof PRODUCTS !== "undefined") data = PRODUCTS; } catch (e) {}
    try { if (!data && typeof productList !== "undefined") data = productList; } catch (e) {}
    if (data && !Array.isArray(data)) data = Object.values(data);
    return Array.isArray(data) ? data : [];
  }

  function pick(p, keys) {
    for (var i = 0; i < keys.length; i++) {
      if (p[keys[i]] !== undefined && p[keys[i]] !== null && p[keys[i]] !== "") return p[keys[i]];
    }
    return "";
  }

  function formatPrice(v) {
    if (typeof v === "number") return "Rp " + v.toLocaleString("id-ID");
    return String(v);
  }

  function renderProducts() {
    var box = document.getElementById("popularProducts");
    if (!box) return;
    var list = getProducts();

    if (!list.length) {
      var empty = document.createElement("p");
      empty.className = "products__empty";
      empty.textContent = "Produk akan tampil di sini. Buka halaman Shop untuk melihat semua produk.";
      box.appendChild(empty);
      return;
    }

    var featured = list.filter(function (p) { return p.popular || p.featured; });
    var chosen = (featured.length ? featured : list).slice(0, 4);

    chosen.forEach(function (p) {
      var name = pick(p, ["name", "nama", "title"]);
      var price = pick(p, ["price", "harga"]);
      var img = pick(p, ["image", "img", "gambar", "foto", "photo"]);
      var cat = pick(p, ["category", "kategori"]);
      var loc = pick(p, ["location", "lokasi", "shelf", "rak"]);

      var card = document.createElement("article");
      card.className = "product";

      var imgWrap = document.createElement("div");
      imgWrap.className = "product__img";
      if (img) {
        var im = document.createElement("img");
        im.src = img;
        im.alt = name;
        im.loading = "lazy";
        im.onerror = function () { im.remove(); };  // gambar gagal: sisakan latar mint
        imgWrap.appendChild(im);
      }
      card.appendChild(imgWrap);

      var body = document.createElement("div");
      body.className = "product__body";
      function add(cls, text) {
        if (!text) return;
        var el = document.createElement("p");
        el.className = cls;
        el.textContent = text;
        body.appendChild(el);
      }
      add("product__cat", cat);
      add("product__name", name);
      add("product__price", price !== "" ? formatPrice(price) : "");
      add("product__loc", loc ? "Lokasi: " + loc : "");
      card.appendChild(body);

      box.appendChild(card);
    });
  }

  /* ---------- 3. Lenis + tombol scroll ---------- */
  function scrollToTarget(target) {
    if (lenis) {
      lenis.scrollTo(target, { offset: -68, duration: 1.2 });
    } else {
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  function setupScrollButtons() {
    document.querySelectorAll("[data-scroll]").forEach(function (link) {
      link.addEventListener("click", function (e) {
        var target = document.querySelector(link.getAttribute("href"));
        if (!target) return;  // kalau target tidak ada, biarkan perilaku bawaan
        e.preventDefault();
        scrollToTarget(target);
      });
    });
  }

  function setupLenis() {
    if (reduceMotion || typeof Lenis === "undefined" || typeof gsap === "undefined") return;
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- 4. Animasi GSAP ---------- */
  function splitWords(el) {
    var text = el.textContent.trim();
    el.setAttribute("aria-label", text);   // pembaca layar tetap membaca judul utuh
    el.textContent = "";
    text.split(/\s+/).forEach(function (w, i, arr) {
      var span = document.createElement("span");
      span.className = "word";
      span.setAttribute("aria-hidden", "true");
      span.textContent = w + (i < arr.length - 1 ? " " : "");
      el.appendChild(span);
    });
    return el.querySelectorAll(".word");
  }

  function setupAnimations() {
    if (reduceMotion || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);

    // Hero: judul -> deskripsi -> tombol, gambar bersamaan
    var tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    tl.from("#heroTitle", { y: 24, opacity: 0, duration: 0.6 })
      .from("#heroDesc", { y: 16, opacity: 0, duration: 0.5 }, "-=0.25")
      .from("#heroButtons .btn", { y: 14, opacity: 0, duration: 0.4, stagger: 0.1 }, "-=0.2")
      .from("#heroVisual", { y: 30, opacity: 0, duration: 0.8 }, 0.2);

    // Judul section: per kata, bisa berulang saat scroll naik-turun
    document.querySelectorAll(".split-title").forEach(function (title) {
      var words = splitWords(title);
      gsap.from(words, {
        opacity: 0, y: 18, duration: 0.5, stagger: 0.08, ease: "power2.out",
        scrollTrigger: { trigger: title, start: "top 85%", toggleActions: "play reverse play reverse" }
      });
    });

    // Kartu langkah
    gsap.from(".step", {
      opacity: 0, y: 24, duration: 0.6, stagger: 0.15, ease: "power2.out",
      scrollTrigger: { trigger: ".steps", start: "top 85%", once: true }
    });

    // Kartu produk (dibuat dulu oleh renderProducts)
    if (document.querySelector(".product")) {
      gsap.from(".product", {
        opacity: 0, y: 24, duration: 0.5, stagger: 0.1, ease: "power2.out",
        scrollTrigger: { trigger: "#popularProducts", start: "top 85%", once: true }
      });
    }
  }

  /* ---------- Jalankan ---------- */
  renderProducts();
  setupLenis();
  setupScrollButtons();
  setupAnimations();
})();
