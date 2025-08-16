import { Router } from "express";
import { BookController } from "../controllers/BookController";

const router = Router();

const bookController = new BookController();

router.post("/", bookController.createBook);
router.get("/", bookController.getAllBooks);
router.get("/paginate", bookController.getAllBooksWithPagination);
router.get("/:id", bookController.getBookById);
router.put("/:id", bookController.updateBook);
router.delete("/:id", bookController.deleteBook);
router.post("/recommendations", bookController.getRecommendations);

export default router;
