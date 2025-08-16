import { Request, Response } from "express";
import models from "../models";
import { BaseController } from "./BaseController";

export class MemberController extends BaseController {
  // CREATE
  createMember = this.handleAsync(async (req: Request, res: Response) => {
    const { name, email, membershipDate } = req.body;

    if (!name || !email) {
      return this.sendError(res, "Missing required fields", 400);
    }

    const existingMember = await models.Member.findOne({ where: { email } });
    if (existingMember) {
      return this.sendError(res, "Member with this email already exists", 409);
    }

    const member = await models.Member.create({
      name,
      email,
      membershipDate,
    });
    this.sendSuccess(res, member, "Member created successfully", 201);
  });

  // READ ALL
  getAllMembers = this.handleAsync(async (req: Request, res: Response) => {
    const members = await models.Member.findAll({
      order: [["membershipDate", "Desc"]],
    });
    this.sendSuccess(res, members);
  });

  getAllMembersWithPagination = this.handleAsync(
    async (req: Request, res: Response) => {
      const { page, limit, offset } = this.getPaginationParams(req);

      const { count, rows: members } = await models.Member.findAndCountAll({
        limit,
        offset,
        order: [["membershipDate", "desc"]],
      });

      const pagination = this.getPaginationData(count, page, limit);

      this.sendWithPagination(res, members, pagination);
    }
  );

  // READ ONE
  getMemberById = this.handleAsync(async (req: Request, res: Response) => {
    const { id } = req.params;

    const member = await models.Member.findByPk(id);
    if (!member) {
      return this.sendError(res, "Member not found", 404);
    }

    this.sendSuccess(res, member);
  });

  // UPDATE
  updateMember = this.handleAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, email, membershipDate } = req.body;

    const member = await models.Member.findByPk(id);
    if (!member) {
      return this.sendError(res, "Member not found", 404);
    }

    if (email && email !== member.email) {
      const existingMember = await models.Member.findOne({ where: { email } });
      if (existingMember) {
        return this.sendError(
          res,
          "Member with this email already exists",
          409
        );
      }
    }

    await member.update({ name, email, membershipDate });
    this.sendSuccess(res, member, "Member updated successfully");
  });

  // DELETE
  deleteMember = this.handleAsync(async (req: Request, res: Response) => {
    const { id } = req.params;

    const member = await models.Member.findByPk(id);
    if (!member) {
      return this.sendError(res, "Member not found", 404);
    }

    await member.destroy();
    this.sendSuccess(res, null, "Member deleted successfully");
  });
}
