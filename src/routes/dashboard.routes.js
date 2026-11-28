
import { Router } from "express";
import { getStats } from "../controllers/dashboard.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// Only logged-in users can access dashboard statistics.
router.use(authenticate);

router.get("/stats", getStats);

export default router;
