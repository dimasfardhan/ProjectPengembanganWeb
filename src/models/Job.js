import { DataTypes } from "sequelize";
import db from "../config/database.js";

const Job = db.define(
  "Job",
  {
    nama: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    perusahaan: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lokasi: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    deskripsi: {
      type: DataTypes.TEXT,
    },
    syarat: {
      type: DataTypes.TEXT,
      get() {
        const rawValue = this.getDataValue("syarat");
        return rawValue ? JSON.parse(rawValue) : [];
      },
      set(value) {
        this.setDataValue("syarat", JSON.stringify(value));
      },
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    freezeTableName: true, 
  }
);

export default Job;

(async () => {
  await db.sync({ alter: true });
})();
