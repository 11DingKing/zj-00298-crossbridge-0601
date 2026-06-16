## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["Vite 5 构建"]
        C["TailwindCSS 3 样式"]
        D["React Router 路由"]
        E["Zustand 状态管理"]
        F["ECharts 图表"]
    end

    subgraph "数据层"
        G["LocalStorage 持久化"]
        H["Mock API 服务层"]
        I["TypeScript 类型定义"]
    end

    subgraph "业务逻辑层"
        J["规划计算引擎"]
        K["冲突检测模块"]
        L["状态流转控制"]
        M["统计分析模块"]
    end

    subgraph "UI组件层"
        N["Ant Design 组件库"]
        O["自定义业务组件"]
        P["动画与交互"]
    end

    A --> D
    A --> E
    A --> F
    B --> A
    C --> A
    E --> J
    E --> K
    E --> L
    E --> M
    J --> H
    K --> H
    L --> H
    M --> H
    H --> G
    I --> H
    N --> O
    O --> A
    P --> O
```

## 2. 技术描述

- **前端框架**: React@18.2 + TypeScript@5.4
- **构建工具**: Vite@5.2
- **样式方案**: TailwindCSS@3.4 + PostCSS
- **状态管理**: Zustand@4.5（轻量级，适合中小规模应用）
- **路由管理**: React Router@6.22
- **UI组件库**: Ant Design@5.15 + Ant Design Icons
- **图表库**: ECharts@5.5
- **数据持久化**: LocalStorage + 自定义封装
- **后端模拟**: Mock Service Worker (MSW) 或 本地API模拟层
- **开发规范**: ESLint + Prettier + Husky

## 3. 路由定义

| 路由                  | 页面         | 权限   |
| --------------------- | ------------ | ------ |
| `/login`              | 登录页       | 公开   |
| `/student/planner`    | 学生规划主页 | 学生   |
| `/student/history`    | 学生历史方案 | 学生   |
| `/advisor/review`     | 导师审核列表 | 导师   |
| `/advisor/review/:id` | 导师审核详情 | 导师   |
| `/admin/statistics`   | 统计分析     | 管理员 |
| `/admin/projects`     | 项目管理     | 管理员 |
| `*`                   | 404 页面     | 公开   |

## 4. API 定义

### 4.1 TypeScript 类型定义

```typescript
// 项目类型
type ProjectType = 'double_degree' | 'minor' | 'micro_major'

// 规划状态
type PlanStatus = 'draft' | 'pending' | 'needs_revision' | 'approved'

// 用户角色
type UserRole = 'student' | 'advisor' | 'admin'

// 课程
interface Course {
  id: string
  code: string
  name: string
  credits: number
  semester: number
  dayOfWeek: number
  timeSlot: string
  department: string
}

// 跨学科项目
interface InterdisciplinaryProject {
  id: string
  type: ProjectType
  name: string
  department: string
  totalCredits: number
  requiredCourses: Course[]
  electiveCourses: Course[]
  conflictingCourses: string[] // 与主修冲突的课程ID
  description: string
  enrolledCount: number
}

// 学生主修信息
interface StudentMajorInfo {
  studentId: string
  majorName: string
  department: string
  totalRequiredCredits: number
  completedCredits: number
  completedCourses: Course[]
  currentSemester: number
  maxCreditsPerSemester: number
}

// 规划方案
interface StudentPlan {
  id: string
  studentId: string
  studentName: string
  majorInfo: StudentMajorInfo
  selectedProjects: string[] // 选中的项目ID列表
  totalCredits: number
  estimatedSemesterCredits: Record<number, number>
  detectedConflicts: ConflictReport
  status: PlanStatus
  advisorId?: string
  advisorFeedback?: string
  createdAt: string
  updatedAt: string
  submittedAt?: string
  reviewedAt?: string
  version: number
}

// 冲突报告
interface ConflictReport {
  timeConflicts: TimeConflict[]
  duplicateCourses: string[]
  creditOverload: CreditOverload[]
  totalWarnings: number
}

// 时间冲突
interface TimeConflict {
  course1: Course
  course2: Course
  semester: number
  dayOfWeek: number
  timeSlot: string
}

// 学分超载
interface CreditOverload {
  semester: number
  plannedCredits: number
  maxCredits: number
  exceededBy: number
}

// 审核记录
interface ReviewRecord {
  id: string
  planId: string
  advisorId: string
  advisorName: string
  action: 'approve' | 'request_revision'
  feedback: string
  createdAt: string
}

// 统计数据
interface StatisticsData {
  byProjectType: {
    type: ProjectType
    typeName: string
    totalEnrolled: number
    avgCredits: number
    approvalRate: number
  }[]
  semesterTrend: {
    semester: string
    doubleDegree: number
    minor: number
    microMajor: number
  }[]
  creditDistribution: {
    range: string
    count: number
  }[]
  departmentStats: {
    department: string
    totalPlans: number
    approved: number
    approvalRate: number
  }[]
}
```

### 4.2 API 接口

| 方法 | 路径                      | 描述          | 请求                           | 响应                          |
| ---- | ------------------------- | ------------- | ------------------------------ | ----------------------------- |
| POST | `/api/auth/login`         | 登录          | `{ username, password, role }` | `{ token, userInfo }`         |
| GET  | `/api/student/major-info` | 获取主修信息  | -                              | `StudentMajorInfo`            |
| GET  | `/api/projects`           | 获取项目列表  | `{ type?: ProjectType }`       | `InterdisciplinaryProject[]`  |
| GET  | `/api/projects/:id`       | 获取项目详情  | -                              | `InterdisciplinaryProject`    |
| POST | `/api/plans/calculate`    | 计算规划      | `{ projectIds, majorInfo }`    | `{ totalCredits, conflicts }` |
| POST | `/api/plans`              | 保存/提交规划 | `StudentPlan`                  | `{ planId, status }`          |
| GET  | `/api/plans`              | 获取规划列表  | `{ studentId?, status? }`      | `StudentPlan[]`               |
| GET  | `/api/plans/:id`          | 获取规划详情  | -                              | `StudentPlan`                 |
| POST | `/api/plans/:id/review`   | 审核规划      | `{ action, feedback }`         | `{ success, newStatus }`      |
| GET  | `/api/statistics`         | 获取统计数据  | -                              | `StatisticsData`              |
| GET  | `/api/statistics/export`  | 导出统计      | `{ format }`                   | 文件流                        |

## 5. 服务器架构图

由于本项目采用前端模拟后端的方式，架构如下：

```mermaid
graph LR
    A["React 组件"] --> B["API Service 层"]
    B --> C["Mock API Handler"]
    C --> D["LocalStorage DB"]
    C --> E["内存数据缓存"]
    F["计算引擎"] --> C
    G["冲突检测模块"] --> C
    H["Mock 数据生成器"] --> D
```

## 6. 数据模型

### 6.1 数据模型 ER 图

```mermaid
erDiagram
    USER ||--o{ STUDENT_PLAN : creates
    USER ||--o{ REVIEW_RECORD : reviews
    STUDENT_PLAN ||--o{ REVIEW_RECORD : has
    STUDENT_PLAN }o--o{ INTERDISCIPLINARY_PROJECT : includes
    STUDENT_PLAN }o--|| STUDENT_MAJOR_INFO : references
    INTERDISCIPLINARY_PROJECT }o--o{ COURSE : contains
    STUDENT_MAJOR_INFO }o--o{ COURSE : completed

    USER {
        string id PK
        string username
        string name
        string role
        string department
    }

    STUDENT_MAJOR_INFO {
        string studentId PK
        string majorName
        string department
        number totalRequiredCredits
        number completedCredits
        number currentSemester
        number maxCreditsPerSemester
    }

    INTERDISCIPLINARY_PROJECT {
        string id PK
        string type
        string name
        string department
        number totalCredits
        string description
        number enrolledCount
    }

    COURSE {
        string id PK
        string code
        string name
        number credits
        number semester
        number dayOfWeek
        string timeSlot
        string department
    }

    STUDENT_PLAN {
        string id PK
        string studentId FK
        string status
        number totalCredits
        string advisorFeedback
        string createdAt
        string updatedAt
        number version
    }

    REVIEW_RECORD {
        string id PK
        string planId FK
        string advisorId FK
        string action
        string feedback
        string createdAt
    }
```

### 6.2 初始化数据脚本

```typescript
// 示例主修信息
const sampleMajorInfo: StudentMajorInfo = {
  studentId: 'S2021001',
  majorName: '计算机科学与技术',
  department: '信息科学与工程学院',
  totalRequiredCredits: 140,
  completedCredits: 85,
  currentSemester: 5,
  maxCreditsPerSemester: 25,
  completedCourses: [
    {
      id: 'C1',
      code: 'CS101',
      name: '高等数学',
      credits: 4,
      semester: 1,
      dayOfWeek: 1,
      timeSlot: '08:00-09:40',
      department: '数学学院',
    },
    {
      id: 'C2',
      code: 'CS102',
      name: '线性代数',
      credits: 3,
      semester: 1,
      dayOfWeek: 3,
      timeSlot: '10:00-11:40',
      department: '数学学院',
    },
    {
      id: 'C3',
      code: 'CS201',
      name: '程序设计基础',
      credits: 4,
      semester: 2,
      dayOfWeek: 2,
      timeSlot: '08:00-09:40',
      department: '信息学院',
    },
    {
      id: 'C4',
      code: 'CS202',
      name: '数据结构',
      credits: 4,
      semester: 3,
      dayOfWeek: 1,
      timeSlot: '14:00-15:40',
      department: '信息学院',
    },
    {
      id: 'C5',
      code: 'CS301',
      name: '计算机组成原理',
      credits: 4,
      semester: 4,
      dayOfWeek: 3,
      timeSlot: '14:00-15:40',
      department: '信息学院',
    },
    {
      id: 'C6',
      code: 'CS302',
      name: '操作系统',
      credits: 4,
      semester: 4,
      dayOfWeek: 5,
      timeSlot: '10:00-11:40',
      department: '信息学院',
    },
  ],
}

// 示例项目
const sampleProjects: InterdisciplinaryProject[] = [
  {
    id: 'P1',
    type: 'double_degree',
    name: '金融学双学位',
    department: '经济学院',
    totalCredits: 60,
    enrolledCount: 156,
    description: '培养具有计算机背景的复合型金融人才',
    conflictingCourses: ['C7', 'C9'],
    requiredCourses: [
      {
        id: 'C7',
        code: 'FIN101',
        name: '微观经济学',
        credits: 4,
        semester: 5,
        dayOfWeek: 1,
        timeSlot: '08:00-09:40',
        department: '经济学院',
      },
      {
        id: 'C8',
        code: 'FIN102',
        name: '宏观经济学',
        credits: 4,
        semester: 5,
        dayOfWeek: 3,
        timeSlot: '10:00-11:40',
        department: '经济学院',
      },
      {
        id: 'C9',
        code: 'FIN201',
        name: '货币银行学',
        credits: 3,
        semester: 5,
        dayOfWeek: 2,
        timeSlot: '14:00-15:40',
        department: '经济学院',
      },
    ],
    electiveCourses: [],
  },
  {
    id: 'P2',
    type: 'minor',
    name: '人工智能辅修',
    department: '人工智能学院',
    totalCredits: 30,
    enrolledCount: 234,
    description: '掌握AI核心技术，提升跨学科竞争力',
    conflictingCourses: ['C11'],
    requiredCourses: [
      {
        id: 'C10',
        code: 'AI101',
        name: '机器学习基础',
        credits: 4,
        semester: 5,
        dayOfWeek: 2,
        timeSlot: '08:00-09:40',
        department: '人工智能学院',
      },
      {
        id: 'C11',
        code: 'AI102',
        name: '深度学习',
        credits: 4,
        semester: 5,
        dayOfWeek: 4,
        timeSlot: '14:00-15:40',
        department: '人工智能学院',
      },
    ],
    electiveCourses: [],
  },
  {
    id: 'P3',
    type: 'micro_major',
    name: '创新创业微专业',
    department: '创业学院',
    totalCredits: 18,
    enrolledCount: 412,
    description: '提升创新思维与创业实践能力',
    conflictingCourses: [],
    requiredCourses: [
      {
        id: 'C12',
        code: 'ENT101',
        name: '创新思维与方法',
        credits: 2,
        semester: 5,
        dayOfWeek: 5,
        timeSlot: '14:00-15:40',
        department: '创业学院',
      },
      {
        id: 'C13',
        code: 'ENT102',
        name: '商业模式设计',
        credits: 2,
        semester: 5,
        dayOfWeek: 6,
        timeSlot: '08:00-09:40',
        department: '创业学院',
      },
    ],
    electiveCourses: [],
  },
]
```
