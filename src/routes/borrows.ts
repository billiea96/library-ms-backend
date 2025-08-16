import { Router } from "express";
import { BorrowController } from "../controllers/BorrowController";

const router = Router();

const borrowController = new BorrowController();

router.post("/", borrowController.borrowBook);
router.post("/calculate-fine", borrowController.getCalculatedFine);
router.get("/", borrowController.getAllBorrows);
router.get("/paginate", borrowController.getAllBorrowsWithPagination);
router.get("/:id", borrowController.getBorrowById);
router.put("/:id/return", borrowController.returnBook);
router.delete("/:id", borrowController.deleteBorrow);
router.get("/fines/calculate", borrowController.calculateFines);
router.get(
  "/fines/calculate/paginate",
  borrowController.calculateFinesWithPagination
);

export default router;
