import { DataTypes } from "sequelize";
import db from "../config/database.js";

// Import model yang akan dihubungkan
import User from './User.js'; 
import Job from './Job.js';

const Application = db.define("Application", {
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  jobId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: "pending" // pending, accepted, rejected
  },
  tanggal_lamar: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW
  }
}, {
  freezeTableName: true
});

// DEFINISI RELASI:
// 1. Lamaran (Application) dimiliki oleh satu User
Application.belongsTo(User, { foreignKey: 'userId' });

// 2. Lamaran (Application) ditujukan ke satu Job
Application.belongsTo(Job, { foreignKey: 'jobId' });

export default Application;

