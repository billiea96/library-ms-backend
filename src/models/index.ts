import { Sequelize } from "sequelize";
import Book from "./Book";
import Member from "./Member";
import Borrow from "./Borrow";
import User from "./User";

const sequelize = new Sequelize(
  process.env.DB_NAME as string,
  process.env.DB_USER as string,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: "postgres",
  }
);

const models = {
  Book,
  Member,
  Borrow,
  User,
};

// Initialize models
Object.values(models).forEach((model) => {
  if ("init" in model && typeof model.init === "function") {
    model.init;
  }
});

// Set up associations
Object.values(models).forEach((model) => {
  if ("associate" in model && typeof model.associate === "function") {
    model.associate(models);
  }
});

export { sequelize };
export default models;
