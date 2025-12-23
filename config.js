// config.js

const CONFIG = {
    // === API ORDERKUOTA & PAYMENT ===
    usernameOrderkuota: "USERNAME_ORDERKUOTA_ANDA",
    tokenOrderkuota: "TOKEN_ORDERKUOTA_ANDA", // Password/Token OK
    apikeyRestApi: "APIKEY_SIMPLEBOT_ANDA", // API Key dari api-simplebot.vercel.app

    // === API PTERODACTYL ===
    domainPanel: "https://panel.domainanda.com", // Jangan lupa https://
    apikeyPanel: "ptla_APIKEY_PANEL_ANDA", // Gunakan Application API (ptla_), bukan Client (ptlc_)
    
    // === SETTING SERVER ===
    nestId: 5, // Sesuaikan dengan Nest ID Anda (biasanya 5 untuk Minecraft/JS)
    eggId: 15, // Sesuaikan dengan Egg ID (misal Nodejs)
    locationId: 1, // Location ID di panel
    
    // === LOGIC PAKET (Mapping dari Bot) ===
    // Format: id: { ram (MB), cpu (%), disk (MB), harga (IDR) }
    packages: [
        { id: "1gb", name: "RAM 1GB", ram: 1000, cpu: 40, disk: 1000, price: 1000 },
        { id: "2gb", name: "RAM 2GB", ram: 2000, cpu: 60, disk: 1000, price: 2000 },
        { id: "3gb", name: "RAM 3GB", ram: 3000, cpu: 80, disk: 2000, price: 3000 },
        { id: "4gb", name: "RAM 4GB", ram: 4000, cpu: 100, disk: 2000, price: 4000 },
        { id: "5gb", name: "RAM 5GB", ram: 5000, cpu: 120, disk: 3000, price: 5000 },
        { id: "6gb", name: "RAM 6GB", ram: 6000, cpu: 140, disk: 3000, price: 6000 },
        { id: "7gb", name: "RAM 7GB", ram: 7000, cpu: 160, disk: 4000, price: 7000 },
        { id: "8gb", name: "RAM 8GB", ram: 8000, cpu: 180, disk: 4000, price: 8000 },
        { id: "9gb", name: "RAM 9GB", ram: 9000, cpu: 200, disk: 5000, price: 9000 },
        { id: "10gb", name: "RAM 10GB", ram: 10000, cpu: 220, disk: 5000, price: 10000 },
        { id: "unlimited", name: "RAM UNLIMITED", ram: 0, cpu: 0, disk: 0, price: 11000 }
    ]
};