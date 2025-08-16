"use strict";

const { faker } = require("@faker-js/faker");

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const books = await queryInterface.sequelize.query(
      "SELECT id FROM books WHERE available = true LIMIT 50"
    );
    const members = await queryInterface.sequelize.query(
      "SELECT id FROM members LIMIT 30"
    );

    const bookIds = books[0].map((book) => book.id);
    const memberIds = members[0].map((member) => member.id);

    const borrows = Array.from({ length: 15 }, () => {
      const borrow_date = faker.date.past({ months: 3 });
      const due_date = new Date(borrow_date);
      due_date.setDate(due_date.getDate() + 14); // 2 weeks loan period

      let return_date = null;
      let fine = 0;

      if (faker.datatype.boolean(0.6)) {
        return_date = new Date(borrow_date);
        return_date.setDate(
          return_date.getDate() + faker.number.int({ min: 1, max: 30 })
        );

        if (return_date > due_date) {
          const millisecondDifference =
            return_date.getTime() - due_date.getTime();
          const daysDifference = millisecondDifference / (1000 * 60 * 60 * 24);
          const roundedDaysDifference = Math.ceil(daysDifference);
          fine = roundedDaysDifference * 5000;

          if (fine >= 50000) fine += 20000;
          else if (fine >= 100000) fine += 50000;
        }
      }

      return {
        book_id: faker.helpers.arrayElement(bookIds),
        member_id: faker.helpers.arrayElement(memberIds),
        borrow_date,
        due_date,
        return_date,
        fine,
        created_at: new Date(),
        updated_at: new Date(),
      };
    });

    await queryInterface.bulkInsert("borrows", borrows);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete("borrows", null, {});
  },
};
