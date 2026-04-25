// --- 1. DATA INITIALIZATION (SEED DATA) ---
const INITIAL_TABLES = [
    { id: 'T1', name: 'Emerald Table 01', type: 'Pool', price: 50000 },
    { id: 'T2', name: 'Emerald Table 02', type: 'Pool', price: 50000 },
    { id: 'T3', name: 'Ruby VIP 01', type: 'Snooker', price: 100000 },
];

const USERS = [
    { id: 'U1', username: 'admin', password: 'admin', role: 'admin' },
    { id: 'U2', username: 'user1', password: 'user1', role: 'user' }
];

// --- 2. STATE MANAGEMENT ---
// Mengambil data dari localStorage atau gunakan array kosong jika belum ada
let currentUser = JSON.parse(localStorage.getItem('bz_user')) || null;
let sessions = JSON.parse(localStorage.getItem('bz_sessions')) || [];

// --- 3. DOM ELEMENTS ---
const viewGuest = document.getElementById('view-guest');
const viewLogin = document.getElementById('view-login');
const viewAdmin = document.getElementById('view-admin');
const navActions = document.getElementById('nav-actions');
const tableGrid = document.getElementById('table-grid');
const sessionList = document.getElementById('admin-session-list');

// --- 4. CORE LOGIC & ROUTING ---
function init() {
    renderNav();
    updateRouting();
    renderTables();
    if (currentUser?.role === 'admin') renderAdminPanel();
}

function updateRouting() {
    // Sembunyikan semua view
    [viewGuest, viewLogin, viewAdmin].forEach(v => v.classList.add('hidden'));

    // Logika penentuan view mana yang muncul
    if (!currentUser) {
        viewGuest.classList.remove('hidden');
    } else if (currentUser.role === 'admin') {
        viewAdmin.classList.remove('hidden');
    } else {
        viewGuest.classList.remove('hidden'); // User biasa melihat daftar meja
    }
}

// --- 5. RENDER FUNCTIONS ---
function renderNav() {
    if (currentUser) {
        navActions.innerHTML = `
            <span style="color: #94a3b8; margin-right: 15px;">Hi, ${currentUser.username}</span>
            <button onclick="logout()" class="btn-danger" style="padding: 5px 15px; border-radius: 5px; cursor: pointer;">Logout</button>
        `;
    } else {
        navActions.innerHTML = `<button onclick="showLogin()" class="btn-primary" style="padding: 8px 20px; border-radius: 8px; cursor: pointer;">Login</button>`;
    }
}

function renderTables() {
    tableGrid.innerHTML = INITIAL_TABLES.map(table => {
        // DERIVED STATE: Cek apakah meja sedang aktif dipakai
        const activeSession = sessions.find(s => s.tableId === table.id && s.status === 'active');
        const isOccupied = !!activeSession;

        return `
            <div class="card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                    <h3 style="font-size: 1.25rem;">${table.name}</h3>
                    <span class="badge ${isOccupied ? 'badge-occupied' : 'badge-available'}">
                        ${isOccupied ? 'Occupied' : 'Available'}
                    </span>
                </div>
                <p style="color: #94a3b8; font-size: 0.875rem; margin-bottom: 1rem;">Type: ${table.type}</p>
                <p style="color: #10b981; font-weight: 700; margin-bottom: 1.5rem;">Rp ${table.price.toLocaleString()}/jam</p>
                
                ${renderTableButton(table, isOccupied, activeSession)}
            </div>
        `;
    }).join('');
}

function renderTableButton(table, isOccupied, activeSession) {
    if (!currentUser) return `<p style="font-size: 0.75rem; color: #64748b; text-align: center;">Login to book</p>`;
    if (currentUser.role === 'admin') return `<p style="font-size: 0.75rem; color: #64748b; text-align: center;">View only for admin</p>`;
    
    if (isOccupied) {
        return activeSession.user === currentUser.username 
            ? `<button disabled class="btn" style="background: #1e293b; color: #475569;">You are playing...</button>`
            : `<button disabled class="btn" style="background: #1e293b; color: #475569;">Unavailable</button>`;
    }

    return `<button onclick="startBooking('${table.id}')" class="btn btn-primary">Book Table</button>`;
}

// --- 6. ACTIONS ---
function showLogin() {
    viewGuest.classList.add('hidden');
    viewAdmin.classList.add('hidden');
    viewLogin.classList.remove('hidden');
}

document.getElementById('btn-login').addEventListener('click', () => {
    const userInp = document.getElementById('login-username').value;
    const passInp = document.getElementById('login-password').value;

    const user = USERS.find(u => u.username === userInp && u.password === passInp);
    if (user) {
        currentUser = user;
        localStorage.setItem('bz_user', JSON.stringify(user));
        location.reload(); // Refresh untuk update state
    } else {
        alert('Credential salah! Gunakan admin/admin atau user1/user1');
    }
});

function logout() {
    localStorage.removeItem('bz_user');
    location.reload();
}

function startBooking(tableId) {
    const newSession = {
        id: 'SESS-' + Date.now(),
        tableId: tableId,
        user: currentUser.username,
        startTime: new Date().toISOString(),
        status: 'active'
    };

    sessions.push(newSession);
    localStorage.setItem('bz_sessions', JSON.stringify(sessions));
    renderTables();
    alert('Sesi berhasil dimulai!');
}

// --- 7. ADMIN FUNCTIONS ---
function renderAdminPanel() {
    const activeSessions = sessions.filter(s => s.status === 'active');
    
    if (activeSessions.length === 0) {
        sessionList.innerHTML = `<p style="color: #64748b; font-style: italic;">Tidak ada sesi aktif saat ini.</p>`;
        return;
    }

    sessionList.innerHTML = activeSessions.map(s => `
        <div class="session-item">
            <div>
                <p style="font-weight: 600;">${s.tableId} - User: ${s.user}</p>
                <p style="font-size: 0.75rem; color: #94a3b8;">Mulai: ${new Date(s.startTime).toLocaleTimeString()}</p>
            </div>
            <button onclick="stopSession('${s.id}')" class="btn-danger" style="width: auto; padding: 5px 15px; font-size: 0.75rem; border-radius: 5px; cursor: pointer;">Stop Sesi</button>
        </div>
    `).join('');
}

function stopSession(sessionId) {
    sessions = sessions.map(s => s.id === sessionId ? { ...s, status: 'completed' } : s);
    localStorage.setItem('bz_sessions', JSON.stringify(sessions));
    renderAdminPanel();
    renderTables();
}

document.getElementById('btn-reset-data').addEventListener('click', () => {
    if (confirm('Hapus semua data sesi?')) {
        sessions = [];
        localStorage.removeItem('bz_sessions');
        renderAdminPanel();
        renderTables();
    }
});

// Jalankan aplikasi
init();