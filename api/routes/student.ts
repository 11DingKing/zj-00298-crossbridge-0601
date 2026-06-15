import { Router, type Response } from "express";
import { db } from "../lib/db.js";
import {
  authenticateToken,
  requireRole,
  type AuthRequest,
} from "../middleware/auth.js";

const router = Router();

router.get(
  "/major-info",
  authenticateToken,
  requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId!;
      const majorInfoMap = db.getMajorInfo();
      const users = db.getUsers();
      const user = users.find((u) => u.id === userId);

      if (!user) {
        res.status(404).json({ error: "用户不存在" });
        return;
      }

      let majorInfo = majorInfoMap[userId];
      if (!majorInfo) {
        majorInfo = {
          studentId: `S${user.id}`,
          majorName: user.department.includes("信息")
            ? "计算机科学与技术"
            : user.department,
          department: user.department,
          totalRequiredCredits: 140,
          completedCredits: 80,
          currentSemester: 5,
          maxCreditsPerSemester: 25,
          completedCourses: [],
        };
        majorInfoMap[userId] = majorInfo;
        db.setMajorInfo(majorInfoMap);
      }

      res.json(majorInfo);
    } catch (error) {
      console.error("Get major info error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

export default router;
