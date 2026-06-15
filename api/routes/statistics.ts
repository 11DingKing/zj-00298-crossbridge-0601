import { Router, type Response } from "express";
import { db } from "../lib/db.js";
import {
  authenticateToken,
  requireRole,
  type AuthRequest,
} from "../middleware/auth.js";
import type {
  StatisticsData,
  ProjectType,
  StudentPlan,
} from "../../shared/types";
import { PROJECT_TYPE_NAMES } from "../../shared/types";

const router = Router();

router.get(
  "/",
  authenticateToken,
  requireRole("admin", "advisor"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const plans = db.getPlans();
      const projects = db.getProjects();

      const submittedPlans = plans.filter((p) => p.status !== "draft");

      const byProjectType = (
        ["double_degree", "minor", "micro_major"] as ProjectType[]
      ).map((type) => {
        const typeProjects = projects.filter((p) => p.type === type);
        const typeProjectIds = typeProjects.map((p) => p.id);

        const typePlans = submittedPlans.filter((p) =>
          p.selectedProjects.some((id) => typeProjectIds.includes(id)),
        );

        const totalEnrolled = typePlans.length;
        const avgCredits =
          typePlans.length > 0
            ? Math.round(
                (typePlans.reduce((sum, p) => sum + p.totalCredits, 0) /
                  typePlans.length) *
                  10,
              ) / 10
            : 0;
        const approvedCount = typePlans.filter(
          (p) => p.status === "approved",
        ).length;
        const approvalRate =
          typePlans.length > 0
            ? Math.round((approvedCount / typePlans.length) * 100) / 100
            : 0;
        const pendingCount = typePlans.filter(
          (p) => p.status === "pending",
        ).length;

        return {
          type,
          typeName: PROJECT_TYPE_NAMES[type],
          totalEnrolled,
          avgCredits,
          approvalRate,
          pendingCount,
        };
      });

      const semesterTrend = [
        { semester: "2025秋", doubleDegree: 0, minor: 0, microMajor: 0 },
        { semester: "2026春", doubleDegree: 0, minor: 0, microMajor: 0 },
        { semester: "2026秋", doubleDegree: 0, minor: 0, microMajor: 0 },
        { semester: "2027春", doubleDegree: 0, minor: 0, microMajor: 0 },
      ];

      submittedPlans.forEach((plan) => {
        plan.selectedProjects.forEach((projId) => {
          const project = projects.find((p) => p.id === projId);
          if (project) {
            if (project.type === "double_degree") {
              semesterTrend[2].doubleDegree++;
            } else if (project.type === "minor") {
              semesterTrend[2].minor++;
            } else {
              semesterTrend[2].microMajor++;
            }
          }
        });
      });

      const creditRanges = [
        { range: "< 15学分", min: 0, max: 15, count: 0 },
        { range: "15-30学分", min: 15, max: 30, count: 0 },
        { range: "30-50学分", min: 30, max: 50, count: 0 },
        { range: "50-70学分", min: 50, max: 70, count: 0 },
        { range: "> 70学分", min: 70, max: Infinity, count: 0 },
      ];

      submittedPlans.forEach((plan) => {
        const additionalCredits =
          plan.totalCredits - plan.majorInfo.completedCredits;
        for (const range of creditRanges) {
          if (additionalCredits >= range.min && additionalCredits < range.max) {
            range.count++;
            break;
          }
        }
      });

      const creditDistribution = creditRanges.map(({ range, count }) => ({
        range,
        count,
      }));

      const departmentMap = new Map<
        string,
        { total: number; approved: number }
      >();
      submittedPlans.forEach((plan) => {
        const dept = plan.majorInfo.department;
        if (!departmentMap.has(dept)) {
          departmentMap.set(dept, { total: 0, approved: 0 });
        }
        const stats = departmentMap.get(dept)!;
        stats.total++;
        if (plan.status === "approved") {
          stats.approved++;
        }
      });

      const departmentStats = Array.from(departmentMap.entries()).map(
        ([department, stats]) => ({
          department,
          totalPlans: stats.total,
          approved: stats.approved,
          approvalRate:
            stats.total > 0
              ? Math.round((stats.approved / stats.total) * 100) / 100
              : 0,
        }),
      );

      const collegeMap = new Map<
        string,
        {
          doubleDegreeCount: number;
          minorCount: number;
          microMajorCount: number;
          totalCredits: number;
          planCount: number;
          approved: number;
        }
      >();

      submittedPlans.forEach((plan) => {
        const college = plan.majorInfo.department;
        if (!collegeMap.has(college)) {
          collegeMap.set(college, {
            doubleDegreeCount: 0,
            minorCount: 0,
            microMajorCount: 0,
            totalCredits: 0,
            planCount: 0,
            approved: 0,
          });
        }
        const stats = collegeMap.get(college)!;
        stats.planCount++;
        stats.totalCredits +=
          plan.totalCredits - plan.majorInfo.completedCredits;
        if (plan.status === "approved") {
          stats.approved++;
        }

        plan.selectedProjects.forEach((projId) => {
          const project = projects.find((p) => p.id === projId);
          if (project) {
            if (project.type === "double_degree") stats.doubleDegreeCount++;
            else if (project.type === "minor") stats.minorCount++;
            else stats.microMajorCount++;
          }
        });
      });

      const byCollege = Array.from(collegeMap.entries()).map(
        ([college, stats]) => ({
          college,
          doubleDegreeCount: stats.doubleDegreeCount,
          minorCount: stats.minorCount,
          microMajorCount: stats.microMajorCount,
          avgCredits:
            stats.planCount > 0
              ? Math.round((stats.totalCredits / stats.planCount) * 10) / 10
              : 0,
          approvalRate:
            stats.planCount > 0
              ? Math.round((stats.approved / stats.planCount) * 100) / 100
              : 0,
        }),
      );

      const statistics: StatisticsData = {
        byProjectType,
        semesterTrend,
        creditDistribution,
        departmentStats,
        byCollege,
      };

      res.json(statistics);
    } catch (error) {
      console.error("Get statistics error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.get(
  "/export",
  authenticateToken,
  requireRole("admin"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { format } = req.query;
      const plans = db.getPlans();

      if (format === "csv") {
        const headers = [
          "方案ID",
          "学生姓名",
          "学院",
          "专业",
          "状态",
          "总学分",
          "提交时间",
          "审核时间",
        ];
        const rows = plans.map((p) => [
          p.id,
          p.studentName,
          p.majorInfo.department,
          p.majorInfo.majorName,
          p.status,
          p.totalCredits.toString(),
          p.submittedAt || "",
          p.reviewedAt || "",
        ]);

        const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join(
          "\n",
        );
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="statistics.csv"',
        );
        res.send("\uFEFF" + csv);
      } else {
        res.setHeader("Content-Type", "application/json");
        res.setHeader(
          "Content-Disposition",
          'attachment; filename="statistics.json"',
        );
        res.json(plans);
      }
    } catch (error) {
      console.error("Export statistics error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

export default router;
