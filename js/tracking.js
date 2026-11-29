/* Halaman Tracking. SEMUA pergerakan di sini SIMULASI (belum terhubung ke robot asli). */
(function () {
  "use strict";
  var req = AMR.store.get("request");
  var p = req && AMR.findProduct(req.productId);
  var empty = document.getElementById("trackingEmpty"), boxEl = document.getElementById("trackingBox");
  if (!p) { empty.hidden = false; return; }
  boxEl.hidden = false;
  if (!AMR_CONFIG.simulationMode) document.getElementById("simNotice").hidden = true;

  function $(id) { return document.getElementById(id); }
  $("trkProduct").textContent = p.name;
  $("trkDest").textContent = "Rak " + p.shelf;

  /* ----- Peta toko (satuan peta, bukan meter) ----- */
  var ZONE_LETTERS = ["A", "B", "C", "D", "E"];
  var DOCK = { x: 24, y: 218 }, AISLE_Y = 115;
  function shelfRect(code) {
    var i = ZONE_LETTERS.indexOf(code.charAt(0));
    return { x: 60 + i * 66, y: code.charAt(1) === "1" ? 36 : 134, w: 54, h: 60 };
  }
  var NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }
  var svg = svgEl("svg", { viewBox: "0 0 420 250", role: "img", "aria-label": "Peta supermarket sederhana dengan posisi robot" });
  svg.appendChild(svgEl("rect", { x: 2, y: 2, width: 416, height: 246, rx: 14, fill: "#F7F9F5", stroke: "#145B3C", "stroke-width": 2 }));
  ["A1", "A2", "B1", "B2", "C1", "C2", "D1", "D2", "E1", "E2"].forEach(function (c) {
    var r = shelfRect(c), isDest = c === p.shelf;
    svg.appendChild(svgEl("rect", { x: r.x, y: r.y, width: r.w, height: r.h, rx: 8, fill: isDest ? "#F3B84B" : "#DDF2DF", stroke: "#35A66A", "stroke-width": isDest ? 3 : 1.5 }));
    svg.appendChild(svgEl("text", { x: r.x + r.w / 2, y: r.y + r.h / 2 + 5, "text-anchor": "middle", "font-size": 14, "font-weight": 600, fill: "#26352D" }, c));
  });
  svg.appendChild(svgEl("rect", { x: 10, y: 206, width: 28, height: 24, rx: 6, fill: "#145B3C" }));
  svg.appendChild(svgEl("text", { x: 44, y: 223, "font-size": 11, fill: "#26352D" }, "Titik awal robot"));

  var dest = shelfRect(p.shelf);
  var stop = { x: dest.x + dest.w / 2, y: AISLE_Y };
  var route = [DOCK, { x: DOCK.x, y: AISLE_Y }, stop];
  svg.appendChild(svgEl("polyline", { points: route.map(function (q) { return q.x + "," + q.y; }).join(" "), fill: "none", stroke: "#35A66A", "stroke-width": 3, "stroke-dasharray": "6 6", "stroke-linecap": "round" }));

  var robot = svgEl("g", {});
  robot.appendChild(svgEl("rect", { x: -11, y: -9, width: 22, height: 18, rx: 6, fill: "#145B3C", stroke: "#fff", "stroke-width": 2 }));
  robot.appendChild(svgEl("circle", { cx: 5, cy: 0, r: 3, fill: "#F3B84B" }));
  svg.appendChild(robot);
  $("mapBox").appendChild(svg);

  /* ----- Simulasi ----- */
  var segLen = [], total = 0;
  for (var i = 1; i < route.length; i++) { var l = Math.abs(route[i].x - route[i - 1].x) + Math.abs(route[i].y - route[i - 1].y); segLen.push(l); total += l; }
  function pointAt(d) {
    for (var s = 0; s < segLen.length; s++) {
      if (d <= segLen[s] || s === segLen.length - 1) {
        var t = Math.min(d / segLen[s], 1), a = route[s], b = route[s + 1];
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
      }
      d -= segLen[s];
    }
  }

  var STATUS = {
    preparing: "Menyiapkan Permintaan", waiting: "Menunggu Robot", navigating: "Menuju Tujuan",
    obstacle: "Ada Hambatan", reached: "Tujuan Tercapai"
  };
  var MSG = {
    preparing: "Permintaanmu sedang disiapkan.", waiting: "Robot bersiap berangkat dari titik awal.",
    navigating: "Robot sedang menuju lokasi produk. Ikuti robot dari belakang.",
    obstacle: "Robot berhenti sebentar karena ada hambatan di jalur, lalu akan lanjut.",
    reached: "Robot sudah sampai. Silakan ambil produkmu di rak tujuan."
  };

  var state, dist, timer, hold, obstacleLeft;
  function start() {
    state = "preparing"; dist = 0; hold = 2; obstacleLeft = 0;
    clearInterval(timer);
    timer = setInterval(tick, 50);
    render();
  }
  function tick() {
    var dt = 0.05;
    if (state === "preparing") { hold -= dt; if (hold <= 0) { state = "waiting"; hold = 2; } }
    else if (state === "waiting") { hold -= dt; if (hold <= 0) state = "navigating"; }
    else if (state === "navigating") { dist += AMR_CONFIG.robotSpeed * dt; if (dist >= total) { dist = total; state = "reached"; clearInterval(timer); } }
    else if (state === "obstacle") { obstacleLeft -= dt; if (obstacleLeft <= 0) state = "navigating"; }
    render();
  }
  function render() {
    var pt = pointAt(dist);
    robot.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")");
    var pct = Math.round(dist / total * 100);
    $("trkStatus").textContent = STATUS[state];
    $("trkMessage").textContent = MSG[state];
    $("trkPercent").textContent = pct + "%";
    $("trkBar").style.width = pct + "%";
    $("trkProgress").setAttribute("aria-valuenow", pct);
    $("trkPos").textContent = state === "reached" ? "Di depan Rak " + p.shelf : (dist === 0 ? "Di titik awal" : "Dalam perjalanan");
    $("obstacleBtn").disabled = state !== "navigating";
  }

  $("obstacleBtn").addEventListener("click", function () { if (state === "navigating") { state = "obstacle"; obstacleLeft = 3; render(); } });
  $("restartBtn").addEventListener("click", start);
  $("newBtn").addEventListener("click", function () { AMR.store.remove("request"); AMR.store.remove("selected"); window.location.href = "shop.html"; });
  start();
})();
