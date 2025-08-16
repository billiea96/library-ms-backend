const fs = require("fs");

module.exports = {
  development: {
    username: "postgres",
    password: "",
    database: "library",
    host: "127.0.0.1",
    port: 5432,
    dialect: "postgres",
    dialectOptions: {
      bigNumberStrings: true,
    },
  },
};
