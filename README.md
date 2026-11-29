# AMR Shop

Jalankan: buka folder di VS Code → klik kanan `index.html` → **Open with Live Server**.

## Yang sering diedit
- `js/config.js` : nama toko, ukuran denah (meter), alamat rosbridge, mode simulasi
- `js/products.js` : daftar produk dan koordinat x, y
- Ganti gambar dengan menimpa file bernama sama: `assets/images/robot.png`, `logo.png`, `supermarket.png`, dan foto produk di `assets/products/`
- Warna: variabel di bagian atas `css/style.css`

## Mengganti ke robot asli
1. Pastikan rosbridge jalan di laptop ROS 2 (port 9090), lalu isi `wsUrl` dengan IP laptop itu.
2. Ubah `useSimulation` menjadi `false`. Kode ROS di `js/robot.js` BELUM diuji, cocokkan topic dengan Chelsea.
