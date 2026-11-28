
import { taskRepository } from "../repositories/task.repository.js";

export const dashboardService = {
  async stats(userId, role) {
    const [counts, overdue] = await Promise.all([
      taskRepository.statusCounts(userId, role),
      taskRepository.overdue(userId, role, 10),
    ]);

    const byStatus = {
      todo: 0,
      in_progress: 0,
      completed: 0,
    };

    counts.forEach((r) => {
      byStatus[r.status] = r.count;
    });

    const total = Object.values(byStatus).reduce(
      (a, b) => a + b,
      0
    );

    return {
      total,
      byStatus,
      overdueCount: overdue.total,
      overdueTasks: overdue.rows,
    };
  },
};
