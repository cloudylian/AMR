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
  const links = [["index.html", "Home"], ["shop.html", "Shop"], ["tracking.html", "Track"]];
  const nav = document.getElementById("navbar");
  if (nav) nav.innerHTML = `
    <div class="container nav-inner">
      <a class="brand" href="index.html">
        <img src="${CONFIG.images.logo}" alt="" onerror="this.onerror=null;this.src=CONFIG.placeholder"><span>${CONFIG.storeName}</span></a>
      <nav>${links.map(l => `<a href="${l[0]}" class="${page === l[0] ? "active" : ""}">${l[1]}</a>`).join("")}</nav>
      <span id="robotBadge" class="badge">Robot ...</span>
    </div>`;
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
