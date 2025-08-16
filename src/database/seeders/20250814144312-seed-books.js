"use strict";
const { faker } = require("@faker-js/faker");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    faker.seed(50);
    const bookGenres = [
      "Fiction",
      "Science Fiction",
      "Mystery",
      "Romance",
      "Fantasy",
    ];
    const books = Array.from({ length: 50 }, () => ({
      title: `${faker.lorem.words({
        min: 1,
        max: 3,
      })}: A ${faker.helpers.arrayElement(bookGenres)} Novel`,
      author: `${faker.person.firstName()} ${faker.person.lastName()}`,
      isbn: faker.string.alphanumeric(13).toUpperCase(),
      available: faker.datatype.boolean(0.8),
      created_at: new Date(),
      updated_at: new Date(),
    }));

    await queryInterface.bulkInsert("books", books);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("books", null, {});
  },
};
