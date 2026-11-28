import { Router } from "express";
import {
  register,
  login,
  getMe,
  changePassword,
  updateProfile,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, getMe);
router.patch("/change-password", authenticate, changePassword);
router.patch("/profile", authenticate, updateProfile);

export default router;
