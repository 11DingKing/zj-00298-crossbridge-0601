import type {
  Course,
  InterdisciplinaryProject,
  StudentMajorInfo,
  StudentPlan,
  User,
  ReviewRecord,
  StatisticsData
} from '../../shared/types';

export const sampleCourses: Course[] = [
  { id: 'C1', code: 'CS101', name: '高等数学', credits: 4, semester: 1, dayOfWeek: 1, timeSlot: '08:00-09:40', department: '数学学院' },
  { id: 'C2', code: 'CS102', name: '线性代数', credits: 3, semester: 1, dayOfWeek: 3, timeSlot: '10:00-11:40', department: '数学学院' },
  { id: 'C3', code: 'CS201', name: '程序设计基础', credits: 4, semester: 2, dayOfWeek: 2, timeSlot: '08:00-09:40', department: '信息学院' },
  { id: 'C4', code: 'CS202', name: '数据结构', credits: 4, semester: 3, dayOfWeek: 1, timeSlot: '14:00-15:40', department: '信息学院' },
  { id: 'C5', code: 'CS301', name: '计算机组成原理', credits: 4, semester: 4, dayOfWeek: 3, timeSlot: '14:00-15:40', department: '信息学院' },
  { id: 'C6', code: 'CS302', name: '操作系统', credits: 4, semester: 4, dayOfWeek: 5, timeSlot: '10:00-11:40', department: '信息学院' },
  { id: 'C7', code: 'FIN101', name: '微观经济学', credits: 4, semester: 5, dayOfWeek: 1, timeSlot: '08:00-09:40', department: '经济学院' },
  { id: 'C8', code: 'FIN102', name: '宏观经济学', credits: 4, semester: 5, dayOfWeek: 3, timeSlot: '10:00-11:40', department: '经济学院' },
  { id: 'C9', code: 'FIN201', name: '货币银行学', credits: 3, semester: 5, dayOfWeek: 2, timeSlot: '14:00-15:40', department: '经济学院' },
  { id: 'C10', code: 'AI101', name: '机器学习基础', credits: 4, semester: 5, dayOfWeek: 2, timeSlot: '08:00-09:40', department: '人工智能学院' },
  { id: 'C11', code: 'AI102', name: '深度学习', credits: 4, semester: 5, dayOfWeek: 4, timeSlot: '14:00-15:40', department: '人工智能学院' },
  { id: 'C12', code: 'ENT101', name: '创新思维与方法', credits: 2, semester: 5, dayOfWeek: 5, timeSlot: '14:00-15:40', department: '创业学院' },
  { id: 'C13', code: 'ENT102', name: '商业模式设计', credits: 2, semester: 5, dayOfWeek: 6, timeSlot: '08:00-09:40', department: '创业学院' },
  { id: 'C14', code: 'FIN202', name: '金融工程', credits: 4, semester: 6, dayOfWeek: 1, timeSlot: '10:00-11:40', department: '经济学院' },
  { id: 'C15', code: 'FIN301', name: '投资学', credits: 3, semester: 6, dayOfWeek: 3, timeSlot: '14:00-15:40', department: '经济学院' },
  { id: 'C16', code: 'AI201', name: '计算机视觉', credits: 4, semester: 6, dayOfWeek: 2, timeSlot: '10:00-11:40', department: '人工智能学院' },
  { id: 'C17', code: 'AI202', name: '自然语言处理', credits: 4, semester: 6, dayOfWeek: 4, timeSlot: '10:00-11:40', department: '人工智能学院' },
  { id: 'C18', code: 'ENT201', name: '创业融资与资本', credits: 2, semester: 6, dayOfWeek: 5, timeSlot: '10:00-11:40', department: '创业学院' },
];

export const sampleMajorInfo: StudentMajorInfo = {
  studentId: 'S2021001',
  majorName: '计算机科学与技术',
  department: '信息科学与工程学院',
  totalRequiredCredits: 140,
  completedCredits: 85,
  currentSemester: 5,
  maxCreditsPerSemester: 25,
  completedCourses: sampleCourses.filter(c => ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'].includes(c.id))
};

export const sampleProjects: InterdisciplinaryProject[] = [
  {
    id: 'P1',
    type: 'double_degree',
    name: '金融学双学位',
    department: '经济学院',
    totalCredits: 60,
    enrolledCount: 156,
    description: '培养具有计算机背景的复合型金融人才，掌握经济金融理论与量化分析能力',
    conflictingCourses: ['C7', 'C9'],
    requiredCourses: sampleCourses.filter(c => ['C7', 'C8', 'C9', 'C14', 'C15'].includes(c.id)),
    electiveCourses: []
  },
  {
    id: 'P2',
    type: 'double_degree',
    name: '法学双学位',
    department: '法学院',
    totalCredits: 55,
    enrolledCount: 89,
    description: '培养懂技术懂法律的复合型人才，适合从事知识产权、科技法务等领域',
    conflictingCourses: [],
    requiredCourses: [
      { id: 'L101', code: 'LAW101', name: '法理学', credits: 3, semester: 5, dayOfWeek: 1, timeSlot: '14:00-15:40', department: '法学院' },
      { id: 'L102', code: 'LAW102', name: '民法总论', credits: 4, semester: 5, dayOfWeek: 4, timeSlot: '08:00-09:40', department: '法学院' },
      { id: 'L201', code: 'LAW201', name: '知识产权法', credits: 3, semester: 6, dayOfWeek: 2, timeSlot: '14:00-15:40', department: '法学院' },
    ],
    electiveCourses: []
  },
  {
    id: 'P3',
    type: 'minor',
    name: '人工智能辅修',
    department: '人工智能学院',
    totalCredits: 30,
    enrolledCount: 234,
    description: '掌握AI核心技术，包括机器学习、深度学习、计算机视觉等方向',
    conflictingCourses: ['C11'],
    requiredCourses: sampleCourses.filter(c => ['C10', 'C11', 'C16', 'C17'].includes(c.id)),
    electiveCourses: []
  },
  {
    id: 'P4',
    type: 'minor',
    name: '数字媒体辅修',
    department: '设计学院',
    totalCredits: 28,
    enrolledCount: 167,
    description: '培养界面设计、交互设计、数字内容创作能力',
    conflictingCourses: [],
    requiredCourses: [
      { id: 'DM101', code: 'DM101', name: '设计思维', credits: 2, semester: 5, dayOfWeek: 3, timeSlot: '14:00-15:40', department: '设计学院' },
      { id: 'DM102', code: 'DM102', name: '视觉设计基础', credits: 3, semester: 5, dayOfWeek: 6, timeSlot: '14:00-15:40', department: '设计学院' },
      { id: 'DM201', code: 'DM201', name: '交互设计', credits: 3, semester: 6, dayOfWeek: 1, timeSlot: '10:00-11:40', department: '设计学院' },
    ],
    electiveCourses: []
  },
  {
    id: 'P5',
    type: 'micro_major',
    name: '创新创业微专业',
    department: '创业学院',
    totalCredits: 18,
    enrolledCount: 412,
    description: '提升创新思维与创业实践能力，学习商业模型、融资、团队管理',
    conflictingCourses: [],
    requiredCourses: sampleCourses.filter(c => ['C12', 'C13', 'C18'].includes(c.id)),
    electiveCourses: []
  },
  {
    id: 'P6',
    type: 'micro_major',
    name: '数据分析微专业',
    department: '统计学院',
    totalCredits: 16,
    enrolledCount: 289,
    description: '掌握数据采集、清洗、分析、可视化全流程技能',
    conflictingCourses: [],
    requiredCourses: [
      { id: 'DA101', code: 'DA101', name: '数据分析基础', credits: 2, semester: 5, dayOfWeek: 4, timeSlot: '10:00-11:40', department: '统计学院' },
      { id: 'DA102', code: 'DA102', name: '数据可视化', credits: 2, semester: 5, dayOfWeek: 5, timeSlot: '08:00-09:40', department: '统计学院' },
      { id: 'DA201', code: 'DA201', name: 'Python数据分析', credits: 3, semester: 6, dayOfWeek: 3, timeSlot: '08:00-09:40', department: '统计学院' },
    ],
    electiveCourses: []
  },
];

export const sampleUsers: User[] = [
  { id: 'U1', username: 'student1', name: '张明', role: 'student', department: '信息科学与工程学院' },
  { id: 'U2', username: 'student2', name: '李华', role: 'student', department: '经济学院' },
  { id: 'U3', username: 'advisor1', name: '王教授', role: 'advisor', department: '信息科学与工程学院' },
  { id: 'U4', username: 'advisor2', name: '刘教授', role: 'advisor', department: '经济学院' },
  { id: 'U5', username: 'admin1', name: '管理员', role: 'admin', department: '教务处' },
];

export const samplePlans: StudentPlan[] = [
  {
    id: 'PLAN1',
    studentId: 'S2021001',
    studentName: '张明',
    majorInfo: sampleMajorInfo,
    selectedProjects: ['P1', 'P5'],
    totalCredits: 85 + 60 + 18,
    estimatedSemesterCredits: { 5: 15, 6: 14 },
    detectedConflicts: {
      timeConflicts: [],
      duplicateCourses: [],
      creditOverload: [],
      totalWarnings: 0
    },
    status: 'approved',
    advisorId: 'U3',
    advisorFeedback: '规划合理，金融与计算机结合方向很好，建议第5学期可以适当减少1门课。',
    createdAt: '2026-01-10T10:00:00Z',
    updatedAt: '2026-01-15T14:30:00Z',
    submittedAt: '2026-01-12T09:00:00Z',
    reviewedAt: '2026-01-15T14:30:00Z',
    version: 2
  },
  {
    id: 'PLAN2',
    studentId: 'S2021002',
    studentName: '李华',
    majorInfo: {
      ...sampleMajorInfo,
      studentId: 'S2021002',
      majorName: '经济学',
      department: '经济学院',
      completedCredits: 78
    },
    selectedProjects: ['P3'],
    totalCredits: 78 + 30,
    estimatedSemesterCredits: { 5: 12, 6: 10 },
    detectedConflicts: {
      timeConflicts: [],
      duplicateCourses: [],
      creditOverload: [],
      totalWarnings: 0
    },
    status: 'pending',
    createdAt: '2026-06-10T11:00:00Z',
    updatedAt: '2026-06-10T11:00:00Z',
    submittedAt: '2026-06-10T11:00:00Z',
    version: 1
  },
  {
    id: 'PLAN3',
    studentId: 'S2021003',
    studentName: '王芳',
    majorInfo: {
      ...sampleMajorInfo,
      studentId: 'S2021003',
      majorName: '软件工程',
      department: '软件学院',
      completedCredits: 82
    },
    selectedProjects: ['P3', 'P5', 'P6'],
    totalCredits: 82 + 30 + 18 + 16,
    estimatedSemesterCredits: { 5: 28, 6: 22 },
    detectedConflicts: {
      timeConflicts: [],
      duplicateCourses: [],
      creditOverload: [{ semester: 5, plannedCredits: 28, maxCredits: 25, exceededBy: 3 }],
      totalWarnings: 1
    },
    status: 'needs_revision',
    advisorId: 'U3',
    advisorFeedback: '第5学期学分过重，建议减少1-2门课程，或者将部分课程延后。',
    createdAt: '2026-06-08T15:00:00Z',
    updatedAt: '2026-06-12T09:30:00Z',
    submittedAt: '2026-06-09T10:00:00Z',
    reviewedAt: '2026-06-12T09:30:00Z',
    version: 1
  }
];

export const sampleReviewRecords: ReviewRecord[] = [
  {
    id: 'R1',
    planId: 'PLAN1',
    advisorId: 'U3',
    advisorName: '王教授',
    action: 'request_revision',
    feedback: '第5学期课程安排过满，建议调整。',
    createdAt: '2026-01-13T10:00:00Z'
  },
  {
    id: 'R2',
    planId: 'PLAN1',
    advisorId: 'U3',
    advisorName: '王教授',
    action: 'approve',
    feedback: '调整后方案合理，通过。',
    createdAt: '2026-01-15T14:30:00Z'
  }
];

export const sampleStatistics: StatisticsData = {
  byProjectType: [
    { type: 'double_degree', typeName: '双学位', totalEnrolled: 245, avgCredits: 57.5, approvalRate: 0.78, pendingCount: 32 },
    { type: 'minor', typeName: '辅修', totalEnrolled: 401, avgCredits: 29.3, approvalRate: 0.85, pendingCount: 45 },
    { type: 'micro_major', typeName: '微专业', totalEnrolled: 701, avgCredits: 17.2, approvalRate: 0.92, pendingCount: 58 }
  ],
  semesterTrend: [
    { semester: '2025秋', doubleDegree: 58, minor: 102, microMajor: 168 },
    { semester: '2026春', doubleDegree: 62, minor: 115, microMajor: 185 },
    { semester: '2026秋', doubleDegree: 71, minor: 134, microMajor: 203 },
    { semester: '2027春', doubleDegree: 54, minor: 50, microMajor: 145 }
  ],
  creditDistribution: [
    { range: '< 15学分', count: 89 },
    { range: '15-30学分', count: 345 },
    { range: '30-50学分', count: 412 },
    { range: '50-70学分', count: 298 },
    { range: '> 70学分', count: 103 }
  ],
  departmentStats: [
    { department: '信息科学与工程学院', totalPlans: 456, approved: 382, approvalRate: 0.84 },
    { department: '经济学院', totalPlans: 324, approved: 256, approvalRate: 0.79 },
    { department: '人工智能学院', totalPlans: 234, approved: 201, approvalRate: 0.86 },
    { department: '创业学院', totalPlans: 178, approved: 165, approvalRate: 0.93 },
    { department: '法学院', totalPlans: 156, approved: 112, approvalRate: 0.72 }
  ],
  byCollege: [
    { college: '信息科学与工程学院', doubleDegreeCount: 98, minorCount: 156, microMajorCount: 202, avgCredits: 32.5, approvalRate: 0.84 },
    { college: '经济学院', doubleDegreeCount: 62, minorCount: 124, microMajorCount: 138, avgCredits: 28.3, approvalRate: 0.79 },
    { college: '人工智能学院', doubleDegreeCount: 45, minorCount: 78, microMajorCount: 111, avgCredits: 35.2, approvalRate: 0.86 },
    { college: '创业学院', doubleDegreeCount: 22, minorCount: 32, microMajorCount: 124, avgCredits: 22.8, approvalRate: 0.93 },
    { college: '法学院', doubleDegreeCount: 18, minorCount: 11, microMajorCount: 126, avgCredits: 24.5, approvalRate: 0.72 }
  ]
};

export const MAJOR_REQUIRED_COURSES: Course[] = [
  { id: 'M1', code: 'CS401', name: '计算机网络', credits: 4, semester: 5, dayOfWeek: 1, timeSlot: '10:00-11:40', department: '信息学院' },
  { id: 'M2', code: 'CS402', name: '数据库系统', credits: 4, semester: 5, dayOfWeek: 2, timeSlot: '14:00-15:40', department: '信息学院' },
  { id: 'M3', code: 'CS403', name: '软件工程', credits: 3, semester: 5, dayOfWeek: 4, timeSlot: '08:00-09:40', department: '信息学院' },
  { id: 'M4', code: 'CS501', name: '编译原理', credits: 4, semester: 6, dayOfWeek: 1, timeSlot: '14:00-15:40', department: '信息学院' },
  { id: 'M5', code: 'CS502', name: '算法设计与分析', credits: 4, semester: 6, dayOfWeek: 3, timeSlot: '10:00-11:40', department: '信息学院' },
];
