import db from "./config/database.js";
import Job from "./models/Job.js";

// --- BANK DATA (DATASET INDONESIA) ---
const companies = [
    "Tokopedia", "Gojek", "Traveloka", "Shopee Indonesia", "Bukalapak", 
    "Bank BCA", "Bank Mandiri", "Telkom Indonesia", "Telkomsel", 
    "Ruangguru", "Bibit.id", "Ajaib", "Halodoc", "Alodokter",
    "Blibli", "Tiket.com", "Grab Indonesia", "Sea Labs", "BSI (Bank Syariah)",
    "Pertamina", "PLN", "Kompas Gramedia", "Trans TV", "Net TV"
];

const roles = [
    "Frontend Developer Intern", "Backend Engineer Intern", "Fullstack Developer",
    "UI/UX Designer", "Product Manager Intern", "Data Analyst Magang",
    "Data Scientist Intern", "Mobile App Developer (Flutter)", "Android Developer",
    "iOS Developer", "QA / Software Tester", "DevOps Engineer Intern",
    "IT Support & Network", "Cyber Security Intern", "Content Creator Magang",
    "Digital Marketing Intern", "SEO Specialist", "Social Media Intern"
];

const locations = [
    "Jakarta Selatan (WFO)", "Jakarta Pusat (Hybrid)", "BSD Tangerang", 
    "Bandung (WFO)", "Yogyakarta", "Surabaya", "Malang", 
    "Semarang", "Remote (WFA)", "Jakarta Barat", "Bali (Denpasar)", "Medan"
];

const descriptions = [
    "Bertanggung jawab mengembangkan fitur baru pada aplikasi utama. Bekerja sama dengan tim senior untuk menulis kode yang bersih dan efisien.",
    "Membantu tim produk dalam melakukan riset pengguna dan membuat desain antarmuka yang intuitif menggunakan Figma.",
    "Menganalisis data performa bisnis harian dan membuat visualisasi data menggunakan Tableau atau Google Data Studio.",
    "Membangun API yang scalable dan aman. Melakukan debugging dan optimasi query database untuk performa maksimal.",
    "Melakukan pengujian manual dan otomatis pada aplikasi untuk memastikan tidak ada bug sebelum rilis ke produksi.",
    "Mengelola infrastruktur cloud (AWS/GCP) dan memastikan pipeline CI/CD berjalan dengan lancar."
];

// Fungsi untuk memilih data random dari array
const getRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Fungsi untuk generate syarat random
const generateRequirements = (role) => {
    const baseReqs = ["Mahasiswa tingkat akhir", "Min. IPK 3.00", "Komunikatif & Disiplin"];
    let techReqs = [];

    if (role.includes("Frontend") || role.includes("Fullstack")) techReqs = ["React.js", "Tailwind CSS", "Javascript"];
    else if (role.includes("Backend")) techReqs = ["Node.js", "PostgreSQL/MySQL", "REST API"];
    else if (role.includes("Data")) techReqs = ["Python", "SQL", "Excel/Spreadsheet"];
    else if (role.includes("UI/UX")) techReqs = ["Figma", "Design System", "User Research"];
    else if (role.includes("Mobile")) techReqs = ["Flutter/Dart", "Kotlin", "Swift"];
    else techReqs = ["Microsoft Office", "Bisa bekerja dalam tim", "Teliti"];

    return [...techReqs, ...baseReqs];
};

const seedJobs = async () => {
    try {
        await db.authenticate();
        console.log("[INFO] Koneksi Database Berhasil");

        // OPSI: Hapus data lama agar tidak duplikat (uncomment jika perlu)
        // await Job.destroy({ where: {}, truncate: true });
        // console.log("[INFO] Data lama dihapus...");

        const jobsToCreate = [];
        const TOTAL_DATA = 50; // Ubah angka ini jika ingin lebih banyak (misal 100)

        console.log(`[INFO] Sedang membuat ${TOTAL_DATA} data lowongan palsu tapi valid...`);

        for (let i = 0; i < TOTAL_DATA; i++) {
            const role = getRandom(roles);
            const company = getRandom(companies);
            
            jobsToCreate.push({
                nama: role,
                perusahaan: company,
                lokasi: getRandom(locations),
                deskripsi: getRandom(descriptions),
                syarat: generateRequirements(role),
                is_verified: Math.random() < 0.8, // 80% lowongan terverifikasi
                createdAt: new Date(),
                updatedAt: new Date()
            });
        }

        await Job.bulkCreate(jobsToCreate);
        
        console.log("[SUCCESS] Selesai! Berhasil menambahkan " + TOTAL_DATA + " lowongan baru.");
        console.log("[INFO] Silakan jalankan server dan refresh web Anda.");
        process.exit();

    } catch (error) {
        console.error("[ERROR] Gagal seeding data:", error);
        process.exit(1);
    }
};

seedJobs();