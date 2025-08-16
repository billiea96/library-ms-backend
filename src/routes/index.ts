import { Router } from "express";
import books from "./books";
import members from "./members";
import borrows from "./borrows";
import authRoutes from "./auth";
import auth from "../middlewares/auth";

const router = Router();

router.use("/auth", authRoutes);

router.use("/books", auth, books);
router.use("/members", auth, members);
router.use("/borrows", auth, borrows);

export default router;
