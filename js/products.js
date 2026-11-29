// ===== DATA PRODUK (edit di sini) =====
// x, y = koordinat tujuan dalam meter sesuai peta ROS. Angka di bawah hanya CONTOH.
const PRODUCTS = [
  { id: "P001", name: "Fresh Milk", category: "Beverages", image: "assets/products/fresh-milk.png", location: "Aisle 01", x: 2.5, y: 1.5 },
  { id: "P002", name: "Orange Juice", category: "Beverages", image: "assets/products/orange-juice.png", location: "Aisle 01", x: 2.5, y: 2.5 },
  { id: "P003", name: "Mineral Water", category: "Beverages", image: "assets/products/mineral-water.png", location: "Aisle 02", x: 4.5, y: 1.5 },
  { id: "P004", name: "White Bread", category: "Bakery", image: "assets/products/white-bread.png", location: "Aisle 03", x: 6.5, y: 1.5 },
  { id: "P005", name: "Croissant", category: "Bakery", image: "assets/products/croissant.png", location: "Aisle 03", x: 6.5, y: 2.5 },
  { id: "P006", name: "Instant Noodles", category: "Snacks", image: "assets/products/instant-noodles.png", location: "Aisle 04", x: 8.5, y: 1.5 },
  { id: "P007", name: "Potato Chips", category: "Snacks", image: "assets/products/potato-chips.png", location: "Aisle 04", x: 8.5, y: 3.5 },
  { id: "P008", name: "Fresh Apples", category: "Fruits", image: "assets/products/apples.png", location: "Fruit Corner", x: 2.5, y: 4.5 },
  { id: "P009", name: "Bananas", category: "Fruits", image: "assets/products/bananas.png", location: "Fruit Corner", x: 4.0, y: 4.5 },
  { id: "P010", name: "Cooking Oil", category: "Groceries", image: "assets/products/cooking-oil.png", location: "Aisle 05", x: 6.0, y: 4.5 },
  { id: "P011", name: "Rice 5 kg", category: "Groceries", image: "assets/products/rice.png", location: "Aisle 05", x: 7.5, y: 4.5 },
  { id: "P012", name: "Dish Soap", category: "Household", image: "assets/products/dish-soap.png", location: "Aisle 06", x: 9.0, y: 4.5 }
];

// ----- Logika halaman Shop -----
function renderShop() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;
  const search = document.getElementById("searchInput");
  const filters = document.getElementById("categoryFilters");
  let category = "All";
  const cats = ["All", ...new Set(PRODUCTS.map(p => p.category))];

  filters.innerHTML = cats.map(c => `<button class="chip ${c === "All" ? "active" : ""}" data-cat="${c}">${c}</button>`).join("");
  filters.addEventListener("click", e => {
    if (!e.target.dataset.cat) return;
    category = e.target.dataset.cat;
    filters.querySelectorAll(".chip").forEach(b => b.classList.toggle("active", b.dataset.cat === category));
    draw();
  });
  search.addEventListener("input", draw);

  grid.addEventListener("click", e => {
    const btn = e.target.closest("[data-id]");
    if (!btn) return;
    const p = PRODUCTS.find(x => x.id === btn.dataset.id);
    Nav.selectProduct(p);
    toast(`${p.name} dipilih`, "success");
    draw();
  });

  function draw() {
    const q = search.value.trim().toLowerCase();
    const selected = Nav.getSelectedProduct();
    const list = PRODUCTS.filter(p =>
      (category === "All" || p.category === category) &&
      (p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q)));
    grid.innerHTML = list.length ? list.map(p => `
      <article class="card ${selected && selected.id === p.id ? "selected" : ""}">
        <img src="${p.image}" alt="${p.name}" onerror="this.onerror=null;this.src=CONFIG.placeholder">
        <div class="card-body">
          <span class="tag">${p.category}</span>
          <h3>${p.name}</h3>
          <p class="muted">Lokasi: ${p.location}</p>
          <button class="btn ${selected && selected.id === p.id ? "btn-outline" : ""}" data-id="${p.id}">
            ${selected && selected.id === p.id ? "Selected" : "Select Product"}</button>
        </div>
      </article>`).join("")
      : `<p class="empty">Tidak ada produk yang cocok. Coba kata kunci atau kategori lain.</p>`;
    const bar = document.getElementById("selectionBar");
    bar.hidden = !selected;
    if (selected) document.getElementById("selectionName").textContent = selected.name;
  }
  draw();
}
document.addEventListener("DOMContentLoaded", renderShop);
