import { Request, Response } from "express";
import models from "../models";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { BaseController } from "./BaseController";

export class AuthController extends BaseController {
  login = this.handleAsync(async (req: Request, res: Response) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return this.sendError(res, "Please provide username and password", 400);
    }

    const user = await models.User.findOne({ where: { username } });
    if (!user) {
      return this.sendError(res, "Invalid credentials", 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return this.sendError(res, "Invalid credentials", 401);
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET || "secret-key",
      { expiresIn: "1d" }
    );

    this.sendSuccess(
      res,
      {
        token,
        user: {
          id: user.id,
          username: user.username,
          role: user.role,
        },
      },
      "Login successful"
    );
  });
}
