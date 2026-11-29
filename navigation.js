// Menyimpan produk terpilih agar tidak hilang saat pindah halaman (sessionStorage)
const Nav = {
  KEY: "amr_selected_product",
  selectProduct(p) { sessionStorage.setItem(this.KEY, JSON.stringify(p)); },
  getSelectedProduct() { try { return JSON.parse(sessionStorage.getItem(this.KEY)); } catch { return null; } },
  clear() { sessionStorage.removeItem(this.KEY); }
};

// ----- Logika halaman Confirmation -----
document.addEventListener("DOMContentLoaded", () => {
  const box = document.getElementById("confirmBox");
  if (!box) return;
  const p = Nav.getSelectedProduct();
  if (!p) {
    box.innerHTML = `<h1>Confirm your request</h1><p class="empty">Belum ada produk dipilih.</p><a class="btn" href="shop.html">Back to Shop</a>`;
    return;
  }
  document.getElementById("cImg").src = p.image;
  document.getElementById("cName").textContent = p.name;
  document.getElementById("cCat").textContent = p.category;
  document.getElementById("cLoc").textContent = `${p.location} (x: ${p.x} m, y: ${p.y} m)`;

  const btn = document.getElementById("confirmBtn");
  const msg = document.getElementById("confirmMsg");
  const texts = {
    offline: "Robot sedang offline dan belum dapat menerima permintaan.",
    busy: "Robot sedang digunakan pelanggan lain. Coba lagi sebentar lagi."
  };
  btn.addEventListener("click", async () => {
    btn.disabled = true; btn.textContent = "Mengirim...";
    msg.hidden = true;
    try {
      await Robot.sendGoal(p);
      toast("Permintaan terkirim", "success");
      setTimeout(() => location.href = "tracking.html", 600);
    } catch (err) {
      msg.textContent = texts[err.reason] || "Permintaan gagal dikirim. Coba lagi.";
      msg.hidden = false;
      btn.disabled = false; btn.textContent = "Confirm Request";
    }
  });
});
