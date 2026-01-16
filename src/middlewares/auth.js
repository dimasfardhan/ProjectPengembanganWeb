// 1. Cek apakah user sudah login?
export const checkAuth = (req, res, next) => {
    if (!req.session.user) {
        // Kalau belum login, tendang ke halaman login
        // (Opsional: kasih flash message "Silakan login dulu")
        return res.redirect("/");
    }
    next(); // Kalau sudah login, silakan lanjut
};

// 2. Cek apakah user sudah login DAN tidak boleh masuk lagi ke halaman login?
export const checkGuest = (req, res, next) => {
    if (req.session.user) {
        // Kalau sudah login, jangan kasih buka halaman login lagi
        // Langsung lempar ke dashboard sesuai role
        if (req.session.user.role === 'admin') {
            return res.redirect("/admin");
        } else {
            return res.redirect("/dashboard");
        }
    }
    next();
};

// 3. Cek apakah user adalah ADMIN?
export const checkAdmin = (req, res, next) => {
    if (!req.session.user || req.session.user.role !== "admin") {
        return res.redirect("/dashboard");
    }
    next();
};