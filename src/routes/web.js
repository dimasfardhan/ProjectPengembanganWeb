import express from "express";
import {
  login,
  loginCheck,
  registerForm,
  registerStore,
  logout,
  index,
  detail,
  profile,
  editProfile,
  updateProfile,
  applyJob,
  adminDashboard,
  create,
  store,
  destroy,
  adminApplications,
  updateApplicationStatus,
  viewApplicantProfile,
  userApplications,
  editLowongan,
  updateLowongan,
  forgotPassword,
  checkEmail,
  storeNewPassword,
} from "../controllers/homeController.js";
import { checkAuth, checkAdmin, checkGuest } from "../middlewares/auth.js";

const router = express.Router();

// GUEST ROUTES
router.get("/", checkGuest, login);
router.get("/login", checkGuest, login);

//Ini jalur untuk proses login
router.post("/login", checkGuest, loginCheck);

router.get("/register", checkGuest, registerForm);
router.post("/register", checkGuest, registerStore);
router.get("/forgot-password", checkGuest, forgotPassword);
router.post("/forgot-password/check", checkGuest, checkEmail);
router.post("/reset-password/store", checkGuest, storeNewPassword);

// AUTHENTICATED ROUTES (Sudah Login)
router.get("/dashboard", checkAuth, index);
router.get("/detail/:id", checkAuth, detail);
router.get("/lamar/:id", checkAuth, applyJob);
router.get("/profil", checkAuth, profile);
router.get("/riwayat-lamaran", checkAuth, userApplications);

// Edit Profil & Upload
router.get("/profil/edit", checkAuth, editProfile);
router.post("/profil/update", checkAuth, updateProfile);
router.get("/logout", logout);

// ADMIN ROUTES
router.get("/admin", checkAuth, checkAdmin, adminDashboard);
router.get("/admin/applications", checkAuth, checkAdmin, adminApplications);
router.get(
  "/admin/applications/update/:id/:status",
  checkAuth,
  checkAdmin,
  updateApplicationStatus
);
router.get(
  "/admin/applicant/:userId",
  checkAuth,
  checkAdmin,
  viewApplicantProfile
);

// Manajemen Lowongan
router.get("/lowongan/create", checkAuth, checkAdmin, create);
router.post("/lowongan/store", checkAuth, checkAdmin, store);
router.get("/lowongan/edit/:id", checkAuth, checkAdmin, editLowongan);
router.post("/lowongan/update/:id", checkAuth, checkAdmin, updateLowongan);
router.get("/lowongan/delete/:id", checkAuth, checkAdmin, destroy);

export default router;
