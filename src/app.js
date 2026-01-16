import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import db from "./config/database.js";
import bcrypt from "bcryptjs";
import session from "express-session";
import flash from "connect-flash";

// Import Models
import User from "./models/User.js";
import Job from "./models/Job.js";
import Application from "./models/Application.js"; 
import webRoutes from "./routes/web.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// --- KONEKSI DATABASE & SEEDING DATA ---
const initDatabase = async () => {
  try {
    await db.authenticate();
    // Emoji dihapus
    console.log("[INFO] Terhubung ke Database Laragon");

    await User.sync({ alter: true });
    await Job.sync({ alter: true });
    await Application.sync({ alter: true });

    // Cek Admin
    const adminExist = await User.findOne({ where: { role: 'admin' } });
    if (!adminExist) {
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash("admin123", salt);
        await User.create({
            nama: "Super Admin",
            email: "admin@portal.com",
            password: hash,
            role: "admin",
            kampus: "Sistem",
            jurusan: "Administrator"
        });
        // Emoji dihapus
        console.log("[INFO] Akun Admin Default Dibuat: admin@portal.com");
    }

    // Cek Lowongan (Dummy Data)
    const jobCount = await Job.count();
    if (jobCount === 0) {
        await Job.bulkCreate([
            {
                nama: "Frontend Developer Intern",
                perusahaan: "Tokopedia",
                lokasi: "Jakarta (Hybrid)",
                deskripsi: "Mengembangkan antarmuka web menggunakan React.js dan Tailwind CSS. Bekerja sama dengan tim desain untuk implementasi UI/UX.",
                syarat: ["HTML, CSS, JS", "React.js Dasar", "Min. Semester 5"],
                is_verified: true
            },
            {
                nama: "Backend Engineer Intern",
                perusahaan: "Gojek (GoTo)",
                lokasi: "Jakarta Selatan",
                deskripsi: "Membangun REST API yang scalable menggunakan Node.js dan Express. Optimasi database MySQL.",
                syarat: ["Node.js", "MySQL / SQL", "Paham REST API"],
                is_verified: true
            },
            {
                nama: "UI/UX Designer",
                perusahaan: "Traveloka",
                lokasi: "BSD Tangerang",
                deskripsi: "Membuat wireframe dan prototype aplikasi mobile. Riset pengguna untuk meningkatkan pengalaman user.",
                syarat: ["Figma", "Design Thinking", "Portofolio Desain"],
                is_verified: true
            },
            {
                nama: "Data Analyst Magang",
                perusahaan: "Shopee Indonesia",
                lokasi: "Jakarta (WFO)",
                deskripsi: "Menganalisis data transaksi harian untuk membantu tim bisnis mengambil keputusan.",
                syarat: ["Excel / Spreadsheet", "SQL Dasar", "Teliti"],
                is_verified: true
            },
            {
                nama: "IT Support Staff",
                perusahaan: "Bank BCA",
                lokasi: "Jakarta Pusat",
                deskripsi: "Membantu troubleshooting hardware dan jaringan di kantor pusat.",
                syarat: ["Paham Hardware", "Networking Dasar", "Disiplin"],
                is_verified: false
            }
        ]);
        // Emoji dihapus
        console.log("[INFO] 5 Lowongan Contoh Berhasil Dibuat!");
    }

  } catch (error) {
    // Emoji dihapus
    console.error("[ERROR] Gagal Database:", error);
  }
};

initDatabase();

// Middleware Parsing
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Konfigurasi Session
app.use(session({
  secret: "rahasia-super-aman", // Di production sebaiknya pakai .env
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 1000 * 60 * 60 * 24 } // 24 Jam
}));

app.use(flash());

// Global Variables untuk EJS
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.error = req.flash("error");
  res.locals.success = req.flash("success");
  next();
});

// View Engine Setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "../public"))); 
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Routing
app.use("/", webRoutes);

// Handling 404
app.use((req, res) => {
    res.status(404).send("Halaman tidak ditemukan (404)");
});

app.listen(3000, () => {
  console.log("Server berjalan di http://localhost:3000");
});