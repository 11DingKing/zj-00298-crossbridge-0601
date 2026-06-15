export type ProjectType = "double_degree" | "minor" | "micro_major";
export type PlanStatus = "draft" | "pending" | "needs_revision" | "approved";
export type UserRole = "student" | "advisor" | "admin";
export type InterestDirection =
  | "finance"
  | "ai"
  | "law"
  | "design"
  | "data"
  | "entrepreneurship"
  | "academia"
  | "industry";
export type ConflictRiskLevel = "low" | "medium" | "high";
export type RecommendationSource =
  | "system"
  | "advisor_preference"
  | "popular"
  | "interest_match";
export type RecommendationAdoptStatus = "adopted" | "modified" | "rejected";

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: number;
  dayOfWeek: number;
  timeSlot: string;
  department: string;
}

export interface InterdisciplinaryProject {
  id: string;
  type: ProjectType;
  name: string;
  department: string;
  totalCredits: number;
  requiredCourses: Course[];
  electiveCourses: Course[];
  conflictingCourses: string[];
  description: string;
  enrolledCount: number;
}

export interface StudentMajorInfo {
  studentId: string;
  majorName: string;
  department: string;
  totalRequiredCredits: number;
  completedCredits: number;
  completedCourses: Course[];
  currentSemester: number;
  maxCreditsPerSemester: number;
}

export interface TimeConflict {
  course1: Course;
  course2: Course;
  semester: number;
  dayOfWeek: number;
  timeSlot: string;
}

export interface CreditOverload {
  semester: number;
  plannedCredits: number;
  maxCredits: number;
  exceededBy: number;
}

export interface ConflictReport {
  timeConflicts: TimeConflict[];
  duplicateCourses: string[];
  creditOverload: CreditOverload[];
  totalWarnings: number;
}

export interface StudentPlan {
  id: string;
  studentId: string;
  studentName: string;
  majorInfo: StudentMajorInfo;
  selectedProjects: string[];
  totalCredits: number;
  estimatedSemesterCredits: Record<number, number>;
  detectedConflicts: ConflictReport;
  status: PlanStatus;
  advisorId?: string;
  advisorFeedback?: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  reviewedAt?: string;
  version: number;
}

export interface ReviewRecord {
  id: string;
  planId: string;
  advisorId: string;
  advisorName: string;
  action: "approve" | "request_revision";
  feedback: string;
  createdAt: string;
}

export interface StatisticsData {
  byProjectType: {
    type: ProjectType;
    typeName: string;
    totalEnrolled: number;
    avgCredits: number;
    approvalRate: number;
    pendingCount: number;
  }[];
  semesterTrend: {
    semester: string;
    doubleDegree: number;
    minor: number;
    microMajor: number;
  }[];
  creditDistribution: {
    range: string;
    count: number;
  }[];
  departmentStats: {
    department: string;
    totalPlans: number;
    approved: number;
    approvalRate: number;
  }[];
  byCollege: {
    college: string;
    doubleDegreeCount: number;
    minorCount: number;
    microMajorCount: number;
    avgCredits: number;
    approvalRate: number;
  }[];
}

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  department: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  userInfo: User;
}

export interface PlanCalculationRequest {
  projectIds: string[];
  majorInfo: StudentMajorInfo;
}

export interface PlanCalculationResponse {
  totalCredits: number;
  conflicts: ConflictReport;
  estimatedSemesterCredits: Record<number, number>;
}

export interface PlanReviewRequest {
  action: "approve" | "request_revision";
  feedback: string;
}

export const PROJECT_TYPE_NAMES: Record<ProjectType, string> = {
  double_degree: "双学位",
  minor: "辅修",
  micro_major: "微专业",
};

export const PLAN_STATUS_NAMES: Record<PlanStatus, string> = {
  draft: "草拟",
  pending: "待审",
  needs_revision: "需调整",
  approved: "已通过",
};

export const PLAN_STATUS_COLORS: Record<PlanStatus, string> = {
  draft: "#6b7280",
  pending: "#f59e0b",
  needs_revision: "#ef4444",
  approved: "#10b981",
};

export const DAY_OF_WEEK_NAMES: Record<number, string> = {
  1: "周一",
  2: "周二",
  3: "周三",
  4: "周四",
  5: "周五",
  6: "周六",
  7: "周日",
};

export const INTEREST_DIRECTION_NAMES: Record<InterestDirection, string> = {
  finance: "金融经济",
  ai: "人工智能",
  law: "法律法务",
  design: "设计创意",
  data: "数据分析",
  entrepreneurship: "创新创业",
  academia: "学术研究",
  industry: "产业实践",
};

export const PROJECT_INTEREST_MAPPING: Record<string, InterestDirection[]> = {
  P1: ["finance", "industry"],
  P2: ["law", "academia"],
  P3: ["ai", "data", "industry"],
  P4: ["design", "industry"],
  P5: ["entrepreneurship", "industry"],
  P6: ["data", "finance", "industry"],
};

export const CONFLICT_RISK_LEVEL_NAMES: Record<ConflictRiskLevel, string> = {
  low: "低风险",
  medium: "中风险",
  high: "高风险",
};

export const CONFLICT_RISK_COLORS: Record<ConflictRiskLevel, string> = {
  low: "#10b981",
  medium: "#f59e0b",
  high: "#ef4444",
};

export const ADOPT_STATUS_NAMES: Record<RecommendationAdoptStatus, string> = {
  adopted: "完全采纳",
  modified: "修改后采纳",
  rejected: "未采纳",
};

export interface StudentPreference {
  studentId: string;
  interests: InterestDirection[];
  maxAdditionalCredits?: number;
  preferredSemesters?: number[];
  avoidWeekends?: boolean;
  preferredProjectTypes?: ProjectType[];
  updatedAt: string;
}

export interface RecommendationScore {
  totalScore: number;
  creditScore: number;
  conflictScore: number;
  interestScore: number;
  advisorPreferenceScore: number;
  timeDistributionScore: number;
}

export interface RecommendedPlan {
  id: string;
  rank: number;
  projectIds: string[];
  projectNames: string[];
  projectTypes: ProjectType[];
  totalCredits: number;
  additionalCredits: number;
  estimatedCompletionSemester: number;
  conflictRiskLevel: ConflictRiskLevel;
  conflicts: ConflictReport;
  estimatedSemesterCredits: Record<number, number>;
  maxSemesterCredits: number;
  score: RecommendationScore;
  sources: RecommendationSource[];
  reasons: string[];
  advisorApprovalRate: number;
  similarStudentCount: number;
}

export interface RecommendationRequest {
  majorInfo: StudentMajorInfo;
  preferences: Omit<StudentPreference, "studentId" | "updatedAt">;
  excludeProjectIds?: string[];
  maxRecommendations?: number;
}

export interface RecommendationResponse {
  recommendations: RecommendedPlan[];
  generatedAt: string;
  totalCandidates: number;
  filtersApplied: string[];
}

export interface AdvisorPreference {
  id: string;
  advisorId: string;
  advisorName: string;
  department: string;
  preferredProjectCombinations: {
    projectIds: string[];
    approvalCount: number;
    rejectionCount: number;
    avgFeedbackScore: number;
  }[];
  preferredProjectTypes: {
    type: ProjectType;
    approvalCount: number;
    rejectionCount: number;
  }[];
  commonRejectionReasons: string[];
  lastUpdated: string;
}

export interface RecommendationAdoptionRecord {
  id: string;
  studentId: string;
  recommendationId: string;
  recommendedProjectIds: string[];
  finalProjectIds: string[];
  status: RecommendationAdoptStatus;
  modificationDetails?: string;
  planId?: string;
  createdAt: string;
}

export interface AdvisorReviewPreferenceUpdate {
  advisorId: string;
  planId: string;
  projectIds: string[];
  action: "approve" | "request_revision";
  feedback: string;
}

export interface RecommendationStatistics {
  totalRecommendationsGenerated: number;
  totalRecommendations: number;
  adoptedCount: number;
  modifiedCount: number;
  rejectedCount: number;
  adoptionRate: number;
  modificationRate: number;
  rejectionRate: number;
  avgRecommendationsPerStudent: number;
  avgScore: number;
  interestDistribution: {
    interest: InterestDirection;
    interestName: string;
    count: number;
  }[];
  byInterestDirection: {
    interest: InterestDirection;
    interestName: string;
    recommendationCount: number;
    adoptionCount: number;
    adoptionRate: number;
  }[];
  byProjectType: {
    type: ProjectType;
    typeName: string;
    recommendationCount: number;
    adoptionCount: number;
    adoptionRate: number;
  }[];
  topCombinations: {
    combination: string[];
    recommendationCount: number;
    adoptionRate: number;
    avgScore: number;
  }[];
  adoptionTrend: {
    date: string;
    total: number;
    adopted: number;
    modified: number;
    rejected: number;
  }[];
}

declare module "./types" {
  interface StatisticsData {
    recommendationStats?: RecommendationStatistics;
  }
}
