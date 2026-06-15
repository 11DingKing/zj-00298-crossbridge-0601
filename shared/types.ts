export type ProjectType = 'double_degree' | 'minor' | 'micro_major';
export type PlanStatus = 'draft' | 'pending' | 'needs_revision' | 'approved';
export type UserRole = 'student' | 'advisor' | 'admin';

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
  action: 'approve' | 'request_revision';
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
  action: 'approve' | 'request_revision';
  feedback: string;
}

export const PROJECT_TYPE_NAMES: Record<ProjectType, string> = {
  double_degree: '双学位',
  minor: '辅修',
  micro_major: '微专业'
};

export const PLAN_STATUS_NAMES: Record<PlanStatus, string> = {
  draft: '草拟',
  pending: '待审',
  needs_revision: '需调整',
  approved: '已通过'
};

export const PLAN_STATUS_COLORS: Record<PlanStatus, string> = {
  draft: '#6b7280',
  pending: '#f59e0b',
  needs_revision: '#ef4444',
  approved: '#10b981'
};

export const DAY_OF_WEEK_NAMES: Record<number, string> = {
  1: '周一',
  2: '周二',
  3: '周三',
  4: '周四',
  5: '周五',
  6: '周六',
  7: '周日'
};
