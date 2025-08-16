import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME as string,
  process.env.DB_USER as string,
  process.env.DB_PASSWORD as string,
  {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT as string),
    dialect: "postgres",
    // logging: process.env.NODE_ENV === "development" ? console.log : false,
    // models: [path.join(__dirname, "../models/**/*.ts")],
  }
);

export default sequelize;
