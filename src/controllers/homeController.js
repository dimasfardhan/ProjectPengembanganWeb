import { Op } from "sequelize"; 
import Job from "../models/Job.js";
import User from "../models/User.js"; 
import bcrypt from "bcryptjs";
import Application from "../models/Application.js"; 
import multer from "multer"; 
import path from "path"; 
import fs from "fs"; 
import { fileURLToPath } from "url"; 

// Helper Path Absolut
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==========================================================
// KONFIGURASI MULTER (UPLOAD FILE & FOTO)
// ==========================================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadDir;
    
    // Pisahkan folder penyimpanan berdasarkan tipe file
    if (file.fieldname === 'foto_profil') {
        uploadDir = path.join(__dirname, '..', '..', 'public', 'uploads', 'profil');
    } else {
        uploadDir = path.join(__dirname, '..', '..', 'public', 'uploads', 'dokumen');
    }
    
    // Buat folder jika belum ada (Self-healing)
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir); 
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    // Tambahkan timestamp agar nama file unik
    const filename = `${file.fieldname}_${req.session.user.id}_${Date.now()}${ext}`;
    cb(null, filename);
  }
});

// Middleware Upload
export const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'foto_profil') {
        // Cek apakah file adalah gambar
        if (!file.mimetype.match(/^image\/(jpeg|jpg|png)$/)) {
            return cb(new Error('Hanya file gambar (JPG, JPEG, PNG) yang diperbolehkan untuk foto profil!'), false);
        }
    } else {
        // Cek apakah file adalah PDF (untuk CV dll)
        if (file.mimetype !== 'application/pdf') {
            return cb(new Error('Hanya file PDF yang diizinkan untuk dokumen!'), false);
        }
    }
    cb(null, true);
  }
}).fields([
    { name: 'cv_file', maxCount: 1 }, 
    { name: 'dokumen_lain_file', maxCount: 1 },
    { name: 'foto_profil', maxCount: 1 } 
]);

// ==========================================================
// FITUR UTAMA (LOGIN, DASHBOARD, PROFIL)
// ==========================================================

// Halaman Login
export const login = (req, res) => {
    res.render("pages/login");
};

// Proses Cek Login
export const loginCheck = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ where: { email: email } });

        if (!user) {
            req.flash("error", "Email tidak terdaftar!"); 
            return res.redirect("/");
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            req.flash("error", "Password yang Anda masukkan salah!");
            return res.redirect("/");
        }

        // Simpan Data Lengkap ke Session
        req.session.user = user.toJSON(); 

        // Redirect sesuai role
        if (user.role === "admin") {
            return res.redirect("/admin");
        } else {
            return res.redirect("/dashboard");
        }

    } catch (error) {
        console.error(error);
        req.flash("error", "Terjadi kesalahan sistem.");
        res.redirect("/");
    }
};

// Halaman Dashboard Mahasiswa
export const index = async (req, res) => {
    try {
        const searchQuery = req.query.search || ""; 
        const userId = req.session.user.id; 

        let options = {};
        if (searchQuery) {
            options = { where: { nama: { [Op.like]: `%${searchQuery}%` } } };
        }

        const jobs = await Job.findAll(options);

        // Ambil ID lowongan yang SUDAH dilamar
        const myApplications = await Application.findAll({
            where: { userId: userId },
            attributes: ['jobId'] 
        });

        const appliedJobIds = myApplications.map(app => app.jobId);

        res.render("pages/home", { 
            recommended: jobs,
            searchQuery: searchQuery,
            appliedJobIds: appliedJobIds
        });

    } catch (error) {
        console.error(error);
        res.status(500).send("Gagal mengambil data");
    }
};

// Halaman Detail Lowongan
export const detail = async (req, res) => {
    try {
        const id = req.params.id;
        const job = await Job.findByPk(id);

        if (!job) return res.status(404).send("Lowongan tidak ditemukan");

        res.render("pages/detail", { job });
    } catch (error) {
        console.error(error);
        res.status(500).send("Error Database");
    }
};

// Halaman Profil Mahasiswa
export const profile = (req, res) => {
    res.render("pages/profile");
};

// Halaman Edit Profil
export const editProfile = (req, res) => {
    res.render("pages/edit-profile");
};

// Proses Update Profil (Termasuk Foto & Dokumen)
export const updateProfile = (req, res) => {
    upload(req, res, async (err) => {
        if (err) {
            req.flash('error', err.message);
            return res.redirect('/profil/edit');
        }

        try {
            const { nama, kampus, jurusan, telepon, semester, linkedin, bio } = req.body;
            const userId = req.session.user.id;
            
            const user = await User.findByPk(userId);

            let old_cv = user.file_cv;
            let old_doc = user.file_dokumen_lain;
            let old_foto = user.file_foto_profil;
            
            const file_cv = req.files && req.files['cv_file'] ? req.files['cv_file'][0].filename : user.file_cv;
            const file_dokumen_lain = req.files && req.files['dokumen_lain_file'] ? req.files['dokumen_lain_file'][0].filename : user.file_dokumen_lain;
            const file_foto_profil = req.files && req.files['foto_profil'] ? req.files['foto_profil'][0].filename : user.file_foto_profil;
            
            const docPath = path.join(__dirname, '..', '..', 'public', 'uploads', 'dokumen');
            const profilPath = path.join(__dirname, '..', '..', 'public', 'uploads', 'profil');

            // Hapus File Lama Jika Ada Upload Baru
            if (req.files && req.files['cv_file'] && old_cv) {
                if (fs.existsSync(path.join(docPath, old_cv))) fs.unlinkSync(path.join(docPath, old_cv));
            }
            if (req.files && req.files['dokumen_lain_file'] && old_doc) {
                if (fs.existsSync(path.join(docPath, old_doc))) fs.unlinkSync(path.join(docPath, old_doc));
            }
            if (req.files && req.files['foto_profil'] && old_foto) {
                if (fs.existsSync(path.join(profilPath, old_foto))) fs.unlinkSync(path.join(profilPath, old_foto));
            }

            await User.update({
                nama, kampus, jurusan,
                telepon, semester, linkedin, bio,
                file_cv, 
                file_dokumen_lain,
                file_foto_profil
            }, {
                where: { id: userId }
            });

            req.session.user = (await User.findByPk(userId)).toJSON(); 

            req.flash('success', 'Profil berhasil diperbarui!');
            res.redirect("/profil");

        } catch (error) {
            console.error(error);
            req.flash("error", "Gagal mengupdate profil.");
            res.redirect("/profil/edit");
        }
    });
};

// =========================================
// AREA ADMIN
// =========================================

// Dashboard Admin dengan Statistik
export const adminDashboard = async (req, res) => {
    try {
        const totalLowongan = await Job.count();
        const totalPelamar = await Application.count();
        const totalUser = await User.count({ where: { role: 'mahasiswa' } });
        const pendingApplicants = await Application.count({ where: { status: 'pending' } });

        const jobs = await Job.findAll({ order: [['createdAt', 'DESC']] });

        res.render("pages/admin", { 
            recommended: jobs,
            stats: {
                totalLowongan,
                totalPelamar,
                totalUser,
                pendingApplicants
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).send("Error Database");
    }
};

// Halaman Manajemen Lamaran Masuk
export const adminApplications = async (req, res) => {
    try {
        const applications = await Application.findAll({
            include: [
                { model: User, attributes: ['nama', 'email', 'kampus', 'jurusan', 'telepon', 'file_cv', 'file_dokumen_lain'] },
                { model: Job, attributes: ['nama', 'perusahaan'] }
            ],
            order: [['tanggal_lamar', 'DESC']] 
        });

        res.render("pages/admin-applications", { applications });
    } catch (error) {
        console.error(error);
        res.status(500).send("Gagal mengambil data lamaran.");
    }
};

// Cetak Laporan Lamaran (Print PDF)
export const printApplications = async (req, res) => {
    try {
        const applications = await Application.findAll({
            include: [
                { model: User, attributes: ['nama', 'email', 'kampus', 'jurusan'] },
                { model: Job, attributes: ['nama', 'perusahaan'] }
            ],
            order: [['createdAt', 'DESC']]
        });

        res.render("pages/print-applications", { applications });
    } catch (error) {
        console.error(error);
        res.status(500).send("Gagal memuat halaman cetak.");
    }
};

// Update Status Lamaran
export const updateApplicationStatus = async (req, res) => {
    try {
        const applicationId = req.params.id;
        const newStatus = req.params.status; 

        if (!['accepted', 'rejected'].includes(newStatus)) {
            req.flash('error', 'Status tidak valid.');
            return res.redirect('/admin/applications');
        }

        await Application.update({
            status: newStatus
        }, {
            where: { id: applicationId }
        });

        req.flash('success', `Status lamaran berhasil diubah menjadi ${newStatus.toUpperCase()}!`);
        res.redirect('/admin/applications');

    } catch (error) {
        console.error(error);
        req.flash('error', 'Gagal mengubah status lamaran.');
        res.redirect('/admin/applications');
    }
};

// Detail Pelamar (View Profile)
export const viewApplicantProfile = async (req, res) => {
    try {
        const userId = req.params.userId; 
        const applicant = await User.findByPk(userId);

        if (!applicant) {
            req.flash('error', 'Data pelamar tidak ditemukan.');
            return res.redirect('/admin/applications');
        }

        res.render("pages/admin-applicant-detail", { applicant });
        
    } catch (error) {
        console.error(error);
        req.flash('error', 'Gagal memuat detail profil.');
        res.redirect('/admin/applications');
    }
};

// --- CRUD LOWONGAN ---

export const create = (req, res) => {
    res.render("pages/create");
};

export const store = async (req, res) => {
    try {
        const { nama, perusahaan, lokasi, deskripsi, syarat, is_verified } = req.body;

        let syaratArray = [];
        if (syarat) {
            syaratArray = syarat.split(',').map(item => item.trim());
        }

        await Job.create({
            nama,
            perusahaan,
            lokasi,
            deskripsi,
            syarat: syaratArray,
            is_verified: is_verified === 'on' ? true : false 
        });

        req.flash("success", `Lowongan ${nama} berhasil ditambahkan!`);
        res.redirect("/admin");
    } catch (error) {
        console.error(error);
        res.status(500).send("Gagal menyimpan data.");
    }
};

export const editLowongan = async (req, res) => {
    try {
        const id = req.params.id;
        const job = await Job.findByPk(id);

        if (!job) {
            req.flash('error', 'Lowongan tidak ditemukan.');
            return res.redirect('/admin');
        }

        res.render("pages/edit-lowongan", { job });
    } catch (error) {
        console.error(error);
        res.status(500).send("Gagal memuat form edit.");
    }
};

export const updateLowongan = async (req, res) => {
    try {
        const id = req.params.id;
        const { nama, perusahaan, lokasi, deskripsi, syarat, is_verified } = req.body;

        let syaratArray = [];
        if (syarat) {
            syaratArray = syarat.split(',').map(item => item.trim());
        }

        await Job.update({
            nama,
            perusahaan,
            lokasi,
            deskripsi,
            syarat: syaratArray,
            is_verified: is_verified === 'on' ? true : false
        }, {
            where: { id: id }
        });

        req.flash('success', `Lowongan "${nama}" berhasil diperbarui.`);
        res.redirect("/admin");
    } catch (error) {
        console.error(error);
        res.status(500).send("Gagal memperbarui data lowongan.");
    }
};

export const destroy = async (req, res) => {
    try {
        await Job.destroy({ where: { id: req.params.id } });
        req.flash("success", "Lowongan berhasil dihapus.");
        res.redirect("/admin"); 
    } catch (error) {
        res.status(500).send("Gagal menghapus data");
    }
};

// =========================================
// REGISTER & LOGOUT
// =========================================

export const registerForm = (req, res) => {
    res.render("pages/register");
};

export const registerStore = async (req, res) => {
    try {
        const { nama, email, password } = req.body;
        
        // Validasi Password Kuat
        const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/; 

        if (!passwordRegex.test(password)) {
            req.flash("error", "Password terlalu lemah! Minimal 8 karakter, harus ada angka & simbol (!@#$).");
            return res.redirect("/register");
        }

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            req.flash("error", "Email sudah terdaftar. Silakan login.");
            return res.redirect("/register");
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await User.create({
            nama,
            email,
            password: hashedPassword,
            role: "mahasiswa" 
        });

        req.flash("success", "Pendaftaran berhasil! Silakan login.");
        res.redirect("/");
    } catch (error) {
        console.error(error);
        res.status(500).send("Gagal mendaftar.");
    }
};

export const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.log(err);
            return res.redirect("/dashboard");
        }
        res.clearCookie("connect.sid");
        res.redirect("/");
    });
};

// =========================================
// FITUR PELAMAR (APPLY & HISTORY)
// =========================================

export const applyJob = async (req, res) => {
    try {
        const jobId = req.params.id;
        const userId = req.session.user.id;

        const existing = await Application.findOne({
            where: { userId: userId, jobId: jobId }
        });

        if (existing) {
            req.flash("error", "Anda sudah melamar posisi ini sebelumnya.");
            return res.redirect("/dashboard");
        }

        await Application.create({
            userId: userId,
            jobId: jobId,
            status: "pending"
        });

        req.flash("success", "Lamaran berhasil dikirim! Semoga beruntung 🚀");
        res.redirect("/dashboard");

    } catch (error) {
        console.error(error);
        res.status(500).send("Gagal melamar.");
    }
};

export const userApplications = async (req, res) => {
    try {
        const userId = req.session.user.id;

        const applications = await Application.findAll({
            where: { userId: userId },
            include: [
                { model: Job, attributes: ['nama', 'perusahaan', 'lokasi'] }
            ],
            order: [['tanggal_lamar', 'DESC']]
        });

        res.render("pages/user-applications", { applications });

    } catch (error) {
        console.error(error);
        res.status(500).send("Gagal memuat riwayat lamaran.");
    }
};

// =========================================
// FITUR LUPA PASSWORD
// =========================================

export const forgotPassword = (req, res) => {
    res.render("pages/forgot-password");
};

export const checkEmail = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ where: { email } });

        if (!user) {
            req.flash('error', 'Email tersebut tidak terdaftar di sistem kami.');
            return res.redirect('/forgot-password');
        }

        res.render("pages/reset-password", { email, error: null });

    } catch (error) {
        console.error(error);
        res.status(500).send("Terjadi kesalahan.");
    }
};

export const storeNewPassword = async (req, res) => {
    try {
        const { email, password, confirm_password } = req.body;

        if (password !== confirm_password) {
            return res.render("pages/reset-password", { 
                email, 
                error: "Konfirmasi password tidak cocok dengan password baru." 
            });
        }

        const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/; 
        
        if (!passwordRegex.test(password)) {
            return res.render("pages/reset-password", { 
                email, 
                error: "Password terlalu lemah! Harus minimal 8 karakter, mengandung angka, dan karakter spesial (!@#$)." 
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await User.update({ password: hashedPassword }, { where: { email } });

        req.flash('success', 'Password berhasil diubah! Silakan login dengan password baru.');
        res.redirect("/");

    } catch (error) {
        console.error(error);
        res.status(500).send("Gagal mereset password.");
    }
};