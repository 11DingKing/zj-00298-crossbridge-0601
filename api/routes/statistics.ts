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
  RecommendationStatistics,
  InterestDirection,
  RecommendationAdoptionRecord,
  InterdisciplinaryProject,
} from "../../shared/types";
import {
  PROJECT_TYPE_NAMES,
  INTEREST_DIRECTION_NAMES,
  PROJECT_INTEREST_MAPPING,
} from "../../shared/types";

const router = Router();

router.get(
  "/",
  authenticateToken,
  requireRole("admin", "advisor"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const plans = db.getPlans();
      const projects = db.getProjects();
      const adoptions = db.getRecommendationAdoptions();

      const submittedPlans = plans.filter((p) => p.status !== "draft");

      const recommendationStats = calculateRecommendationStatistics(
        adoptions,
        projects,
      );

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

      const statistics: StatisticsData & {
        recommendationStats: RecommendationStatistics;
      } = {
        byProjectType,
        semesterTrend,
        creditDistribution,
        departmentStats,
        byCollege,
        recommendationStats,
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

function calculateRecommendationStatistics(
  adoptions: RecommendationAdoptionRecord[],
  projects: InterdisciplinaryProject[],
): RecommendationStatistics {
  const totalRecommendations = adoptions.length;

  const adoptedCount = adoptions.filter((a) => a.status === "adopted").length;
  const modifiedCount = adoptions.filter((a) => a.status === "modified").length;
  const rejectedCount = adoptions.filter((a) => a.status === "rejected").length;

  const adoptionRate =
    totalRecommendations > 0 ? adoptedCount / totalRecommendations : 0;
  const modificationRate =
    totalRecommendations > 0 ? modifiedCount / totalRecommendations : 0;
  const rejectionRate =
    totalRecommendations > 0 ? rejectedCount / totalRecommendations : 0;

  const studentIds = new Set(adoptions.map((a) => a.studentId));
  const avgRecommendationsPerStudent =
    studentIds.size > 0 ? totalRecommendations / studentIds.size : 0;

  const interestStats: Map<
    InterestDirection,
    { recommendationCount: number; adoptionCount: number }
  > = new Map();
  const projectTypeStats: Map<
    ProjectType,
    { recommendationCount: number; adoptionCount: number }
  > = new Map();
  const combinationStats: Map<
    string,
    { count: number; adoptedCount: number; totalScore: number }
  > = new Map();
  const interestDistribution: Map<InterestDirection, number> = new Map();

  let totalScore = 0;
  let scoredAdoptions = 0;

  adoptions.forEach((adoption) => {
    const key = [...adoption.recommendedProjectIds].sort().join(",");
    if (!combinationStats.has(key)) {
      combinationStats.set(key, { count: 0, adoptedCount: 0, totalScore: 0 });
    }
    const combStats = combinationStats.get(key)!;
    combStats.count++;
    if (adoption.status === "adopted") {
      combStats.adoptedCount++;
    }

    adoption.finalProjectIds.forEach((projId) => {
      const project = projects.find((p) => p.id === projId);
      if (project) {
        if (!projectTypeStats.has(project.type)) {
          projectTypeStats.set(project.type, {
            recommendationCount: 0,
            adoptionCount: 0,
          });
        }
        const stats = projectTypeStats.get(project.type)!;
        stats.recommendationCount++;
        if (adoption.status === "adopted") {
          stats.adoptionCount++;
        }

        const mappedInterests = PROJECT_INTEREST_MAPPING[project.id] || [];
        mappedInterests.forEach((interest) => {
          interestDistribution.set(
            interest,
            (interestDistribution.get(interest) || 0) + 1,
          );
        });
      }
    });
  });

  const interestDistributionList = (
    Object.keys(INTEREST_DIRECTION_NAMES) as InterestDirection[]
  )
    .map((interest) => ({
      interest,
      interestName: INTEREST_DIRECTION_NAMES[interest],
      count: interestDistribution.get(interest) || 0,
    }))
    .filter((d) => d.count > 0)
    .sort((a, b) => b.count - a.count);

  const topCombinations = Array.from(combinationStats.entries())
    .map(([key, stats]) => ({
      combination: key.split(",").map((id) => {
        const project = projects.find((p) => p.id === id);
        return project?.name || id;
      }),
      recommendationCount: stats.count,
      adoptionRate: stats.count > 0 ? stats.adoptedCount / stats.count : 0,
      avgScore:
        stats.count > 0
          ? Math.round((stats.totalScore / stats.count) * 10) / 10
          : 0,
    }))
    .sort((a, b) => b.recommendationCount - a.recommendationCount)
    .slice(0, 10);

  const byInterestDirection = (
    Object.keys(INTEREST_DIRECTION_NAMES) as InterestDirection[]
  ).map((interest) => {
    const stats = interestStats.get(interest) || {
      recommendationCount: 0,
      adoptionCount: 0,
    };
    return {
      interest,
      interestName: INTEREST_DIRECTION_NAMES[interest],
      recommendationCount: stats.recommendationCount,
      adoptionCount: stats.adoptionCount,
      adoptionRate:
        stats.recommendationCount > 0
          ? Math.round(
              (stats.adoptionCount / stats.recommendationCount) * 100,
            ) / 100
          : 0,
    };
  });

  const byProjectType = (Object.keys(PROJECT_TYPE_NAMES) as ProjectType[]).map(
    (type) => {
      const stats = projectTypeStats.get(type) || {
        recommendationCount: 0,
        adoptionCount: 0,
      };
      return {
        type,
        typeName: PROJECT_TYPE_NAMES[type],
        recommendationCount: stats.recommendationCount,
        adoptionCount: stats.adoptionCount,
        adoptionRate:
          stats.recommendationCount > 0
            ? Math.round(
                (stats.adoptionCount / stats.recommendationCount) * 100,
              ) / 100
            : 0,
      };
    },
  );

  const adoptionTrendMap: Map<
    string,
    { total: number; adopted: number; modified: number; rejected: number }
  > = new Map();

  adoptions.forEach((adoption) => {
    const date = new Date(adoption.createdAt).toISOString().split("T")[0];
    if (!adoptionTrendMap.has(date)) {
      adoptionTrendMap.set(date, {
        total: 0,
        adopted: 0,
        modified: 0,
        rejected: 0,
      });
    }
    const dayStats = adoptionTrendMap.get(date)!;
    dayStats.total++;
    if (adoption.status === "adopted") dayStats.adopted++;
    else if (adoption.status === "modified") dayStats.modified++;
    else if (adoption.status === "rejected") dayStats.rejected++;
  });

  const adoptionTrend = Array.from(adoptionTrendMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, stats]) => ({
      date,
      ...stats,
    }));

  const avgScore = scoredAdoptions > 0 ? totalScore / scoredAdoptions : 0;

  return {
    totalRecommendationsGenerated: totalRecommendations,
    totalRecommendations,
    adoptedCount,
    modifiedCount,
    rejectedCount,
    adoptionRate: Math.round(adoptionRate * 100) / 100,
    modificationRate: Math.round(modificationRate * 100) / 100,
    rejectionRate: Math.round(rejectionRate * 100) / 100,
    avgRecommendationsPerStudent:
      Math.round(avgRecommendationsPerStudent * 10) / 10,
    avgScore: Math.round(avgScore * 10) / 10,
    interestDistribution: interestDistributionList,
    byInterestDirection,
    byProjectType,
    topCombinations,
    adoptionTrend,
  };
}

export default router;
