// ===== SEMUA URUSAN ROBOT ADA DI SINI =====
// Halaman lain hanya memanggil: Robot.getConnection(), Robot.getState(), Robot.sendGoal(product)
// nav status: idle | navigating | arrived | failed   (busy dideteksi saat sendGoal)

const MISSION_KEY = "amr_mission";
const FORCE_KEY = "amr_force"; // untuk uji simulasi: auto | offline | busy | fail

function loadMission() { try { return JSON.parse(sessionStorage.getItem(MISSION_KEY)); } catch { return null; } }
function getForce() { return localStorage.getItem(FORCE_KEY) || "auto"; }

// ---------- MODE SIMULASI (data dummy) ----------
const SimRobot = {
  getConnection() { return getForce() === "offline" ? "offline" : "online"; },

  getState() {
    const m = loadMission();
    if (!m) return { nav: "idle", x: CONFIG.robotStart.x, y: CONFIG.robotStart.y, progress: 0, product: null };
    const t = (Date.now() - m.t0) / 1000;
    let p = Math.min(1, t / m.dur), nav = p >= 1 ? "arrived" : "navigating";
    if (m.fail && p >= 0.5) { p = 0.5; nav = "failed"; }
    return {
      nav, progress: p, product: m.product,
      x: m.from.x + (m.to.x - m.from.x) * p,
      y: m.from.y + (m.to.y - m.from.y) * p
    };
  },

  sendGoal(product) {
    return new Promise((resolve, reject) => setTimeout(() => {
      const cur = this.getState();
      if (this.getConnection() === "offline") return reject({ reason: "offline" });
      if (getForce() === "busy" || cur.nav === "navigating") return reject({ reason: "busy" });
      const dist = Math.hypot(product.x - cur.x, product.y - cur.y);
      sessionStorage.setItem(MISSION_KEY, JSON.stringify({
        product, t0: Date.now(), from: { x: cur.x, y: cur.y }, to: { x: product.x, y: product.y },
        dur: Math.max(6, dist / CONFIG.robotSpeed), fail: getForce() === "fail"
      }));
      resolve({ ok: true });
    }, 500));
  }
};

// ---------- MODE ROS 2 (rosbridge) — BELUM DIUJI, aktifkan setelah ROS siap ----------
const RosRobot = {
  ws: null, pose: null, navCode: null,
  connect() {
    this.ws = new WebSocket(CONFIG.wsUrl);
    this.ws.onopen = () => {
      this.ws.send(JSON.stringify({ op: "subscribe", topic: "/amcl_pose" }));
      this.ws.send(JSON.stringify({ op: "subscribe", topic: "/navigate_to_pose/_action/status" }));
    };
    this.ws.onmessage = e => {
      const d = JSON.parse(e.data);
      if (d.topic === "/amcl_pose") this.pose = d.msg.pose.pose.position;
      if (d.topic === "/navigate_to_pose/_action/status") {
        const list = d.msg.status_list; if (list.length) this.navCode = list[list.length - 1].status;
      }
    };
    this.ws.onclose = () => { this.ws = null; setTimeout(() => this.connect(), 3000); };
  },
  getConnection() { return this.ws && this.ws.readyState === 1 ? "online" : "offline"; },
  getState() {
    const m = loadMission(), pos = this.pose || CONFIG.robotStart;
    // Kode status Nav2: 2 = executing, 4 = succeeded, 5 = canceled, 6 = aborted
    let nav = "idle";
    if (m) nav = this.navCode === 4 ? "arrived" : (this.navCode === 5 || this.navCode === 6) ? "failed" : "navigating";
    const prog = m ? Math.max(0, Math.min(1, 1 - Math.hypot(m.to.x - pos.x, m.to.y - pos.y) / Math.max(0.1, m.total))) : 0;
    return { nav, x: pos.x, y: pos.y, progress: nav === "arrived" ? 1 : prog, product: m ? m.product : null };
  },
  sendGoal(product) {
    return new Promise((resolve, reject) => {
      if (this.getConnection() === "offline") return reject({ reason: "offline" });
      if (this.getState().nav === "navigating") return reject({ reason: "busy" });
      const pos = this.pose || CONFIG.robotStart;
      this.navCode = null;
      sessionStorage.setItem(MISSION_KEY, JSON.stringify({ product, to: { x: product.x, y: product.y }, total: Math.hypot(product.x - pos.x, product.y - pos.y) }));
      this.ws.send(JSON.stringify({ op: "publish", topic: "/goal_pose", msg: {
        header: { frame_id: CONFIG.mapFrame },
        pose: { position: { x: product.x, y: product.y, z: 0 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } } }));
      resolve({ ok: true });
    });
  }
};

const Robot = CONFIG.useSimulation ? SimRobot : RosRobot;
if (!CONFIG.useSimulation) RosRobot.connect();
