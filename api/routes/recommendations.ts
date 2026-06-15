import { Router, type Response } from "express";
import { db } from "../lib/db.js";
import { RecommendationEngine } from "../lib/recommendationEngine.js";
import {
  authenticateToken,
  requireRole,
  type AuthRequest,
} from "../middleware/auth.js";
import type {
  RecommendationRequest,
  RecommendationResponse,
  StudentPreference,
  RecommendationStatistics,
  InterestDirection,
  ProjectType,
} from "../../shared/types";
import {
  PROJECT_TYPE_NAMES,
  INTEREST_DIRECTION_NAMES,
  PROJECT_INTEREST_MAPPING,
} from "../../shared/types";

const router = Router();

router.post(
  "/",
  authenticateToken,
  requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const {
        majorInfo,
        preferences,
        excludeProjectIds,
        maxRecommendations,
      }: RecommendationRequest = req.body;

      if (!majorInfo || !preferences) {
        res.status(400).json({ error: "缺少必要参数" });
        return;
      }

      const projects = db.getProjects();
      const result = RecommendationEngine.generateRecommendations(
        majorInfo,
        preferences,
        projects,
        excludeProjectIds,
        maxRecommendations || 5,
      );

      const response: RecommendationResponse = {
        recommendations: result.recommendations,
        generatedAt: new Date().toISOString(),
        totalCandidates: result.totalCandidates,
        filtersApplied: result.filtersApplied,
      };

      res.json(response);
    } catch (error) {
      console.error("Generate recommendations error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.get(
  "/preferences",
  authenticateToken,
  requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId!;
      const preferences = db.getStudentPreferences();
      const userPref = preferences.find((p) => p.studentId === userId);

      if (userPref) {
        res.json(userPref);
      } else {
        res.json({
          studentId: userId,
          interests: [] as InterestDirection[],
          updatedAt: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error("Get preferences error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.put(
  "/preferences",
  authenticateToken,
  requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId!;
      const preferencesData = req.body;

      const preferences = db.getStudentPreferences();
      const existingIndex = preferences.findIndex(
        (p) => p.studentId === userId,
      );

      const newPref: StudentPreference = {
        ...preferencesData,
        studentId: userId,
        updatedAt: new Date().toISOString(),
      };

      if (existingIndex >= 0) {
        preferences[existingIndex] = newPref;
      } else {
        preferences.push(newPref);
      }

      db.setStudentPreferences(preferences);
      res.json({ success: true, preferences: newPref });
    } catch (error) {
      console.error("Update preferences error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.post(
  "/adopt",
  authenticateToken,
  requireRole("student"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = req.userId!;
      const {
        recommendationId,
        recommendedProjectIds,
        finalProjectIds,
        planId,
        modificationDetails,
      } = req.body;

      if (!recommendationId || !recommendedProjectIds || !finalProjectIds) {
        res.status(400).json({ error: "缺少必要参数" });
        return;
      }

      RecommendationEngine.recordAdoption(
        userId,
        recommendationId,
        recommendedProjectIds,
        finalProjectIds,
        planId,
        modificationDetails,
      );

      res.json({ success: true });
    } catch (error) {
      console.error("Record adoption error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.get(
  "/statistics",
  authenticateToken,
  requireRole("admin", "advisor"),
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const adoptions = db.getRecommendationAdoptions();
      const allPlans = db.getPlans();

      const totalRecommendations = adoptions.length;

      const adoptedCount = adoptions.filter((a) => a.status === "adopted").length;
      const modifiedCount = adoptions.filter((a) => a.status === "modified").length;
      const rejectedCount = adoptions.filter((a) => a.status === "rejected").length;

      const adoptionRate = totalRecommendations > 0 ? adoptedCount / totalRecommendations : 0;
      const modificationRate = totalRecommendations > 0 ? modifiedCount / totalRecommendations : 0;
      const rejectionRate = totalRecommendations > 0 ? rejectedCount / totalRecommendations : 0;

      const studentIds = new Set(adoptions.map((a) => a.studentId));
      const avgRecommendationsPerStudent = studentIds.size > 0
        ? totalRecommendations / studentIds.size
        : 0;

      const interestStats: Map<InterestDirection, { recommendationCount: number; adoptionCount: number }> = new Map();
      const projectTypeStats: Map<ProjectType, { recommendationCount: number; adoptionCount: number }> = new Map();
      const combinationStats: Map<string, { count: number; adoptedCount: number; totalScore: number }> = new Map();
      const interestDistribution: Map<InterestDirection, number> = new Map();

      let totalScore = 0;
      let scoredAdoptions = 0;

      const projects = db.getProjects();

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
              projectTypeStats.set(project.type, { recommendationCount: 0, adoptionCount: 0 });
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
            stats.count > 0 ? Math.round((stats.totalScore / stats.count) * 10) / 10 : 0,
        }))
        .sort((a, b) => b.recommendationCount - a.recommendationCount)
        .slice(0, 10);

      const avgScore = scoredAdoptions > 0 ? totalScore / scoredAdoptions : 0;

      const byInterestDirection = (Object.keys(INTEREST_DIRECTION_NAMES) as InterestDirection[]).map(
        (interest) => {
          const stats = interestStats.get(interest) || { recommendationCount: 0, adoptionCount: 0 };
          return {
            interest,
            interestName: INTEREST_DIRECTION_NAMES[interest],
            recommendationCount: stats.recommendationCount,
            adoptionCount: stats.adoptionCount,
            adoptionRate:
              stats.recommendationCount > 0
                ? Math.round((stats.adoptionCount / stats.recommendationCount) * 100) / 100
                : 0,
          };
        },
      );

      const byProjectType = (Object.keys(PROJECT_TYPE_NAMES) as ProjectType[]).map(
        (type) => {
          const stats = projectTypeStats.get(type) || { recommendationCount: 0, adoptionCount: 0 };
          return {
            type,
            typeName: PROJECT_TYPE_NAMES[type],
            recommendationCount: stats.recommendationCount,
            adoptionCount: stats.adoptionCount,
            adoptionRate:
              stats.recommendationCount > 0
                ? Math.round((stats.adoptionCount / stats.recommendationCount) * 100) / 100
                : 0,
          };
        },
      );

      const adoptionTrendMap: Map<string, { total: number; adopted: number; modified: number; rejected: number }> = new Map();

      adoptions.forEach((adoption) => {
        const date = new Date(adoption.createdAt).toISOString().split("T")[0];
        if (!adoptionTrendMap.has(date)) {
          adoptionTrendMap.set(date, { total: 0, adopted: 0, modified: 0, rejected: 0 });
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

      const statistics: RecommendationStatistics = {
        totalRecommendationsGenerated: totalRecommendations,
        totalRecommendations,
        adoptedCount,
        modifiedCount,
        rejectedCount,
        adoptionRate: Math.round(adoptionRate * 100) / 100,
        modificationRate: Math.round(modificationRate * 100) / 100,
        rejectionRate: Math.round(rejectionRate * 100) / 100,
        avgRecommendationsPerStudent: Math.round(avgRecommendationsPerStudent * 10) / 10,
        avgScore: Math.round(avgScore * 10) / 10,
        interestDistribution: interestDistributionList,
        byInterestDirection,
        byProjectType,
        topCombinations,
        adoptionTrend,
      };

      res.json(statistics);
    } catch (error) {
      console.error("Get recommendation statistics error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

export default router;
