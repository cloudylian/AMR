// ===== PENGATURAN UTAMA (edit di sini) =====
const CONFIG = {
  storeName: "AMR Shop",
  useSimulation: true,              // true = data dummy. Ubah ke false setelah ROS 2 + rosbridge siap
  wsUrl: "ws://localhost:9090",     // alamat rosbridge (IP laptop Chelsea, port default 9090)
  mapFrame: "map",                  // frame koordinat peta di ROS 2
  map: { widthM: 10, heightM: 6 },  // ukuran denah NYATA dalam meter (ganti sesuai supermarket)
  robotStart: { x: 0.5, y: 0.5 },   // posisi awal robot (meter)
  robotSpeed: 0.6,                  // kecepatan robot simulasi (meter/detik)
  images: {                         // ganti file-nya dengan menimpa nama yang sama di assets/
    robot: "assets/images/robot.png",
    logo: "assets/images/logo.png",
    supermarket: "assets/images/supermarket.png"
  },
  // gambar cadangan jika file asli belum ada
  placeholder: "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#DDF2DF"/><text x="200" y="155" font-family="sans-serif" font-size="20" fill="#145B3C" text-anchor="middle">Gambar belum ada</text></svg>')
};
