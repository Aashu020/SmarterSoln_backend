import { Router } from "express";
import taskRoutes from "./task.routes.js";
import memberRoutes from "./member.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import authRoutes from "./auth.routes.js";

const router = Router();
router.get("/health", (_req, res) => res.json({ status: "ok" }));
router.use("/tasks", taskRoutes);
router.use("/members", memberRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/auth", authRoutes);
export default router;
