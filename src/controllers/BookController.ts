import { Request, Response } from "express";
import models from "../models";
import { BaseController } from "./BaseController";

export class BookController extends BaseController {
  constructor() {
    super();
  }
  // CREATE
  createBook = this.handleAsync(async (req: Request, res: Response) => {
    const { title, author, isbn } = req.body;
    if (!title || !author || !isbn) {
      return this.sendError(res, "Missing required fields", 400);
    }

    const existingBook = await models.Book.findOne({ where: { isbn } });
    if (existingBook) {
      return this.sendError(res, "Book with this ISBN already exists", 409);
    }

    const book = await models.Book.create({ title, author, isbn });
    this.sendSuccess(res, book, "Book created successfully", 201);
  });

  // READ ALL
  getAllBooks = this.handleAsync(async (req: Request, res: Response) => {
    const { availableOnly } = req.query;

    const books = await models.Book.findAll({
      attributes: ["id", "title", "author", "isbn", "available"],
      where: {
        ...(availableOnly && availableOnly === "1" && { available: true }),
      },
      order: [["created_at", "desc"]],
    });
    this.sendSuccess(res, books);
  });

  getAllBooksWithPagination = this.handleAsync(
    async (req: Request, res: Response) => {
      const { page, limit, offset } = this.getPaginationParams(req);

      const { count, rows: books } = await models.Book.findAndCountAll({
        attributes: ["id", "title", "author", "isbn", "available"],
        limit,
        offset,
        order: [["created_at", "desc"]],
      });

      const pagination = this.getPaginationData(count, page, limit);

      this.sendWithPagination(res, books, pagination);
    }
  );

  // READ ONE
  getBookById = this.handleAsync(async (req: Request, res: Response) => {
    const { id } = req.params;

    const book = await models.Book.findByPk(id, {
      attributes: { exclude: ["deletedAt"] },
    });

    if (!book) {
      return this.sendError(res, "Book not found", 404);
    }

    this.sendSuccess(res, book);
  });

  // UPDATE
  updateBook = this.handleAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { title, author, isbn, available } = req.body;

    const book = await models.Book.findByPk(id);
    if (!book) {
      return this.sendError(res, "Book not found", 404);
    }

    if (isbn && isbn !== book.isbn) {
      const existingBook = await models.Book.findOne({ where: { isbn } });
      if (existingBook) {
        return this.sendError(res, "Book with this ISBN already exists", 409);
      }
    }

    await book.update({ title, author, isbn, available });
    this.sendSuccess(res, book, "Book updated successfully");
  });

  // Delete
  deleteBook = this.handleAsync(async (req: Request, res: Response) => {
    const { id } = req.params;

    const book = await models.Book.findByPk(id);
    if (!book) {
      return this.sendError(res, "Book not found", 404);
    }

    if (!book.available) {
      return this.sendError(res, "This book is currently on loan", 409);
    }

    await book.destroy();
    this.sendSuccess(res, null, "Book deleted successfully");
  });

  // Get book recommendations based on user preferences
  getRecommendations = this.handleAsync(async (req: Request, res: Response) => {
    const { preferences } = req.body; // preferences is an array of strings (keyword or genres)

    if (
      !preferences ||
      !Array.isArray(preferences) ||
      preferences.length === 0
    ) {
      return this.sendError(res, "Preferences must be a non-empty array", 400);
    }

    // Get all books
    const books = await models.Book.findAll({
      attributes: ["id", "title", "author", "isbn", "available"],
    });

    // Nested loop: for each preference, check each book
    const recommendations = books.map((book) => {
      let matchCount = 0;
      const bookText = `${book.title} ${book.author}`.toLowerCase();

      // Nested loop: for each preference, check if it appears in the book's text
      for (const preference of preferences) {
        const prefLower = preference.toLowerCase();
        if (bookText.includes(prefLower)) {
          matchCount++;
        }
      }

      // Calculate match percentage
      const matchPercentage = (matchCount / preferences.length) * 100;

      return {
        book,
        matchCount,
        matchPercentage: parseFloat(matchPercentage.toFixed(2)),
      };
    });

    // Sort by match percentage descending
    recommendations.sort((a, b) => b.matchPercentage - a.matchPercentage);

    // Filter out books with 0% match
    const filteredRecommendations = recommendations.filter(
      (rec) => rec.matchPercentage > 0
    );

    this.sendSuccess(res, filteredRecommendations);
  });
}
