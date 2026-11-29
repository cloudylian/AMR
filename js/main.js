// Navbar, footer, notifikasi toast, badge status robot, panel uji simulasi
function toast(text, type = "info") {
  const el = document.createElement("div");
  el.className = "toast " + type; el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add("hide"), 2600);
  setTimeout(() => el.remove(), 3000);
}

function renderLayout() {
  const page = location.pathname.split("/").pop() || "index.html";
  const links = [["index.html", "Home"], ["shop.html", "Shop"], ["tracking.html", "Tracking"]];
  const nav = document.getElementById("navbar");
  if (nav) {
    nav.innerHTML = `
    <div class="container nav-inner">
      <a class="brand" href="index.html" aria-label="${CONFIG.storeName} - beranda">
        <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#145B3C"/><path d="M7 10h3l2.2 9.5h9.6L24 13H11.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13.5" cy="23.5" r="1.7" fill="#F3B84B"/><circle cx="21" cy="23.5" r="1.7" fill="#F3B84B"/></svg>
        <span>AMR <b>Shop</b></span></a>
      <nav id="mainNav" aria-label="Menu utama">${links.map(l => `<a href="${l[0]}" class="${page === l[0] ? "active" : ""}">${l[1]}</a>`).join("")}</nav>
      <div class="nav-right">
        <span id="robotBadge" class="badge">Robot ...</span>
        <button id="navToggle" class="nav-toggle" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="mainNav"><span></span><span></span><span></span></button>
      </div>
    </div>`;
    const btn = nav.querySelector("#navToggle");
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    });
    nav.querySelectorAll("#mainNav a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
  }
  const foot = document.getElementById("footer");
  if (foot) foot.innerHTML = `<div class="container">© 2026 ${CONFIG.storeName} · Proyek PjBL kelompok P02-4${CONFIG.useSimulation ? " · Simulation mode" : ""}</div>`;
}

function updateBadge() {
  const b = document.getElementById("robotBadge");
  if (!b) return;
  const on = Robot.getConnection() === "online";
  b.textContent = on ? "Robot Online" : "Robot Offline";
  b.className = "badge " + (on ? "on" : "off");
}

// Panel kecil untuk menguji status (hanya muncul saat mode simulasi)
function renderSimPanel() {
  if (!CONFIG.useSimulation) return;
  const d = document.createElement("div");
  d.className = "sim-panel";
  d.innerHTML = `<label>Simulation test
    <select id="simForce">
      <option value="auto">Normal</option><option value="offline">Robot offline</option>
      <option value="busy">Robot busy</option><option value="fail">Navigation fails</option>
    </select></label>
    <button id="simReset" type="button">Reset robot</button>`;
  document.body.appendChild(d);
  const sel = d.querySelector("#simForce");
  sel.value = getForce();
  sel.onchange = () => { localStorage.setItem(FORCE_KEY, sel.value); updateBadge(); toast("Mode uji: " + sel.options[sel.selectedIndex].text); };
  d.querySelector("#simReset").onclick = () => { sessionStorage.removeItem(MISSION_KEY); Nav.clear(); toast("Robot di-reset"); setTimeout(() => location.reload(), 500); };
}

document.addEventListener("DOMContentLoaded", () => {
  renderLayout(); updateBadge(); renderSimPanel();
  document.querySelectorAll("img[data-src]").forEach(i => { i.src = CONFIG.images[i.dataset.src]; i.onerror = () => { i.onerror = null; i.src = CONFIG.placeholder; }; });
  setInterval(updateBadge, 1000);
});
