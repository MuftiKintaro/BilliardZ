// --- 1. DATA INITIALIZATION ---
const INITIAL_PRODUCTS = [
    { id: 'P1', name: 'Predator Revo Limited Edition', brand: 'Predator', cat: 'Carbon', price: 15500000, weight: '19oz', tip: '12.4mm', img: 'asset/predator revo img.jpg' },
    { id: 'P2', name: 'Mezz EC9-W White', brand: 'Mezz', cat: 'Wood', price: 8250000, weight: '19.5oz', tip: '12.5mm', img: 'https://images.unsplash.com/photo-1544192240-42375673493e?q=80&w=500' },
    { id: 'P3', name: 'Fury Sporty Series S1', brand: 'Fury', cat: 'Wood', price: 2800000, weight: '19oz', tip: '13mm', img: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=500' },
    { id: 'P4', name: 'Cuetec Cynergy SVB', brand: 'Cuetec', cat: 'Carbon', price: 12000000, weight: '19oz', tip: '12.5mm', img: 'https://images.unsplash.com/photo-1544192240-42375673493e?q=80&w=500' }
];

// --- 2. STATE MANAGEMENT ---
let products = JSON.parse(localStorage.getItem('bz_products')) || INITIAL_PRODUCTS;
let cart = JSON.parse(localStorage.getItem('bz_cart')) || [];

// --- 3. CORE FUNCTIONS ---
function init() {
    renderCatalog(products);
    updateCartUI();
    setupEventListeners();
}

// Navigasi Antar Halaman (SPA Style)
function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
    document.getElementById(`view-${viewId}`).classList.remove('hidden');
    
    // Reset active link di nav
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    
    if (viewId === 'catalog') renderCatalog(products);
    if (viewId === 'cart') renderCart();
}

// --- 4. CATALOG & FILTER LOGIC ---
function renderCatalog(data) {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    grid.innerHTML = data.map(p => `
        <div class="card">
            <div class="product-img-box">
                <img src="${p.img}" alt="${p.name}" 
                     style="width: 100%; height: 100%; object-fit: cover;" 
                     onerror="this.onerror=null; this.innerHTML='Image Not Found';">
            </div>
            
            <span class="badge badge-available">${p.cat}</span>
            <h3 style="margin: 10px 0 5px 0">${p.name}</h3>
            <p style="color: var(--text-muted); font-size: 0.8rem">Spec: ${p.weight} | ${p.tip}</p>
            <p class="price-tag" style="color: var(--primary); font-weight: 800; font-size: 1.2rem; margin: 10px 0;">
                Rp ${p.price.toLocaleString()}
            </p>
            <div style="display: flex; gap: 10px;">
                <button onclick="openProductModal('${p.id}')" class="btn" style="background: var(--bg-input); color: white;">Detail</button>
                <button onclick="addToCart('${p.id}')" class="btn btn-primary">Beli</button>
            </div>
        </div>
    `).join('');
}

function searchProduct() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.brand.toLowerCase().includes(query)
    );
    renderCatalog(filtered);
}

// --- 5. CART LOGIC ---
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }

    saveCart();
    animateCartIcon();
}

function renderCart() {
    const list = document.getElementById('cart-items');
    if (cart.length === 0) {
        list.innerHTML = `<div class="text-center p-10"><p>Keranjang Anda kosong.</p></div>`;
        updateSummary(0);
        return;
    }

    list.innerHTML = cart.map(item => `
        <div class="session-item" style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-input); padding: 15px; border-radius: 10px; margin-bottom: 10px;">
            <div>
                <h4 style="margin-bottom: 5px;">${item.name}</h4>
                <p style="color: var(--primary)">Rp ${item.price.toLocaleString()} x ${item.qty}</p>
            </div>
            <div style="display: flex; gap: 10px; align-items: center;">
                <button onclick="updateQty('${item.id}', -1)" class="btn" style="width:30px; padding: 5px;">-</button>
                <span>${item.qty}</span>
                <button onclick="updateQty('${item.id}', 1)" class="btn" style="width:30px; padding: 5px;">+</button>
                <button onclick="removeFromCart('${item.id}')" style="background: none; border: none; color: var(--danger); cursor: pointer; margin-left: 10px;">Hapus</button>
            </div>
        </div>
    `).join('');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    updateSummary(subtotal);
}

function updateQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) return removeFromCart(id);
        saveCart();
        renderCart();
    }
}

function updateSummary(subtotal) {
    const tax = subtotal * 0.11; // PPN 11%
    const total = subtotal + tax;

    document.getElementById('subtotal').innerText = `Rp ${subtotal.toLocaleString()}`;
    document.getElementById('tax').innerText = `Rp ${tax.toLocaleString()}`;
    document.getElementById('grand-total').innerText = `Rp ${total.toLocaleString()}`;
}

function saveCart() {
    localStorage.setItem('bz_cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cart-count').innerText = count;
}

// --- 6. MODAL LOGIC ---
// Cari fungsi openProductModal di script.js
function openProductModal(id) {
    const p = products.find(item => item.id === id);
    const modal = document.getElementById('product-modal');
    const content = document.getElementById('modal-detail');

    content.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px;">
            <div class="product-img-box" style="height: 400px; background: #1e293b; border-radius: 12px; overflow: hidden;">
                <img src="${p.img}" alt="${p.name}" 
                     style="width: 100%; height: 100%; object-fit: cover;"
                     onerror="this.style.display='none'; this.parentElement.innerHTML='Gambar Tidak Ditemukan';">
            </div>
            
            <div>
                <h2 style="color: var(--primary); margin-bottom: 10px;">${p.name}</h2>
                <p style="margin-bottom: 20px; color: var(--text-muted)">Merk: ${p.brand} | Kategori: ${p.cat}</p>
                <div style="background: var(--bg-input); padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                    <h4 style="margin-bottom: 10px;">Spesifikasi Teknis:</h4>
                    <ul style="list-style: none; font-size: 0.9rem;">
                        <li>📏 Tip Size: ${p.tip}</li>
                        <li>⚖️ Weight: ${p.weight}</li>
                        <li>🛠️ Material: ${p.cat === 'Carbon' ? 'Aerospace Grade Carbon' : 'Premium Canadian Maple'}</li>
                    </ul>
                </div>
                <p style="font-size: 1.5rem; font-weight: 800; margin-bottom: 20px;">Rp ${p.price.toLocaleString()}</p>
                <button onclick="addToCart('${p.id}'); closeModal();" class="btn btn-primary btn-large">Tambah ke Keranjang</button>
            </div>
        </div>
    `;
    modal.classList.remove('hidden');
}

function closeModal() {
    document.getElementById('product-modal').classList.add('hidden');
}

// --- 7. ADMIN LOGIC ---
function handleAdminAdd() {
    const name = document.getElementById('admin-p-name').value;
    const price = parseInt(document.getElementById('admin-p-price').value);
    const brand = document.getElementById('admin-p-brand').value;
    const cat = document.getElementById('admin-p-cat').value;
    const weight = document.getElementById('admin-p-weight').value;
    const tip = document.getElementById('admin-p-tip').value;

    if (!name || !price) return alert("Mohon isi nama dan harga!");

    const newProduct = {
        id: 'P-' + Date.now(),
        name, brand, price, cat, weight, tip
    };

    products.push(newProduct);
    localStorage.setItem('bz_products', JSON.stringify(products));
    alert("Produk berhasil ditambahkan ke katalog!");
    showView('catalog');
}

// Helper Animation
function animateCartIcon() {
    const cartBtn = document.querySelector('.cart-trigger');
    cartBtn.style.transform = 'scale(1.2)';
    setTimeout(() => cartBtn.style.transform = 'scale(1)', 200);
}

// Initialize on Load
window.onload = init;