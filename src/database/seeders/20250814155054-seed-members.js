"use strict";

const { faker } = require("@faker-js/faker");

module.exports = {
  up: async (queryInterface, Sequelize) => {
    faker.seed(30);
    const members = Array.from({ length: 30 }, () => ({
      name: faker.person.fullName(),
      email: faker.internet.email(),
      membership_date: faker.date.past({ years: 2 }),
      created_at: new Date(),
      updated_at: new Date(),
    }));

    const specificMembers = [
      {
        name: "John Doe",
        email: "john.doe@example.com",
        membership_date: new Date("2023-01-15"),
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        name: "Jane Smith",
        email: "jane.smith@example.com",
        membership_date: new Date("2023-02-20"),
        created_at: new Date(),
        updated_at: new Date(),
      },
    ];

    await queryInterface.bulkInsert("members", [
      ...specificMembers,
      ...members,
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete("members", null, {});
  },
};
