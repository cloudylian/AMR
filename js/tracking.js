document.addEventListener("DOMContentLoaded", () => {
  const view = document.getElementById("trackView");
  if (!view) return;
  const robotEl = document.getElementById("robotDot"), goalEl = document.getElementById("goalPin");
  const labels = {
    idle: ["Idle", "Robot siap menerima permintaan."],
    navigating: ["Navigating", "Robot sedang menuju lokasi produk."],
    arrived: ["Arrived", "Robot telah tiba di lokasi produk."],
    failed: ["Navigation Failed", "Robot tidak dapat mencapai tujuan. Coba kirim ulang permintaan."]
  };
  const pos = (el, x, y) => {
    el.style.left = (x / CONFIG.map.widthM * 100) + "%";
    el.style.top = ((1 - y / CONFIG.map.heightM) * 100) + "%"; // y naik ke atas seperti peta ROS
  };
  document.getElementById("mapImg").src = CONFIG.images.supermarket;
  let notified = false;

  function tick() {
    const s = Robot.getState(), online = Robot.getConnection() === "online";
    const empty = !s.product;
    document.getElementById("emptyState").hidden = !empty;
    document.getElementById("trackContent").hidden = empty;
    if (empty) return;

    document.getElementById("tConn").textContent = online ? "Online" : "Offline";
    document.getElementById("tConn").className = "pill " + (online ? "ok" : "bad");
    const [name, desc] = labels[s.nav];
    const nEl = document.getElementById("tNav");
    nEl.textContent = name; nEl.className = "pill " + (s.nav === "failed" ? "bad" : s.nav === "idle" ? "" : "ok");
    document.getElementById("tDesc").textContent = desc;
    document.getElementById("tProduct").textContent = s.product.name;
    document.getElementById("tLoc").textContent = s.product.location;
    document.getElementById("tImg").src = s.product.image;
    const pct = Math.round(s.progress * 100);
    document.getElementById("tBar").style.width = pct + "%";
    document.getElementById("tPct").textContent = pct + "%";
    pos(robotEl, s.x, s.y); pos(goalEl, s.product.x, s.product.y);
    document.getElementById("arrivedBox").hidden = s.nav !== "arrived";
    document.getElementById("failedBox").hidden = s.nav !== "failed";
    if (s.nav === "arrived" && !notified) { notified = true; toast("Robot telah tiba di tujuan", "success"); }
    if (s.nav === "failed" && !notified) { notified = true; toast("Navigasi gagal", "error"); }
  }
  tick(); setInterval(tick, 500);
});
