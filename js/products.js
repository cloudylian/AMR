/* Data produk. Tambah/ubah produk di sini saja.
   shelf  : kode rak (huruf = zona A-E, angka = baris 1 atau 2)
   image  : isi dengan path gambar, contoh "assets/products/apel.jpg". Kosong = ikon kategori.
   popular: true = tampil di Produk Populer pada Home */
var CATEGORIES = [
  { id: "fruit-vegetable", label: "Buah & Sayur" },
  { id: "beverage", label: "Minuman" },
  { id: "snacks", label: "Camilan" },
  { id: "groceries", label: "Bahan Pokok" },
  { id: "household", label: "Rumah Tangga" }
];

var ZONES = { A: "fruit-vegetable", B: "beverage", C: "snacks", D: "groceries", E: "household" };

var PRODUCTS = [
  { id: "p01", name: "Apel Fuji 1 kg", price: 38000, category: "fruit-vegetable", shelf: "A1", image: "", popular: true },
  { id: "p02", name: "Tomat Segar 500 g", price: 12000, category: "fruit-vegetable", shelf: "A2", image: "" },
  { id: "p03", name: "Air Mineral 600 ml", price: 4000, category: "beverage", shelf: "B1", image: "", popular: true },
  { id: "p04", name: "Teh Botol 450 ml", price: 6500, category: "beverage", shelf: "B2", image: "" },
  { id: "p05", name: "Keripik Kentang", price: 11000, category: "snacks", shelf: "C1", image: "", popular: true },
  { id: "p06", name: "Biskuit Cokelat", price: 9500, category: "snacks", shelf: "C2", image: "" },
  { id: "p07", name: "Beras Premium 5 kg", price: 74000, category: "groceries", shelf: "D1", image: "", popular: true },
  { id: "p08", name: "Minyak Goreng 1 L", price: 19000, category: "groceries", shelf: "D2", image: "" },
  { id: "p09", name: "Sabun Cuci Piring", price: 14000, category: "household", shelf: "E1", image: "" },
  { id: "p10", name: "Tisu Wajah", price: 16000, category: "household", shelf: "E2", image: "" }
];
