import { DataTypes } from "sequelize";
import db from "../config/database.js";

const User = db.define("User", {
  // --- DATA AKUN UTAMA ---
  nama: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.STRING,
    defaultValue: "mahasiswa"
  },

  // --- DATA AKADEMIK ---
  kampus: {
    type: DataTypes.STRING,
    defaultValue: "-"
  },
  jurusan: {
    type: DataTypes.STRING,
    defaultValue: "-"
  },
  semester: {
    type: DataTypes.STRING,
    defaultValue: "-"
  },

  // --- DATA KONTAK & BIO ---
  telepon: {
    type: DataTypes.STRING,
    defaultValue: "-"
  },
  linkedin: {
    type: DataTypes.STRING,
    defaultValue: "#"
  },
  bio: {
    type: DataTypes.TEXT, 
    defaultValue: "Mahasiswa ini belum mengisi biodata."
  },
  
  // --- DATA DOKUMEN ---
  file_cv: {
    type: DataTypes.STRING,
    defaultValue: null 
  },
  file_dokumen_lain: {
    type: DataTypes.STRING,
    defaultValue: null 
  },

  file_foto_profil: {
    type: DataTypes.STRING,
    defaultValue: null
  }

}, {
  freezeTableName: true
});

export default User;