import { Request, Response } from "express";
import models from "../models";
import { BaseController } from "./BaseController";
import { Op } from "sequelize";
import { differenceInMilliseconds } from "date-fns";

export class BorrowController extends BaseController {
  // CREATE
  borrowBook = this.handleAsync(async (req: Request, res: Response) => {
    const { bookId, memberId, borrowDate } = req.body;

    // Validation
    if (!bookId || !memberId) {
      return this.sendError(res, "Book ID and Member ID are required", 400);
    }

    // Check if book exists and is available
    const book = await models.Book.findByPk(bookId);
    if (!book) {
      return this.sendError(res, "Book not found", 404);
    }
    if (!book.available) {
      return this.sendError(res, "Book is not available", 400);
    }

    // Check if member exists
    const member = await models.Member.findByPk(memberId);
    if (!member) {
      return this.sendError(res, "Member not found", 404);
    }

    // Calculate due date (14 days from borrow date)
    const dueDate = new Date(borrowDate);
    dueDate.setDate(dueDate.getDate() + 14);

    const borrow = await models.Borrow.create({
      bookId,
      memberId,
      borrowDate,
      dueDate,
    });

    // Update book availability
    await book.update({ available: false });

    this.sendSuccess(res, borrow, "Book borrowed successfully", 201);
  });

  // READ ALL
  getAllBorrows = this.handleAsync(async (req: Request, res: Response) => {
    const { returnOnly } = req.query;
    const borrows = await models.Borrow.findAll({
      include: [
        { association: "book", attributes: ["title", "author"] },
        { association: "member", attributes: ["name", "email"] },
      ],
      where: {
        ...(returnOnly &&
          returnOnly === "1" && { returnDate: { [Op.not]: null } }),
      },
      order: [["borrowDate", "DESC"]],
    });
    this.sendSuccess(res, borrows);
  });

  getAllBorrowsWithPagination = this.handleAsync(
    async (req: Request, res: Response) => {
      const { returnOnly } = req.query;
      const { page, limit, offset } = this.getPaginationParams(req);

      const { count, rows: borrows } = await models.Borrow.findAndCountAll({
        include: [
          { association: "book", attributes: ["title", "author"] },
          { association: "member", attributes: ["name", "email"] },
        ],
        where: {
          ...(returnOnly &&
            returnOnly === "1" && { returnDate: { [Op.not]: null } }),
        },
        limit,
        offset,
        order: [["borrowDate", "DESC"]],
      });

      const pagination = this.getPaginationData(count, page, limit);

      this.sendWithPagination(res, borrows, pagination);
    }
  );

  // READ ONE
  getBorrowById = this.handleAsync(async (req: Request, res: Response) => {
    const { id } = req.params;

    const borrow = await models.Borrow.findByPk(id, {
      include: [
        { association: "book", attributes: ["id", "title", "author"] },
        { association: "member", attributes: ["id", "name", "email"] },
      ],
    });

    if (!borrow) {
      return this.sendError(res, "Borrow record not found", 404);
    }

    this.sendSuccess(res, borrow);
  });

  // UPDATE (RETURN BOOK)
  returnBook = this.handleAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { returnDate, fine } = req.body;

    const borrow = await models.Borrow.findByPk(id);
    if (!borrow) {
      return this.sendError(res, "Borrow record not found", 404);
    }

    if (borrow.returnDate) {
      return this.sendError(res, "Book already returned", 400);
    }

    // Update borrow record
    await borrow.update({
      returnDate,
      fine,
    });

    // Update book availability
    const book = await models.Book.findByPk(borrow.bookId);
    if (book) {
      await book.update({ available: true });
    }

    this.sendSuccess(
      res,
      { ...borrow.toJSON(), fine },
      "Book returned successfully"
    );
  });

  // DELETE
  deleteBorrow = this.handleAsync(async (req: Request, res: Response) => {
    const { id } = req.params;

    const borrow = await models.Borrow.findByPk(id);
    if (!borrow) {
      return this.sendError(res, "Borrow record not found", 404);
    }

    // If book hasn't been returned, make it available again
    if (!borrow.returnDate) {
      const book = await models.Book.findByPk(borrow.bookId);
      if (book) {
        await book.update({ available: true });
      }
    }

    await borrow.destroy();
    this.sendSuccess(res, null, "Borrow record deleted successfully");
  });

  // CALCULATE FINES
  calculateFines = this.handleAsync(async (req: Request, res: Response) => {
    const { page, limit, offset } = this.getPaginationParams(req);

    const { count, rows: borrows } = await models.Borrow.findAndCountAll({
      include: [
        { association: "book", attributes: ["title", "author"] },
        { association: "member", attributes: ["name", "email"] },
      ],
      where: { returnDate: null },
      limit,
      offset,
      order: [["borrowDate", "DESC"]],
    });

    const pagination = this.getPaginationData(count, page, limit);

    // Nested loop with nested if
    const fines = borrows.map((borrow) => {
      const today = new Date();
      const dueDate = new Date(borrow.dueDate);

      let { fine, diffDays } = this.calculateFine(today, dueDate);

      return {
        id: borrow.id,
        memberId: borrow.memberId,
        member: borrow.member,
        bookId: borrow.bookId,
        book: borrow.book,
        borrowDate: borrow.borrowDate,
        dueDate: borrow.dueDate,
        returnDate: borrow.returnDate,
        daysOverdue: Math.max(0, diffDays),
        fine: parseFloat(fine.toFixed(2)),
      };
    });

    this.sendWithPagination(res, fines, pagination);
  });

  calculateFinesWithPagination = this.handleAsync(
    async (req: Request, res: Response) => {
      const borrows = await models.Borrow.findAll({
        where: { returnDate: null },
        include: [
          { association: "book", attributes: ["id", "title", "author"] },
          { association: "member", attributes: ["id", "name", "email"] },
        ],
        order: [["borrowDate", "asc"]],
      });

      // Nested loop with nested if
      const fines = borrows.map((borrow) => {
        const today = new Date();
        const dueDate = new Date(borrow.dueDate);

        let { fine, diffDays } = this.calculateFine(today, dueDate);

        return {
          id: borrow.id,
          memberId: borrow.memberId,
          member: borrow.member,
          bookId: borrow.bookId,
          book: borrow.book,
          borrowDate: borrow.borrowDate,
          dueDate: borrow.dueDate,
          returnDate: borrow.returnDate,
          daysOverdue: Math.max(0, diffDays),
          fine: parseFloat(fine.toFixed(2)),
        };
      });

      this.sendSuccess(res, fines);
    }
  );

  getCalculatedFine = this.handleAsync(async (req: Request, res: Response) => {
    const { returnDate, dueDate } = req.body;
    const { fine, diffDays } = this.calculateFine(
      new Date(returnDate),
      new Date(dueDate)
    );

    this.sendSuccess(res, { fine, diffDays });
  });

  protected calculateFine(
    returnDate: Date,
    dueDate: Date,
    fineRate = 5000
  ): { fine: number; diffDays: number } {
    let fine = 0;
    let diffDays = 0;
    if (returnDate > dueDate) {
      const diffMs = differenceInMilliseconds(returnDate, dueDate);

      diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      fine = diffDays * fineRate;

      // Nested if for fine tiers
      if (fine > 100000) {
        fine += 50000; // Late penalty
      } else if (fine > 50000) {
        fine += 20000; // Moderate penalty
      }
    }

    return { fine, diffDays };
  }
}
