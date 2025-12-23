let selectedPkg = null;
let timerInterval = null;
let orderId = null;

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    renderPackages();
});

function renderPackages() {
    const list = document.getElementById('package-list');
    CONFIG.packages.forEach(pkg => {
        const div = document.createElement('div');
        div.className = 'pkg-card';
        div.onclick = () => selectPackage(pkg, div);
        div.innerHTML = `
            <h4>${pkg.name}</h4>
            <ul>
                <li>RAM: ${pkg.ram}MB</li>
                <li>CPU: ${pkg.cpu === 0 ? 'Unlimited' : pkg.cpu + '%'}</li>
                <li>Disk: ${pkg.disk === 0 ? 'Unlimited' : pkg.disk + 'MB'}</li>
            </ul>
            <div style="margin-top:10px; font-weight:700">Rp ${pkg.price.toLocaleString()}</div>
        `;
        list.appendChild(div);
    });
}

function selectPackage(pkg, el) {
    document.querySelectorAll('.pkg-card').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    selectedPkg = pkg;
    navTo(3); // Langsung ke pembayaran
    generatePayment();
}

function navTo(step) {
    // Basic Validation
    if (step === 2 && !document.getElementById('ptero-user').value) {
        return showNotif("Isi username panel dulu!", "error");
    }

    document.querySelectorAll('.flow-step').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.step').forEach(s => s.classList.remove('active'));
    
    document.getElementById(`step-${step}`).classList.add('active');
    for(let i=1; i<=step; i++) document.getElementById(`s${i}`).classList.add('active');
}

async function generatePayment() {
    const username = document.getElementById('ptero-user').value;
    const total = selectedPkg.price + CONFIG.payment.additionalFee;
    document.getElementById('total-price').innerText = `Rp ${total.toLocaleString()}`;
    
    // Simulasi Generate QRIS (Sesuaikan dengan API Orderkuota Anda)
    // Di sini seharusnya fetch ke API Orderkuota
    document.getElementById('qris-img').src = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=ORDERKUOTA_QRIS_SAMPLE_DATA`;
    
    startTimer(300); // 5 Menit
    
    // Mulai Polling Pembayaran
    checkPaymentPolling();
}

function startTimer(duration) {
    let timer = duration, minutes, seconds;
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        minutes = parseInt(timer / 60, 10);
        seconds = parseInt(timer % 60, 10);
        document.getElementById('timer').textContent = `${minutes < 10 ? "0" + minutes : minutes}:${seconds < 10 ? "0" + seconds : seconds}`;
        if (--timer < 0) {
            clearInterval(timerInterval);
            cancelOrder();
        }
    }, 1000);
}

// Simulasi Polling - Ganti dengan API Call asli ke Orderkuota
function checkPaymentPolling() {
    let attempt = 0;
    const poll = setInterval(async () => {
        attempt++;
        // Logika: Fetch status transaksi ke Orderkuota
        // Jika status == "Sukses":
        if (attempt === 5) { // Simulasi sukses di detik ke-15
            clearInterval(poll);
            clearInterval(timerInterval);
            processProvisioning();
        }
    }, 3000);
}

async function processProvisioning() {
    navTo(4);
    const username = document.getElementById('ptero-user').value;
    const password = Math.random().toString(36).slice(-10); // Auto strong password

    try {
        // 1. Create User
        const userRes = await fetch(`${CONFIG.pterodactyl.domain}/api/application/users`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${CONFIG.pterodactyl.apiKey}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                email: `${username}@pteroflow.com`,
                first_name: username,
                last_name: "Client",
                password: password
            })
        });
        const userData = await userRes.json();

        // 2. Create Server
        const serverRes = await fetch(`${CONFIG.pterodactyl.domain}/api/application/servers`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${CONFIG.pterodactyl.apiKey}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                name: `Server-${username}`,
                user: userData.attributes.id,
                egg: CONFIG.pterodactyl.eggId,
                docker_image: "ghcr.io/pterodactyl/yolks:java_17",
                startup: "java -Xms128M -Xmx{{SERVER_MEMORY}}M -jar {{SERVER_JARFILE}}",
                limits: {
                    memory: selectedPkg.ram,
                    swap: 0,
                    disk: selectedPkg.disk,
                    io: 500,
                    cpu: selectedPkg.cpu
                },
                feature_limits: { databases: 1, allocations: 1, backups: 1 },
                deploy: { locations: [CONFIG.pterodactyl.locationId], dedicated_ip: false, port_range: [] },
                environment: { SERVER_JARFILE: "server.jar", VANILLA_VERSION: "latest" }
            })
        });
        const serverData = await serverRes.json();

        // Tampilkan Hasil
        document.getElementById('provisioning-loader').classList.add('hidden');
        document.getElementById('success-result').classList.remove('hidden');
        document.getElementById('res-user').innerText = username;
        document.getElementById('res-pass').innerText = password;
        document.getElementById('res-id').innerText = serverData.attributes.identifier;
        document.getElementById('res-link').href = `${CONFIG.pterodactyl.domain}/server/${serverData.attributes.identifier}`;

    } catch (err) {
        showNotif("Gagal membuat server. Hubungi Admin!", "error");
    }
}

function showNotif(msg, type) {
    const n = document.getElementById('notif');
    n.innerText = msg;
    n.className = `notif show ${type}`;
    setTimeout(() => n.classList.remove('show'), 3000);
}

function cancelOrder() {
    location.reload();
}