// script.js

// === STATE MANAGEMENT ===
let currentTransaction = {
    username: "",
    package: null, // object package
    amount: 0,
    txId: null, // ID dari OrderKuota
    status: false,
    pollInterval: null,
    expiryTimeout: null
};

// === DOM ELEMENTS ===
const steps = {
    1: document.getElementById('step-1'),
    2: document.getElementById('step-2'),
    3: document.getElementById('step-3'),
    4: document.getElementById('step-4')
};
const dots = {
    1: document.getElementById('dot-1'),
    2: document.getElementById('dot-2'),
    3: document.getElementById('dot-3'),
    4: document.getElementById('dot-4')
};
const loader = document.getElementById('global-loader');
const loaderText = document.getElementById('loader-text');

// === HELPER FUNCTIONS ===
function formatRupiah(angka) {
    return 'Rp ' + angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

function showLoader(text) {
    loaderText.innerText = text;
    loader.classList.remove('hidden');
}

function hideLoader() {
    loader.classList.add('hidden');
}

function switchStep(stepNumber) {
    // Hide all
    Object.values(steps).forEach(el => el.classList.add('hidden'));
    // Show target
    steps[stepNumber].classList.remove('hidden');
    
    // Update header dots
    for(let i=1; i<=4; i++) {
        if(i <= stepNumber) dots[i].classList.add('active');
        else dots[i].classList.remove('active');
    }
}

// === STEP 1: USERNAME LOGIC ===
function goToPackages() {
    const input = document.getElementById('input-username');
    const val = input.value.trim().toLowerCase();

    // Validasi Bot: Username wajib, tanpa spasi
    if (!val) return showToast("Username wajib diisi!");
    if (val.includes(" ")) return showToast("Username tidak boleh ada spasi!");
    if (val.length < 3) return showToast("Username minimal 3 karakter.");

    currentTransaction.username = val;
    renderPackages();
    switchStep(2);
}

function backToStep(step) {
    switchStep(step);
}

// === STEP 2: RENDER PACKAGES ===
function renderPackages() {
    const list = document.getElementById('package-list');
    list.innerHTML = '';

    CONFIG.packages.forEach(pkg => {
        // Logic: Mapping tampilan
        let ramDisplay = pkg.ram === 0 ? "UNLIMITED" : (pkg.ram >= 1000 ? (pkg.ram/1000)+"GB" : pkg.ram+"MB");
        let cpuDisplay = pkg.cpu === 0 ? "UNLIMITED" : pkg.cpu + "%";
        
        const card = document.createElement('div');
        card.className = 'pkg-card';
        card.onclick = () => selectPackage(pkg);
        card.innerHTML = `
            <div class="pkg-name">${pkg.name}</div>
            <div class="pkg-specs">
                <i class="fas fa-memory"></i> RAM: ${ramDisplay}<br>
                <i class="fas fa-microchip"></i> CPU: ${cpuDisplay}
            </div>
            <div class="pkg-price">${formatRupiah(pkg.price)}</div>
        `;
        list.appendChild(card);
    });
}

function selectPackage(pkg) {
    currentTransaction.package = pkg;
    processPayment();
}

// === STEP 3: GENERATE PAYMENT ===
async function processPayment() {
    switchStep(3);
    showLoader("Membuat QRIS Pembayaran...");

    // Logic: amount = harga + random(110–250)
    const randomCode = Math.floor(Math.random() * (250 - 110 + 1)) + 110;
    const totalAmount = currentTransaction.package.price + randomCode;
    currentTransaction.amount = totalAmount;

    try {
        // Fetch ke API OrderKuota (Sesuai kode bot)
        // Note: URL ini harus support CORS, jika tidak akan error di browser.
        const apiUrl = `https://api-simplebot.vercel.app/orderkuota/createpayment?apikey=${CONFIG.apikeyRestApi}&amount=${totalAmount}&username=${CONFIG.usernameOrderkuota}&token=${CONFIG.tokenOrderkuota}`;
        
        const response = await fetch(apiUrl);
        const data = await response.json();

        if (!data.result) throw new Error("Gagal generate QRIS");

        // Set Data Transaksi
        currentTransaction.txId = data.result.idtransaksi;
        
        // Tampilkan UI
        document.getElementById('qris-image').src = data.result.imageqris.url;
        document.getElementById('qris-image').classList.remove('hidden');
        document.getElementById('loading-qr').classList.add('hidden');
        document.getElementById('total-amount').innerText = formatRupiah(totalAmount);
        
        hideLoader();
        startCountdown(300); // 5 Menit
        startPolling(); // Mulai cek mutasi

    } catch (error) {
        hideLoader();
        console.error(error);
        showToast("Error API Payment. Cek Console.", "error");
        backToStep(2);
    }
}

// === UTILS: TIMER & POLLING ===
function startCountdown(duration) {
    let timer = duration, minutes, seconds;
    const display = document.getElementById('timer');
    
    currentTransaction.expiryTimeout = setInterval(function () {
        minutes = parseInt(timer / 60, 10);
        seconds = parseInt(timer % 60, 10);

        minutes = minutes < 10 ? "0" + minutes : minutes;
        seconds = seconds < 10 ? "0" + seconds : seconds;

        display.textContent = minutes + ":" + seconds;

        if (--timer < 0) {
            cancelTransaction("Waktu Habis");
        }
    }, 1000);
}

function startPolling() {
    // Polling tiap 5 detik (Sesuai logic bot)
    currentTransaction.pollInterval = setInterval(async () => {
        try {
            const checkUrl = `https://api-simplebot.vercel.app/orderkuota/mutasiqr?apikey=${CONFIG.apikeyRestApi}&username=${CONFIG.usernameOrderkuota}&token=${CONFIG.tokenOrderkuota}`;
            const response = await fetch(checkUrl);
            const data = await response.json();

            if (data.result) {
                // Logic: Cocokkan nominal
                const isPaid = data.result.find(tx => {
                    // Convert "Rp 1.234" string to number if needed, logic bot compares string
                    // Disini kita asumsikan data.result kredit formatnya string Rupiah
                    // Kita perlu membersihkan format string API agar bisa di compare
                    let nominalKredit = parseInt(tx.kredit.replace(/[^0-9]/g, ''));
                    return nominalKredit === currentTransaction.amount;
                });

                if (isPaid) {
                    clearInterval(currentTransaction.pollInterval);
                    clearInterval(currentTransaction.expiryTimeout);
                    createPanelServer(); // LANJUT KE PEMBUATAN SERVER
                }
            }
        } catch (e) {
            console.log("Polling checking...", e);
        }
    }, 5000);
}

function cancelTransaction(msg = "Dibatalkan User") {
    clearInterval(currentTransaction.pollInterval);
    clearInterval(currentTransaction.expiryTimeout);
    alert(msg);
    location.reload();
}

// === STEP 4: CREATE PANEL & SERVER (PTERODACTYL) ===
async function createPanelServer() {
    showLoader("Pembayaran Diterima! Membuat Server...");

    const { username, package } = currentTransaction;
    const email = `${username}@gmail.com`; // Logic Bot
    const firstName = username.charAt(0).toUpperCase() + username.slice(1);
    const password = username + "001"; // Logic Bot Password

    try {
        // 1. CREATE USER
        const userRes = await fetch(`${CONFIG.domainPanel}/api/application/users`, {
            method: "POST",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Authorization": "Bearer " + CONFIG.apikeyPanel
            },
            body: JSON.stringify({
                email: email,
                username: username,
                first_name: firstName,
                last_name: "Server",
                language: "en",
                password: password
            })
        });

        const userData = await userRes.json();
        if (userData.errors) throw new Error(JSON.stringify(userData.errors));
        const userId = userData.attributes.id;

        // 2. GET STARTUP COMMAND (Ambil dari Egg)
        // Untuk simplifikasi, kita hardcode startup default nodejs bot atau fetch jika perlu.
        // Di bot asli dia fetch startup command dulu.
        const eggRes = await fetch(`${CONFIG.domainPanel}/api/application/nests/${CONFIG.nestId}/eggs/${CONFIG.eggId}`, {
            method: "GET",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Authorization": "Bearer " + CONFIG.apikeyPanel
            }
        });
        const eggData = await eggRes.json();
        const startupCmd = eggData.attributes.startup;

        // 3. CREATE SERVER
        const serverRes = await fetch(`${CONFIG.domainPanel}/api/application/servers`, {
            method: "POST",
            headers: {
                "Accept": "application/json",
                "Content-Type": "application/json",
                "Authorization": "Bearer " + CONFIG.apikeyPanel
            },
            body: JSON.stringify({
                name: `${firstName} Server`,
                user: userId,
                egg: parseInt(CONFIG.eggId),
                docker_image: "ghcr.io/parkervcp/yolks:nodejs_20", // Sesuaikan dengan bot
                startup: startupCmd,
                environment: {
                    INST: "npm",
                    USER_UPLOAD: "0",
                    AUTO_UPDATE: "0",
                    CMD_RUN: "npm start"
                },
                limits: {
                    memory: package.ram,
                    swap: 0,
                    disk: package.disk,
                    io: 500,
                    cpu: package.cpu
                },
                feature_limits: {
                    databases: 5,
                    backups: 5,
                    allocations: 5
                },
                deploy: {
                    locations: [parseInt(CONFIG.locationId)],
                    dedicated_ip: false,
                    port_range: []
                }
            })
        });

        const serverData = await serverRes.json();
        if (serverData.errors) throw new Error(JSON.stringify(serverData.errors));

        // SUKSES
        showSuccessPage(userData.attributes, serverData.attributes, password);

    } catch (error) {
        hideLoader();
        console.error(error);
        alert("Gagal Membuat Server: " + error.message + "\nSilakan hubungi Admin dengan screenshot bukti bayar.");
    }
}

function showSuccessPage(user, server, pass) {
    hideLoader();
    switchStep(4);

    document.getElementById('res-domain').innerText = CONFIG.domainPanel;
    document.getElementById('res-username').innerText = user.username;
    document.getElementById('res-password').innerText = pass;
    document.getElementById('res-srvid').innerText = server.id;
    
    // Logic display specs
    let specs = `RAM: ${currentTransaction.package.ram}MB | CPU: ${currentTransaction.package.cpu}%`;
    if(currentTransaction.package.ram === 0) specs = "RAM: UNLIMITED | CPU: UNLIMITED";
    
    document.getElementById('res-specs').innerText = specs;
    document.getElementById('btn-login-panel').href = CONFIG.domainPanel;
}