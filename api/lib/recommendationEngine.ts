import type {
  InterdisciplinaryProject,
  StudentMajorInfo,
  StudentPreference,
  RecommendedPlan,
  RecommendationScore,
  ConflictRiskLevel,
  RecommendationSource,
  AdvisorPreference,
  StudentPlan,
  ConflictReport,
  ProjectType,
  InterestDirection,
} from "../../shared/types";
import {
  PROJECT_INTEREST_MAPPING,
  PROJECT_TYPE_NAMES,
} from "../../shared/types";
import { PlanCalculator } from "./planCalculator.js";
import { db } from "./db.js";

interface CombinationCandidate {
  projectIds: string[];
  projects: InterdisciplinaryProject[];
}

export class RecommendationEngine {
  static generateRecommendations(
    majorInfo: StudentMajorInfo,
    preferences: Omit<StudentPreference, "studentId" | "updatedAt">,
    projects: InterdisciplinaryProject[],
    excludeProjectIds: string[] = [],
    maxRecommendations: number = 5,
  ): {
    recommendations: RecommendedPlan[];
    totalCandidates: number;
    filtersApplied: string[];
  } {
    const filtersApplied: string[] = [];
    const availableProjects = projects.filter(
      (p) => !excludeProjectIds.includes(p.id),
    );

    if (preferences.preferredProjectTypes) {
      filtersApplied.push(`偏好类型: ${preferences.preferredProjectTypes.map(t => PROJECT_TYPE_NAMES[t]).join(", ")}`);
    }
    if (preferences.maxAdditionalCredits) {
      filtersApplied.push(`额外学分上限: ${preferences.maxAdditionalCredits}学分`);
    }
    if (preferences.avoidWeekends) {
      filtersApplied.push("避开周末课程");
    }
    if (preferences.interests.length > 0) {
      filtersApplied.push(`兴趣方向: ${preferences.interests.length}个`);
    }

    const candidates = this.generateCombinations(
      availableProjects,
      preferences,
    );

    const advisorPreferences = db.getAdvisorPreferences();
    const allPlans = db.getPlans();

    const scoredCandidates = candidates.map((candidate) =>
      this.scoreCombination(
        candidate,
        majorInfo,
        preferences,
        projects,
        advisorPreferences,
        allPlans,
      ),
    );

    scoredCandidates.sort(
      (a, b) => b.score.totalScore - a.score.totalScore,
    );

    const uniqueCandidates = this.deduplicateRecommendations(
      scoredCandidates,
    );

    const recommendations = uniqueCandidates
      .slice(0, maxRecommendations)
      .map((candidate, index) => ({
        ...candidate,
        rank: index + 1,
        id: `REC_${Date.now()}_${index}`,
      }));

    return {
      recommendations,
      totalCandidates: candidates.length,
      filtersApplied,
    };
  }

  private static generateCombinations(
    projects: InterdisciplinaryProject[],
    preferences: Omit<StudentPreference, "studentId" | "updatedAt">,
  ): CombinationCandidate[] {
    const candidates: CombinationCandidate[] = [];
    const n = projects.length;

    const filteredProjects = this.filterProjectsByPreferences(
      projects,
      preferences,
    );

    for (let i = 1; i < 1 << filteredProjects.length; i++) {
      const combination: InterdisciplinaryProject[] = [];
      let hasDoubleDegree = false;

      for (let j = 0; j < filteredProjects.length; j++) {
        if (i & (1 << j)) {
          const project = filteredProjects[j];
          if (project.type === "double_degree") {
            if (hasDoubleDegree) continue;
            hasDoubleDegree = true;
          }
          combination.push(project);
        }
      }

      if (combination.length === 0) continue;
      if (combination.length > 3) continue;

      const totalCredits = combination.reduce(
        (sum, p) => sum + p.totalCredits,
        0,
      );

      if (
        preferences.maxAdditionalCredits &&
        totalCredits > preferences.maxAdditionalCredits
      ) {
        continue;
      }

      const typeCount: Record<ProjectType, number> = {
        double_degree: 0,
        minor: 0,
        micro_major: 0,
      };
      combination.forEach((p) => typeCount[p.type]++);

      if (typeCount.double_degree > 1) continue;

      candidates.push({
        projectIds: combination.map((p) => p.id),
        projects: combination,
      });
    }

    return candidates;
  }

  private static filterProjectsByPreferences(
    projects: InterdisciplinaryProject[],
    preferences: Omit<StudentPreference, "studentId" | "updatedAt">,
  ): InterdisciplinaryProject[] {
    let filtered = [...projects];

    if (preferences.preferredProjectTypes) {
      filtered = filtered.filter((p) =>
        preferences.preferredProjectTypes!.includes(p.type),
      );
    }

    if (preferences.avoidWeekends) {
      filtered = filtered.filter((p) => {
        const hasWeekendCourse = [...p.requiredCourses, ...p.electiveCourses].some(
          (c) => c.dayOfWeek >= 6,
        );
        return !hasWeekendCourse;
      });
    }

    return filtered;
  }

  private static scoreCombination(
    candidate: CombinationCandidate,
    majorInfo: StudentMajorInfo,
    preferences: Omit<StudentPreference, "studentId" | "updatedAt">,
    allProjects: InterdisciplinaryProject[],
    advisorPreferences: AdvisorPreference[],
    allPlans: StudentPlan[],
  ): RecommendedPlan {
    const projects = candidate.projects;
    const projectIds = candidate.projectIds;

    const calculation = PlanCalculator.calculate(
      projectIds,
      allProjects,
      majorInfo,
    );

    const additionalCredits = calculation.totalCredits - majorInfo.completedCredits;
    const maxSemesterCredits = Math.max(
      ...Object.values(calculation.estimatedSemesterCredits),
      0,
    );
    const estimatedCompletionSemester = this.calculateEstimatedCompletionSemester(
      calculation.estimatedSemesterCredits,
      majorInfo.currentSemester,
    );

    const conflictRiskLevel = this.calculateConflictRiskLevel(
      calculation.conflicts,
      maxSemesterCredits,
      majorInfo.maxCreditsPerSemester,
    );

    const score = this.calculateScore(
      calculation,
      additionalCredits,
      maxSemesterCredits,
      majorInfo,
      preferences,
      projects,
      advisorPreferences,
      allPlans,
    );

    const sources = this.determineRecommendationSources(
      score,
      preferences,
      projects,
    );

    const reasons = this.generateRecommendationReasons(
      score,
      projects,
      calculation.conflicts,
      additionalCredits,
      majorInfo,
      preferences,
    );

    const advisorApprovalRate = this.calculateAdvisorApprovalRate(
      projectIds,
      allPlans,
    );

    const similarStudentCount = this.countSimilarStudents(
      projectIds,
      allPlans,
      majorInfo.department,
    );

    return {
      id: "",
      rank: 0,
      projectIds,
      projectNames: projects.map((p) => p.name),
      projectTypes: projects.map((p) => p.type),
      totalCredits: calculation.totalCredits,
      additionalCredits,
      estimatedCompletionSemester,
      conflictRiskLevel,
      conflicts: calculation.conflicts,
      estimatedSemesterCredits: calculation.estimatedSemesterCredits,
      maxSemesterCredits,
      score,
      sources,
      reasons,
      advisorApprovalRate,
      similarStudentCount,
    };
  }

  private static calculateScore(
    calculation: ReturnType<typeof PlanCalculator.calculate>,
    additionalCredits: number,
    maxSemesterCredits: number,
    majorInfo: StudentMajorInfo,
    preferences: Omit<StudentPreference, "studentId" | "updatedAt">,
    projects: InterdisciplinaryProject[],
    advisorPreferences: AdvisorPreference[],
    allPlans: StudentPlan[],
  ): RecommendationScore {
    const weights = {
      credit: 0.25,
      conflict: 0.25,
      interest: 0.2,
      advisorPreference: 0.15,
      timeDistribution: 0.15,
    };

    const creditScore = this.calculateCreditScore(
      additionalCredits,
      maxSemesterCredits,
      majorInfo.maxCreditsPerSemester,
      preferences.maxAdditionalCredits,
    );

    const conflictScore = this.calculateConflictScore(calculation.conflicts);

    const interestScore = this.calculateInterestScore(
      projects,
      preferences.interests,
    );

    const advisorPreferenceScore = this.calculateAdvisorPreferenceScore(
      projects.map((p) => p.id),
      advisorPreferences,
      allPlans,
    );

    const timeDistributionScore = this.calculateTimeDistributionScore(
      calculation.estimatedSemesterCredits,
      majorInfo.maxCreditsPerSemester,
      preferences.preferredSemesters,
    );

    const totalScore =
      creditScore * weights.credit +
      conflictScore * weights.conflict +
      interestScore * weights.interest +
      advisorPreferenceScore * weights.advisorPreference +
      timeDistributionScore * weights.timeDistribution;

    return {
      totalScore: Math.round(totalScore * 100) / 100,
      creditScore: Math.round(creditScore * 100) / 100,
      conflictScore: Math.round(conflictScore * 100) / 100,
      interestScore: Math.round(interestScore * 100) / 100,
      advisorPreferenceScore: Math.round(advisorPreferenceScore * 100) / 100,
      timeDistributionScore: Math.round(timeDistributionScore * 100) / 100,
    };
  }

  private static calculateCreditScore(
    additionalCredits: number,
    maxSemesterCredits: number,
    maxCreditsPerSemester: number,
    maxAdditionalCredits?: number,
  ): number {
    let score = 100;

    const creditTarget = maxAdditionalCredits || 60;
    if (additionalCredits > creditTarget) {
      const excessRatio = (additionalCredits - creditTarget) / creditTarget;
      score -= Math.min(excessRatio * 50, 40);
    }

    if (maxSemesterCredits > maxCreditsPerSemester) {
      const overload = maxSemesterCredits - maxCreditsPerSemester;
      score -= overload * 5;
    }

    return Math.max(0, score);
  }

  private static calculateConflictScore(conflicts: ConflictReport): number {
    if (conflicts.totalWarnings === 0) return 100;

    let score = 100;
    score -= conflicts.creditOverload.length * 25;
    score -= conflicts.timeConflicts.length * 20;
    score -= conflicts.duplicateCourses.length * 15;

    return Math.max(0, score);
  }

  private static calculateInterestScore(
    projects: InterdisciplinaryProject[],
    interests: InterestDirection[],
  ): number {
    if (interests.length === 0) return 70;

    let matchedInterests = new Set<InterestDirection>();
    projects.forEach((project) => {
      const projectInterests = PROJECT_INTEREST_MAPPING[project.id] || [];
      projectInterests.forEach((interest) => {
        if (interests.includes(interest)) {
          matchedInterests.add(interest);
        }
      });
    });

    const matchRatio = matchedInterests.size / interests.length;
    return 50 + matchRatio * 50;
  }

  private static calculateAdvisorPreferenceScore(
    projectIds: string[],
    advisorPreferences: AdvisorPreference[],
    allPlans: StudentPlan[],
  ): number {
    const sortedIds = [...projectIds].sort();
    const combinationKey = sortedIds.join(",");

    let maxApprovalRate = 0;
    advisorPreferences.forEach((advisor) => {
      advisor.preferredProjectCombinations.forEach((combo) => {
        const comboKey = [...combo.projectIds].sort().join(",");
        if (comboKey === combinationKey) {
          const total = combo.approvalCount + combo.rejectionCount;
          if (total > 0) {
            const approvalRate = combo.approvalCount / total;
            maxApprovalRate = Math.max(maxApprovalRate, approvalRate);
          }
        }
      });
    });

    if (maxApprovalRate > 0) {
      return 50 + maxApprovalRate * 50;
    }

    const plansWithSameProjects = allPlans.filter(
      (p) =>
        p.selectedProjects.length === projectIds.length &&
        p.selectedProjects.every((id) => projectIds.includes(id)),
    );

    if (plansWithSameProjects.length > 0) {
      const approvedCount = plansWithSameProjects.filter(
        (p) => p.status === "approved",
      ).length;
      const approvalRate = approvedCount / plansWithSameProjects.length;
      return 40 + approvalRate * 60;
    }

    return 60;
  }

  private static calculateTimeDistributionScore(
    semesterCredits: Record<number, number>,
    maxCreditsPerSemester: number,
    preferredSemesters?: number[],
  ): number {
    const semesters = Object.keys(semesterCredits).map(Number);
    if (semesters.length === 0) return 100;

    const credits = Object.values(semesterCredits);
    const avgCredits = credits.reduce((a, b) => a + b, 0) / credits.length;

    let varianceSum = 0;
    credits.forEach((c) => {
      varianceSum += Math.pow(c - avgCredits, 2);
    });
    const variance = varianceSum / credits.length;
    const stdDev = Math.sqrt(variance);

    const distributionScore = Math.max(0, 100 - stdDev * 10);

    let preferenceScore = 100;
    if (preferredSemesters && preferredSemesters.length > 0) {
      const nonPreferredCredits = semesters
        .filter((s) => !preferredSemesters.includes(s))
        .reduce((sum, s) => sum + semesterCredits[s], 0);
      const totalCredits = credits.reduce((a, b) => a + b, 0);
      if (totalCredits > 0) {
        preferenceScore =
          100 - (nonPreferredCredits / totalCredits) * 30;
      }
    }

    return (distributionScore + preferenceScore) / 2;
  }

  private static calculateConflictRiskLevel(
    conflicts: ConflictReport,
    maxSemesterCredits: number,
    maxCreditsPerSemester: number,
  ): ConflictRiskLevel {
    if (conflicts.totalWarnings === 0 && maxSemesterCredits <= maxCreditsPerSemester * 0.8) {
      return "low";
    }

    if (
      conflicts.creditOverload.length > 0 ||
      conflicts.timeConflicts.length >= 2 ||
      maxSemesterCredits > maxCreditsPerSemester
    ) {
      return "high";
    }

    return "medium";
  }

  private static calculateEstimatedCompletionSemester(
    semesterCredits: Record<number, number>,
    currentSemester: number,
  ): number {
    const semesters = Object.keys(semesterCredits).map(Number);
    if (semesters.length === 0) return currentSemester;
    return Math.max(...semesters);
  }

  private static determineRecommendationSources(
    score: RecommendationScore,
    preferences: Omit<StudentPreference, "studentId" | "updatedAt">,
    projects: InterdisciplinaryProject[],
  ): RecommendationSource[] {
    const sources: RecommendationSource[] = [];

    if (score.interestScore >= 70 && preferences.interests.length > 0) {
      sources.push("interest_match");
    }

    if (score.advisorPreferenceScore >= 75) {
      sources.push("advisor_preference");
    }

    if (score.creditScore >= 80 && score.conflictScore >= 80) {
      sources.push("system");
    }

    if (projects.some((p) => p.enrolledCount > 200)) {
      sources.push("popular");
    }

    return sources.length > 0 ? sources : ["system"];
  }

  private static generateRecommendationReasons(
    score: RecommendationScore,
    projects: InterdisciplinaryProject[],
    conflicts: ConflictReport,
    additionalCredits: number,
    majorInfo: StudentMajorInfo,
    preferences: Omit<StudentPreference, "studentId" | "updatedAt">,
  ): string[] {
    const reasons: string[] = [];

    if (score.interestScore >= 80) {
      reasons.push("与你的兴趣方向高度匹配");
    } else if (score.interestScore >= 60) {
      reasons.push("部分符合你的兴趣方向");
    }

    if (conflicts.totalWarnings === 0) {
      reasons.push("课程安排无冲突，规划合理");
    }

    if (score.creditScore >= 80) {
      reasons.push(`额外需修${additionalCredits}学分，负担适中`);
    } else if (score.creditScore >= 60) {
      reasons.push(`需修${additionalCredits}学分，建议合理安排时间`);
    }

    if (score.advisorPreferenceScore >= 80) {
      reasons.push("该组合在导师审核中通过率较高");
    }

    const popularProjects = projects.filter((p) => p.enrolledCount > 200);
    if (popularProjects.length > 0) {
      reasons.push(`包含热门项目：${popularProjects.map((p) => p.name).join("、")}`);
    }

    if (score.timeDistributionScore >= 80) {
      reasons.push("各学期学分分布均衡");
    }

    const typeNames = projects.map((p) => PROJECT_TYPE_NAMES[p.type]);
    const uniqueTypes = [...new Set(typeNames)];
    reasons.push(`组合类型：${uniqueTypes.join("+")}`);

    return reasons.slice(0, 5);
  }

  private static calculateAdvisorApprovalRate(
    projectIds: string[],
    allPlans: StudentPlan[],
  ): number {
    const plansWithSameProjects = allPlans.filter(
      (p) =>
        p.selectedProjects.length === projectIds.length &&
        p.selectedProjects.every((id) => projectIds.includes(id)) &&
        p.status !== "draft",
    );

    if (plansWithSameProjects.length === 0) return 0.75;

    const approvedCount = plansWithSameProjects.filter(
      (p) => p.status === "approved",
    ).length;

    return Math.round((approvedCount / plansWithSameProjects.length) * 100) / 100;
  }

  private static countSimilarStudents(
    projectIds: string[],
    allPlans: StudentPlan[],
    department: string,
  ): number {
    return allPlans.filter(
      (p) =>
        p.majorInfo.department === department &&
        p.selectedProjects.length === projectIds.length &&
        p.selectedProjects.every((id) => projectIds.includes(id)) &&
        p.status !== "draft",
    ).length;
  }

  private static deduplicateRecommendations(
    recommendations: RecommendedPlan[],
  ): RecommendedPlan[] {
    const seen = new Set<string>();
    return recommendations.filter((rec) => {
      const key = [...rec.projectIds].sort().join(",");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  static updateAdvisorPreference(
    advisorId: string,
    projectIds: string[],
    action: "approve" | "request_revision",
    feedback: string,
  ): void {
    const advisorPrefs = db.getAdvisorPreferences();
    const users = db.getUsers();
    const advisor = users.find((u) => u.id === advisorId);

    if (!advisor) return;

    let pref = advisorPrefs.find((p) => p.advisorId === advisorId);

    if (!pref) {
      pref = {
        id: `AP_${Date.now()}`,
        advisorId,
        advisorName: advisor.name,
        department: advisor.department,
        preferredProjectCombinations: [],
        preferredProjectTypes: [
          { type: "double_degree", approvalCount: 0, rejectionCount: 0 },
          { type: "minor", approvalCount: 0, rejectionCount: 0 },
          { type: "micro_major", approvalCount: 0, rejectionCount: 0 },
        ],
        commonRejectionReasons: [],
        lastUpdated: new Date().toISOString(),
      };
      advisorPrefs.push(pref);
    }

    const sortedIds = [...projectIds].sort();
    const comboKey = sortedIds.join(",");

    let combo = pref.preferredProjectCombinations.find(
      (c) => [...c.projectIds].sort().join(",") === comboKey,
    );

    if (!combo) {
      combo = {
        projectIds: sortedIds,
        approvalCount: 0,
        rejectionCount: 0,
        avgFeedbackScore: 0,
      };
      pref.preferredProjectCombinations.push(combo);
    }

    if (action === "approve") {
      combo.approvalCount++;
    } else {
      combo.rejectionCount++;
      if (feedback && !pref.commonRejectionReasons.includes(feedback)) {
        if (pref.commonRejectionReasons.length < 10) {
          pref.commonRejectionReasons.push(feedback);
        }
      }
    }

    const projects = db.getProjects();
    projectIds.forEach((id) => {
      const project = projects.find((p) => p.id === id);
      if (project) {
        const typePref = pref!.preferredProjectTypes.find(
          (t) => t.type === project.type,
        );
        if (typePref) {
          if (action === "approve") {
            typePref.approvalCount++;
          } else {
            typePref.rejectionCount++;
          }
        }
      }
    });

    pref.lastUpdated = new Date().toISOString();
    db.setAdvisorPreferences(advisorPrefs);
  }

  static recordAdoption(
    studentId: string,
    recommendationId: string,
    recommendedProjectIds: string[],
    finalProjectIds: string[],
    planId?: string,
    modificationDetails?: string,
  ): void {
    const adoptions = db.getRecommendationAdoptions();

    const recommendedSorted = [...recommendedProjectIds].sort();
    const finalSorted = [...finalProjectIds].sort();

    let status: "adopted" | "modified" | "rejected";
    if (recommendedSorted.join(",") === finalSorted.join(",")) {
      status = "adopted";
    } else if (finalProjectIds.length === 0) {
      status = "rejected";
    } else {
      status = "modified";
    }

    const record = {
      id: `ADOPT_${Date.now()}`,
      studentId,
      recommendationId,
      recommendedProjectIds: recommendedSorted,
      finalProjectIds: finalSorted,
      status,
      modificationDetails,
      planId,
      createdAt: new Date().toISOString(),
    };

    adoptions.push(record);
    db.setRecommendationAdoptions(adoptions);
  }
}
