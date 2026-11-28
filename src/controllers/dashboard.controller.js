
import { dashboardService } from "../services/dashboard.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.stats(
    req.user.id,
    req.user.role
  );

  res.status(200).json({ data: stats });
});
