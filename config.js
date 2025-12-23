const CONFIG = {
    // Pterodactyl Configuration
    pterodactyl: {
        domain: "https://panel.domainanda.com", // Tanpa slash di akhir
        apiKey: "ptlc_xxxxxxxxx", // Application API Key
        nestId: 1,
        eggId: 15,
        locationId: 1,
        cpuShare: 40 // Default CPU per 1GB
    },

    // Orderkuota / Payment Gateway (Contoh Integrasi API)
    payment: {
        username: "user_anda",
        apiKey: "ok_xxxxxxxxx",
        additionalFee: 500 // Biaya admin/kode unik
    },

    // Paket Panel
    packages: [
        { id: 1, name: "Starter 1GB", ram: 1024, cpu: 100, disk: 2048, price: 5000 },
        { id: 2, name: "Pro 2GB", ram: 2048, cpu: 200, disk: 5120, price: 10000 },
        { id: 3, name: "Business 5GB", ram: 5120, cpu: 500, disk: 10240, price: 25000 },
        { id: 4, name: "Unlimited (8GB)", ram: 8192, cpu: 0, disk: 0, price: 50000 }
    ]
};