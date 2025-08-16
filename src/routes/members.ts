import { Router } from "express";
import { MemberController } from "../controllers/MemberController";

const router = Router();
const memberController = new MemberController();

router.post("/", memberController.createMember);
router.get("/", memberController.getAllMembers);
router.get("/paginate", memberController.getAllMembersWithPagination);
router.get("/:id", memberController.getMemberById);
router.put("/:id", memberController.updateMember);
router.delete("/:id", memberController.deleteMember);

export default router;
