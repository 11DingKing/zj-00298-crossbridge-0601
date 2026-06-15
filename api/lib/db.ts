import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import type {
  User,
  InterdisciplinaryProject,
  StudentPlan,
  ReviewRecord,
  StudentMajorInfo,
  Course,
  StudentPreference,
  AdvisorPreference,
  RecommendationAdoptionRecord,
} from "../../shared/types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, "..", "data");

const DB_FILES = {
  users: path.join(DATA_DIR, "users.json"),
  passwords: path.join(DATA_DIR, "passwords.json"),
  projects: path.join(DATA_DIR, "projects.json"),
  plans: path.join(DATA_DIR, "plans.json"),
  reviewRecords: path.join(DATA_DIR, "reviewRecords.json"),
  majorInfo: path.join(DATA_DIR, "majorInfo.json"),
  tokens: path.join(DATA_DIR, "tokens.json"),
  studentPreferences: path.join(DATA_DIR, "studentPreferences.json"),
  advisorPreferences: path.join(DATA_DIR, "advisorPreferences.json"),
  recommendationAdoptions: path.join(DATA_DIR, "recommendationAdoptions.json"),
};

interface PasswordRecord {
  userId: string;
  password: string;
}

interface TokenRecord {
  token: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
}

function readFile<T>(filePath: string, defaultValue: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      return defaultValue;
    }
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data) as T;
  } catch {
    return defaultValue;
  }
}

function writeFile<T>(filePath: string, data: T): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Write file error:", error);
    throw error;
  }
}

const DEFAULT_USERS: User[] = [
  {
    id: "U1",
    username: "student1",
    name: "张明",
    role: "student",
    department: "信息科学与工程学院",
  },
  {
    id: "U2",
    username: "student2",
    name: "李华",
    role: "student",
    department: "经济学院",
  },
  {
    id: "U3",
    username: "advisor1",
    name: "王教授",
    role: "advisor",
    department: "信息科学与工程学院",
  },
  {
    id: "U4",
    username: "advisor2",
    name: "刘教授",
    role: "advisor",
    department: "经济学院",
  },
  {
    id: "U5",
    username: "admin1",
    name: "管理员",
    role: "admin",
    department: "教务处",
  },
];

const DEFAULT_PASSWORDS: PasswordRecord[] = [
  { userId: "U1", password: "123456" },
  { userId: "U2", password: "123456" },
  { userId: "U3", password: "123456" },
  { userId: "U4", password: "123456" },
  { userId: "U5", password: "123456" },
];

const SAMPLE_COURSES: Course[] = [
  {
    id: "C1",
    code: "CS101",
    name: "高等数学",
    credits: 4,
    semester: 1,
    dayOfWeek: 1,
    timeSlot: "08:00-09:40",
    department: "数学学院",
  },
  {
    id: "C2",
    code: "CS102",
    name: "线性代数",
    credits: 3,
    semester: 1,
    dayOfWeek: 3,
    timeSlot: "10:00-11:40",
    department: "数学学院",
  },
  {
    id: "C3",
    code: "CS201",
    name: "程序设计基础",
    credits: 4,
    semester: 2,
    dayOfWeek: 2,
    timeSlot: "08:00-09:40",
    department: "信息学院",
  },
  {
    id: "C4",
    code: "CS202",
    name: "数据结构",
    credits: 4,
    semester: 3,
    dayOfWeek: 1,
    timeSlot: "14:00-15:40",
    department: "信息学院",
  },
  {
    id: "C5",
    code: "CS301",
    name: "计算机组成原理",
    credits: 4,
    semester: 4,
    dayOfWeek: 3,
    timeSlot: "14:00-15:40",
    department: "信息学院",
  },
  {
    id: "C6",
    code: "CS302",
    name: "操作系统",
    credits: 4,
    semester: 4,
    dayOfWeek: 5,
    timeSlot: "10:00-11:40",
    department: "信息学院",
  },
  {
    id: "C7",
    code: "FIN101",
    name: "微观经济学",
    credits: 4,
    semester: 5,
    dayOfWeek: 1,
    timeSlot: "08:00-09:40",
    department: "经济学院",
  },
  {
    id: "C8",
    code: "FIN102",
    name: "宏观经济学",
    credits: 4,
    semester: 5,
    dayOfWeek: 3,
    timeSlot: "10:00-11:40",
    department: "经济学院",
  },
  {
    id: "C9",
    code: "FIN201",
    name: "货币银行学",
    credits: 3,
    semester: 5,
    dayOfWeek: 2,
    timeSlot: "14:00-15:40",
    department: "经济学院",
  },
  {
    id: "C10",
    code: "AI101",
    name: "机器学习基础",
    credits: 4,
    semester: 5,
    dayOfWeek: 2,
    timeSlot: "08:00-09:40",
    department: "人工智能学院",
  },
  {
    id: "C11",
    code: "AI102",
    name: "深度学习",
    credits: 4,
    semester: 5,
    dayOfWeek: 4,
    timeSlot: "14:00-15:40",
    department: "人工智能学院",
  },
  {
    id: "C12",
    code: "ENT101",
    name: "创新思维与方法",
    credits: 2,
    semester: 5,
    dayOfWeek: 5,
    timeSlot: "14:00-15:40",
    department: "创业学院",
  },
  {
    id: "C13",
    code: "ENT102",
    name: "商业模式设计",
    credits: 2,
    semester: 5,
    dayOfWeek: 6,
    timeSlot: "08:00-09:40",
    department: "创业学院",
  },
  {
    id: "C14",
    code: "FIN202",
    name: "金融工程",
    credits: 4,
    semester: 6,
    dayOfWeek: 1,
    timeSlot: "10:00-11:40",
    department: "经济学院",
  },
  {
    id: "C15",
    code: "FIN301",
    name: "投资学",
    credits: 3,
    semester: 6,
    dayOfWeek: 3,
    timeSlot: "14:00-15:40",
    department: "经济学院",
  },
  {
    id: "C16",
    code: "AI201",
    name: "计算机视觉",
    credits: 4,
    semester: 6,
    dayOfWeek: 2,
    timeSlot: "10:00-11:40",
    department: "人工智能学院",
  },
  {
    id: "C17",
    code: "AI202",
    name: "自然语言处理",
    credits: 4,
    semester: 6,
    dayOfWeek: 4,
    timeSlot: "10:00-11:40",
    department: "人工智能学院",
  },
  {
    id: "C18",
    code: "ENT201",
    name: "创业融资与资本",
    credits: 2,
    semester: 6,
    dayOfWeek: 5,
    timeSlot: "10:00-11:40",
    department: "创业学院",
  },
];

const MAJOR_REQUIRED_COURSES: Course[] = [
  {
    id: "M1",
    code: "CS401",
    name: "计算机网络",
    credits: 4,
    semester: 5,
    dayOfWeek: 1,
    timeSlot: "10:00-11:40",
    department: "信息学院",
  },
  {
    id: "M2",
    code: "CS402",
    name: "数据库系统",
    credits: 4,
    semester: 5,
    dayOfWeek: 2,
    timeSlot: "14:00-15:40",
    department: "信息学院",
  },
  {
    id: "M3",
    code: "CS403",
    name: "软件工程",
    credits: 3,
    semester: 5,
    dayOfWeek: 4,
    timeSlot: "08:00-09:40",
    department: "信息学院",
  },
  {
    id: "M4",
    code: "CS501",
    name: "编译原理",
    credits: 4,
    semester: 6,
    dayOfWeek: 1,
    timeSlot: "14:00-15:40",
    department: "信息学院",
  },
  {
    id: "M5",
    code: "CS502",
    name: "算法设计与分析",
    credits: 4,
    semester: 6,
    dayOfWeek: 3,
    timeSlot: "10:00-11:40",
    department: "信息学院",
  },
];

const DEFAULT_PROJECTS: InterdisciplinaryProject[] = [
  {
    id: "P1",
    type: "double_degree",
    name: "金融学双学位",
    department: "经济学院",
    totalCredits: 60,
    enrolledCount: 156,
    description:
      "培养具有计算机背景的复合型金融人才，掌握经济金融理论与量化分析能力",
    conflictingCourses: ["C7", "C9"],
    requiredCourses: SAMPLE_COURSES.filter((c) =>
      ["C7", "C8", "C9", "C14", "C15"].includes(c.id),
    ),
    electiveCourses: [],
  },
  {
    id: "P2",
    type: "double_degree",
    name: "法学双学位",
    department: "法学院",
    totalCredits: 55,
    enrolledCount: 89,
    description:
      "培养懂技术懂法律的复合型人才，适合从事知识产权、科技法务等领域",
    conflictingCourses: [],
    requiredCourses: [
      {
        id: "L101",
        code: "LAW101",
        name: "法理学",
        credits: 3,
        semester: 5,
        dayOfWeek: 1,
        timeSlot: "14:00-15:40",
        department: "法学院",
      },
      {
        id: "L102",
        code: "LAW102",
        name: "民法总论",
        credits: 4,
        semester: 5,
        dayOfWeek: 4,
        timeSlot: "08:00-09:40",
        department: "法学院",
      },
      {
        id: "L201",
        code: "LAW201",
        name: "知识产权法",
        credits: 3,
        semester: 6,
        dayOfWeek: 2,
        timeSlot: "14:00-15:40",
        department: "法学院",
      },
    ],
    electiveCourses: [],
  },
  {
    id: "P3",
    type: "minor",
    name: "人工智能辅修",
    department: "人工智能学院",
    totalCredits: 30,
    enrolledCount: 234,
    description: "掌握AI核心技术，包括机器学习、深度学习、计算机视觉等方向",
    conflictingCourses: ["C11"],
    requiredCourses: SAMPLE_COURSES.filter((c) =>
      ["C10", "C11", "C16", "C17"].includes(c.id),
    ),
    electiveCourses: [],
  },
  {
    id: "P4",
    type: "minor",
    name: "数字媒体辅修",
    department: "设计学院",
    totalCredits: 28,
    enrolledCount: 167,
    description: "培养界面设计、交互设计、数字内容创作能力",
    conflictingCourses: [],
    requiredCourses: [
      {
        id: "DM101",
        code: "DM101",
        name: "设计思维",
        credits: 2,
        semester: 5,
        dayOfWeek: 3,
        timeSlot: "14:00-15:40",
        department: "设计学院",
      },
      {
        id: "DM102",
        code: "DM102",
        name: "视觉设计基础",
        credits: 3,
        semester: 5,
        dayOfWeek: 6,
        timeSlot: "14:00-15:40",
        department: "设计学院",
      },
      {
        id: "DM201",
        code: "DM201",
        name: "交互设计",
        credits: 3,
        semester: 6,
        dayOfWeek: 1,
        timeSlot: "10:00-11:40",
        department: "设计学院",
      },
    ],
    electiveCourses: [],
  },
  {
    id: "P5",
    type: "micro_major",
    name: "创新创业微专业",
    department: "创业学院",
    totalCredits: 18,
    enrolledCount: 412,
    description: "提升创新思维与创业实践能力，学习商业模型、融资、团队管理",
    conflictingCourses: [],
    requiredCourses: SAMPLE_COURSES.filter((c) =>
      ["C12", "C13", "C18"].includes(c.id),
    ),
    electiveCourses: [],
  },
  {
    id: "P6",
    type: "micro_major",
    name: "数据分析微专业",
    department: "统计学院",
    totalCredits: 16,
    enrolledCount: 289,
    description: "掌握数据采集、清洗、分析、可视化全流程技能",
    conflictingCourses: [],
    requiredCourses: [
      {
        id: "DA101",
        code: "DA101",
        name: "数据分析基础",
        credits: 2,
        semester: 5,
        dayOfWeek: 4,
        timeSlot: "10:00-11:40",
        department: "统计学院",
      },
      {
        id: "DA102",
        code: "DA102",
        name: "数据可视化",
        credits: 2,
        semester: 5,
        dayOfWeek: 5,
        timeSlot: "08:00-09:40",
        department: "统计学院",
      },
      {
        id: "DA201",
        code: "DA201",
        name: "Python数据分析",
        credits: 3,
        semester: 6,
        dayOfWeek: 3,
        timeSlot: "08:00-09:40",
        department: "统计学院",
      },
    ],
    electiveCourses: [],
  },
];

const DEFAULT_MAJOR_INFO: Record<string, StudentMajorInfo> = {
  U1: {
    studentId: "S2021001",
    majorName: "计算机科学与技术",
    department: "信息科学与工程学院",
    totalRequiredCredits: 140,
    completedCredits: 85,
    currentSemester: 5,
    maxCreditsPerSemester: 25,
    completedCourses: SAMPLE_COURSES.filter((c) =>
      ["C1", "C2", "C3", "C4", "C5", "C6"].includes(c.id),
    ),
  },
  U2: {
    studentId: "S2021002",
    majorName: "经济学",
    department: "经济学院",
    totalRequiredCredits: 135,
    completedCredits: 78,
    currentSemester: 5,
    maxCreditsPerSemester: 25,
    completedCourses: SAMPLE_COURSES.filter((c) =>
      ["C1", "C2", "C7", "C8"].includes(c.id),
    ),
  },
};

const DEFAULT_PLANS: StudentPlan[] = [
  {
    id: "PLAN1",
    studentId: "U1",
    studentName: "张明",
    majorInfo: DEFAULT_MAJOR_INFO["U1"],
    selectedProjects: ["P1", "P5"],
    totalCredits: 85 + 60 + 18,
    estimatedSemesterCredits: { 5: 15, 6: 14 },
    detectedConflicts: {
      timeConflicts: [],
      duplicateCourses: [],
      creditOverload: [],
      totalWarnings: 0,
    },
    status: "approved",
    advisorId: "U3",
    advisorFeedback:
      "规划合理，金融与计算机结合方向很好，建议第5学期可以适当减少1门课。",
    createdAt: "2026-01-10T10:00:00Z",
    updatedAt: "2026-01-15T14:30:00Z",
    submittedAt: "2026-01-12T09:00:00Z",
    reviewedAt: "2026-01-15T14:30:00Z",
    version: 2,
  },
  {
    id: "PLAN2",
    studentId: "U2",
    studentName: "李华",
    majorInfo: DEFAULT_MAJOR_INFO["U2"],
    selectedProjects: ["P3"],
    totalCredits: 78 + 30,
    estimatedSemesterCredits: { 5: 12, 6: 10 },
    detectedConflicts: {
      timeConflicts: [],
      duplicateCourses: [],
      creditOverload: [],
      totalWarnings: 0,
    },
    status: "pending",
    createdAt: "2026-06-10T11:00:00Z",
    updatedAt: "2026-06-10T11:00:00Z",
    submittedAt: "2026-06-10T11:00:00Z",
    version: 1,
  },
];

const DEFAULT_REVIEW_RECORDS: ReviewRecord[] = [
  {
    id: "R1",
    planId: "PLAN1",
    advisorId: "U3",
    advisorName: "王教授",
    action: "request_revision",
    feedback: "第5学期课程安排过满，建议调整。",
    createdAt: "2026-01-13T10:00:00Z",
  },
  {
    id: "R2",
    planId: "PLAN1",
    advisorId: "U3",
    advisorName: "王教授",
    action: "approve",
    feedback: "调整后方案合理，通过。",
    createdAt: "2026-01-15T14:30:00Z",
  },
];

const DEFAULT_STUDENT_PREFERENCES: StudentPreference[] = [
  {
    studentId: "U1",
    interests: ["finance", "ai", "data"],
    maxAdditionalCredits: 80,
    preferredSemesters: [5, 6],
    avoidWeekends: false,
    preferredProjectTypes: ["double_degree", "micro_major"],
    updatedAt: "2026-06-10T08:00:00Z",
  },
];

const DEFAULT_ADVISOR_PREFERENCES: AdvisorPreference[] = [
  {
    id: "AP1",
    advisorId: "U3",
    advisorName: "王教授",
    department: "信息科学与工程学院",
    preferredProjectCombinations: [
      {
        projectIds: ["P1", "P5"],
        approvalCount: 12,
        rejectionCount: 2,
        avgFeedbackScore: 4.5,
      },
      {
        projectIds: ["P3", "P6"],
        approvalCount: 8,
        rejectionCount: 1,
        avgFeedbackScore: 4.2,
      },
    ],
    preferredProjectTypes: [
      { type: "double_degree", approvalCount: 15, rejectionCount: 3 },
      { type: "minor", approvalCount: 20, rejectionCount: 5 },
      { type: "micro_major", approvalCount: 30, rejectionCount: 2 },
    ],
    commonRejectionReasons: [
      "学期学分超载",
      "课程时间冲突",
      "与主修方向不匹配",
    ],
    lastUpdated: "2026-06-10T08:00:00Z",
  },
  {
    id: "AP2",
    advisorId: "U4",
    advisorName: "刘教授",
    department: "经济学院",
    preferredProjectCombinations: [
      {
        projectIds: ["P3", "P6"],
        approvalCount: 15,
        rejectionCount: 1,
        avgFeedbackScore: 4.8,
      },
    ],
    preferredProjectTypes: [
      { type: "double_degree", approvalCount: 25, rejectionCount: 2 },
      { type: "minor", approvalCount: 18, rejectionCount: 3 },
      { type: "micro_major", approvalCount: 22, rejectionCount: 1 },
    ],
    commonRejectionReasons: ["课程难度过大", "职业规划不清晰"],
    lastUpdated: "2026-06-10T08:00:00Z",
  },
];

const DEFAULT_RECOMMENDATION_ADOPTIONS: RecommendationAdoptionRecord[] = [
  {
    id: "ADOPT1",
    studentId: "U1",
    recommendationId: "REC1",
    recommendedProjectIds: ["P1", "P5"],
    finalProjectIds: ["P1", "P5"],
    status: "adopted",
    planId: "PLAN1",
    createdAt: "2026-01-12T09:00:00Z",
  },
  {
    id: "ADOPT2",
    studentId: "U2",
    recommendationId: "REC2",
    recommendedProjectIds: ["P3", "P6"],
    finalProjectIds: ["P3"],
    status: "modified",
    modificationDetails: "学生希望减少学分负担，移除了数据分析微专业",
    planId: "PLAN2",
    createdAt: "2026-06-10T11:00:00Z",
  },
];

function initializeDB(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILES.users)) {
    writeFile(DB_FILES.users, DEFAULT_USERS);
  }
  if (!fs.existsSync(DB_FILES.passwords)) {
    writeFile(DB_FILES.passwords, DEFAULT_PASSWORDS);
  }
  if (!fs.existsSync(DB_FILES.projects)) {
    writeFile(DB_FILES.projects, DEFAULT_PROJECTS);
  }
  if (!fs.existsSync(DB_FILES.plans)) {
    writeFile(DB_FILES.plans, DEFAULT_PLANS);
  }
  if (!fs.existsSync(DB_FILES.reviewRecords)) {
    writeFile(DB_FILES.reviewRecords, DEFAULT_REVIEW_RECORDS);
  }
  if (!fs.existsSync(DB_FILES.majorInfo)) {
    writeFile(DB_FILES.majorInfo, DEFAULT_MAJOR_INFO);
  }
  if (!fs.existsSync(DB_FILES.tokens)) {
    writeFile(DB_FILES.tokens, []);
  }
  if (!fs.existsSync(DB_FILES.studentPreferences)) {
    writeFile(DB_FILES.studentPreferences, DEFAULT_STUDENT_PREFERENCES);
  }
  if (!fs.existsSync(DB_FILES.advisorPreferences)) {
    writeFile(DB_FILES.advisorPreferences, DEFAULT_ADVISOR_PREFERENCES);
  }
  if (!fs.existsSync(DB_FILES.recommendationAdoptions)) {
    writeFile(
      DB_FILES.recommendationAdoptions,
      DEFAULT_RECOMMENDATION_ADOPTIONS,
    );
  }
}

initializeDB();

export const db = {
  getUsers: (): User[] => readFile<User[]>(DB_FILES.users, []),
  setUsers: (users: User[]) => writeFile(DB_FILES.users, users),
  getPasswords: (): PasswordRecord[] =>
    readFile<PasswordRecord[]>(DB_FILES.passwords, []),
  setPasswords: (passwords: PasswordRecord[]) =>
    writeFile(DB_FILES.passwords, passwords),
  getProjects: (): InterdisciplinaryProject[] =>
    readFile<InterdisciplinaryProject[]>(DB_FILES.projects, []),
  setProjects: (projects: InterdisciplinaryProject[]) =>
    writeFile(DB_FILES.projects, projects),
  getPlans: (): StudentPlan[] => readFile<StudentPlan[]>(DB_FILES.plans, []),
  setPlans: (plans: StudentPlan[]) => writeFile(DB_FILES.plans, plans),
  getReviewRecords: (): ReviewRecord[] =>
    readFile<ReviewRecord[]>(DB_FILES.reviewRecords, []),
  setReviewRecords: (records: ReviewRecord[]) =>
    writeFile(DB_FILES.reviewRecords, records),
  getMajorInfo: (): Record<string, StudentMajorInfo> =>
    readFile<Record<string, StudentMajorInfo>>(DB_FILES.majorInfo, {}),
  setMajorInfo: (info: Record<string, StudentMajorInfo>) =>
    writeFile(DB_FILES.majorInfo, info),
  getTokens: (): TokenRecord[] => readFile<TokenRecord[]>(DB_FILES.tokens, []),
  setTokens: (tokens: TokenRecord[]) => writeFile(DB_FILES.tokens, tokens),
  getRequiredCourses: (): Course[] => MAJOR_REQUIRED_COURSES,
  getStudentPreferences: (): StudentPreference[] =>
    readFile<StudentPreference[]>(DB_FILES.studentPreferences, []),
  setStudentPreferences: (prefs: StudentPreference[]) =>
    writeFile(DB_FILES.studentPreferences, prefs),
  getAdvisorPreferences: (): AdvisorPreference[] =>
    readFile<AdvisorPreference[]>(DB_FILES.advisorPreferences, []),
  setAdvisorPreferences: (prefs: AdvisorPreference[]) =>
    writeFile(DB_FILES.advisorPreferences, prefs),
  getRecommendationAdoptions: (): RecommendationAdoptionRecord[] =>
    readFile<RecommendationAdoptionRecord[]>(
      DB_FILES.recommendationAdoptions,
      [],
    ),
  setRecommendationAdoptions: (records: RecommendationAdoptionRecord[]) =>
    writeFile(DB_FILES.recommendationAdoptions, records),
};

export type { PasswordRecord, TokenRecord };
