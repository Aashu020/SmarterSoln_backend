import { Router } from "express";
import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware.js";
import * as c from "../controllers/member.controller.js";

const router = Router();

router.use(authenticate);

// All authenticated users can view members.
router.get("/", c.listMembers);

// Only admins can manage members.
router.post("/", requireAdmin, c.createMember);
router.patch("/:id", requireAdmin, c.updateMember);
router.delete("/:id", requireAdmin, c.deleteMember);

export default router;