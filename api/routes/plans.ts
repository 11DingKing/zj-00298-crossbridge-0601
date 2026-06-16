import { Router, type Response } from "express";
import { db } from "../lib/db.js";
import { PlanCalculator } from "../lib/planCalculator.js";
import { RecommendationEngine } from "../lib/recommendationEngine.js";
import {
  authenticateToken,
  requireRole,
  type AuthRequest,
} from "../middleware/auth.js";
import type {
  StudentPlan,
  PlanStatus,
  PlanCalculationRequest,
  PlanCalculationResponse,
  PlanReviewRequest,
  ReviewRecord,
} from "../../shared/types";

const router = Router();

router.post(
  "/calculate",
  authenticateToken,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { projectIds, majorInfo }: PlanCalculationRequest = req.body;

      if (!projectIds || !majorInfo) {
        res.status(400).json({ error: "缺少必要参数" });
        return;
      }

      const projects = db.getProjects();
      const result: PlanCalculationResponse = PlanCalculator.calculate(
        projectIds,
        projects,
        majorInfo,
      );

      res.json(result);
    } catch (error) {
      console.error("Calculate plan error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.post(
  "/",
  authenticateToken,
  requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const planData: StudentPlan = req.body;
      const userId = req.userId!;
      const users = db.getUsers();
      const user = users.find((u) => u.id === userId);

      if (!user) {
        res.status(404).json({ error: "用户不存在" });
        return;
      }

      if (
        !planData.selectedProjects ||
        planData.selectedProjects.length === 0
      ) {
        res.status(400).json({ error: "请至少选择一个项目" });
        return;
      }

      const projects = db.getProjects();
      const majorInfoMap = db.getMajorInfo();
      const majorInfo = majorInfoMap[userId];

      if (!majorInfo) {
        res.status(400).json({ error: "缺少专业信息" });
        return;
      }

      const calculation = PlanCalculator.calculate(
        planData.selectedProjects,
        projects,
        majorInfo,
      );

      if (
        planData.status === "pending" &&
        calculation.conflicts.creditOverload.length > 0
      ) {
        res.status(400).json({
          error: "存在学期学分超载，请调整后再提交",
          conflicts: calculation.conflicts,
        });
        return;
      }

      const now = new Date().toISOString();
      const plans = db.getPlans();

      const newPlan: StudentPlan = {
        ...planData,
        id: planData.id || `PLAN_${Date.now()}`,
        studentId: userId,
        studentName: user.name,
        status: planData.status || "draft",
        totalCredits: calculation.totalCredits,
        estimatedSemesterCredits: calculation.estimatedSemesterCredits,
        detectedConflicts: calculation.conflicts,
        majorInfo,
        createdAt: planData.createdAt || now,
        updatedAt: now,
        version: planData.version || 1,
      };

      const existingIndex = plans.findIndex((p) => p.id === newPlan.id);
      if (existingIndex >= 0) {
        plans[existingIndex] = {
          ...newPlan,
          version: plans[existingIndex].version + 1,
        };
      } else {
        plans.push(newPlan);
      }

      db.setPlans(plans);

      res.json({ planId: newPlan.id, status: newPlan.status });
    } catch (error) {
      console.error("Save plan error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.put(
  "/:id",
  authenticateToken,
  requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const updatedPlan: StudentPlan = req.body;
      const userId = req.userId!;

      const plans = db.getPlans();
      const planIndex = plans.findIndex((p) => p.id === id);

      if (planIndex === -1) {
        res.status(404).json({ error: "方案不存在" });
        return;
      }

      if (plans[planIndex].studentId !== userId) {
        res.status(403).json({ error: "无权修改此方案" });
        return;
      }

      if (
        !updatedPlan.selectedProjects ||
        updatedPlan.selectedProjects.length === 0
      ) {
        res.status(400).json({ error: "请至少选择一个项目" });
        return;
      }

      const projects = db.getProjects();
      const majorInfoMap = db.getMajorInfo();
      const majorInfo = majorInfoMap[userId];

      if (!majorInfo) {
        res.status(400).json({ error: "缺少专业信息" });
        return;
      }

      const calculation = PlanCalculator.calculate(
        updatedPlan.selectedProjects,
        projects,
        majorInfo,
      );

      if (
        updatedPlan.status === "pending" &&
        calculation.conflicts.creditOverload.length > 0
      ) {
        res.status(400).json({
          error: "存在学期学分超载，请调整后再提交",
          conflicts: calculation.conflicts,
        });
        return;
      }

      const now = new Date().toISOString();
      plans[planIndex] = {
        ...updatedPlan,
        id,
        studentId: userId,
        totalCredits: calculation.totalCredits,
        estimatedSemesterCredits: calculation.estimatedSemesterCredits,
        detectedConflicts: calculation.conflicts,
        majorInfo,
        updatedAt: now,
        version: plans[planIndex].version + 1,
      };

      db.setPlans(plans);

      res.json({ success: true, plan: plans[planIndex] });
    } catch (error) {
      console.error("Update plan error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.get(
  "/",
  authenticateToken,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { studentId, status } = req.query;
      let plans = db.getPlans();
      const userRole = req.userRole;
      const userId = req.userId!;

      if (userRole === "student") {
        plans = plans.filter((p) => p.studentId === userId);
      }

      if (
        studentId &&
        typeof studentId === "string" &&
        userRole !== "student"
      ) {
        plans = plans.filter((p) => p.studentId === studentId);
      }

      if (status && typeof status === "string") {
        plans = plans.filter((p) => p.status === (status as PlanStatus));
      }

      plans.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );

      res.json(plans);
    } catch (error) {
      console.error("Get plans error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.get(
  "/:id",
  authenticateToken,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const plans = db.getPlans();
      const plan = plans.find((p) => p.id === id);
      const userId = req.userId!;
      const userRole = req.userRole;

      if (!plan) {
        res.status(404).json({ error: "方案不存在" });
        return;
      }

      if (userRole === "student" && plan.studentId !== userId) {
        res.status(403).json({ error: "无权查看此方案" });
        return;
      }

      res.json(plan);
    } catch (error) {
      console.error("Get plan error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.post(
  "/:id/review",
  authenticateToken,
  requireRole("advisor", "admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { action, feedback }: PlanReviewRequest = req.body;
      const userId = req.userId!;
      const users = db.getUsers();
      const user = users.find((u) => u.id === userId);

      if (!user) {
        res.status(404).json({ error: "用户不存在" });
        return;
      }

      if (!action || !feedback) {
        res.status(400).json({ error: "请填写审核结果和意见" });
        return;
      }

      const plans = db.getPlans();
      const planIndex = plans.findIndex((p) => p.id === id);

      if (planIndex === -1) {
        res.status(404).json({ error: "方案不存在" });
        return;
      }

      const newStatus: PlanStatus =
        action === "approve" ? "approved" : "needs_revision";
      const now = new Date().toISOString();

      plans[planIndex] = {
        ...plans[planIndex],
        status: newStatus,
        advisorId: userId,
        advisorFeedback: feedback,
        reviewedAt: now,
        updatedAt: now,
      };

      db.setPlans(plans);

      const reviewRecords = db.getReviewRecords();
      const newReview: ReviewRecord = {
        id: `REVIEW_${Date.now()}`,
        planId: id,
        advisorId: userId,
        advisorName: user.name,
        action,
        feedback,
        createdAt: now,
      };
      reviewRecords.push(newReview);
      db.setReviewRecords(reviewRecords);

      RecommendationEngine.updateAdvisorPreference(
        userId,
        plans[planIndex].selectedProjects,
        action,
        feedback,
      );

      res.json({ success: true, newStatus });
    } catch (error) {
      console.error("Review plan error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.get(
  "/:id/reviews",
  authenticateToken,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const reviewRecords = db.getReviewRecords();
      const planReviews = reviewRecords.filter((r) => r.planId === id);
      planReviews.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

      res.json(planReviews);
    } catch (error) {
      console.error("Get reviews error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

export default router;
