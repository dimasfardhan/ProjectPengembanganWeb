import { Sequelize } from "sequelize";

const db = new Sequelize("portal_magang_informatika", "root", "", {
  host: "localhost",
  dialect: "mysql",
  logging: false
});

export default db;