import { create } from 'zustand';
import type {
  User,
  InterdisciplinaryProject,
  StudentMajorInfo,
  StudentPlan,
  PlanStatus,
  ConflictReport,
  ReviewRecord,
  StatisticsData,
  PlanCalculationResponse
} from '../../shared/types';
import { sampleMajorInfo, sampleProjects, samplePlans, sampleUsers, sampleReviewRecords, sampleStatistics } from '../data/mockData';
import { PlanCalculator } from '../utils/planCalculator';
import { storage, STORAGE_KEYS } from '../utils/storage';

interface AppState {
  currentUser: User | null;
  users: User[];
  projects: InterdisciplinaryProject[];
  majorInfo: StudentMajorInfo | null;
  plans: StudentPlan[];
  reviewRecords: ReviewRecord[];
  statistics: StatisticsData | null;
  selectedProjectIds: string[];
  currentCalculation: PlanCalculationResponse | null;
  currentPlan: StudentPlan | null;
  isLoading: boolean;
  error: string | null;

  initData: () => void;
  login: (username: string, password: string, role: string) => Promise<boolean>;
  logout: () => void;
  toggleProject: (projectId: string) => void;
  clearSelection: () => void;
  calculatePlan: () => void;
  saveDraft: () => Promise<string>;
  submitPlan: () => Promise<string>;
  reviewPlan: (planId: string, action: 'approve' | 'request_revision', feedback: string) => Promise<boolean>;
  loadPlan: (planId: string) => void;
  getPlansByStatus: (status?: PlanStatus) => StudentPlan[];
  getPlansByStudent: (studentId: string) => StudentPlan[];
  loadStatistics: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  currentUser: null,
  users: sampleUsers,
  projects: [],
  majorInfo: null,
  plans: [],
  reviewRecords: [],
  statistics: null,
  selectedProjectIds: [],
  currentCalculation: null,
  currentPlan: null,
  isLoading: false,
  error: null,

  initData: () => {
    const initialized = storage.get(STORAGE_KEYS.INITIALIZED, false);
    
    if (!initialized) {
      storage.set(STORAGE_KEYS.PROJECTS, sampleProjects);
      storage.set(STORAGE_KEYS.PLANS, samplePlans);
      storage.set(STORAGE_KEYS.REVIEW_RECORDS, sampleReviewRecords);
      storage.set(STORAGE_KEYS.INITIALIZED, true);
    }
    
    set({
      projects: storage.get(STORAGE_KEYS.PROJECTS, sampleProjects),
      plans: storage.get(STORAGE_KEYS.PLANS, samplePlans),
      reviewRecords: storage.get(STORAGE_KEYS.REVIEW_RECORDS, sampleReviewRecords)
    });
  },

  login: async (username, password, role) => {
    set({ isLoading: true, error: null });
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const user = sampleUsers.find(u => u.username === username && u.role === role);
    
    if (user) {
      const majorInfo = user.role === 'student' ? { ...sampleMajorInfo, studentId: user.id } : null;
      
      set({
        currentUser: user,
        majorInfo,
        isLoading: false
      });
      
      storage.set(STORAGE_KEYS.CURRENT_USER, user);
      return true;
    }
    
    set({ error: '用户名或密码错误', isLoading: false });
    return false;
  },

  logout: () => {
    set({
      currentUser: null,
      majorInfo: null,
      selectedProjectIds: [],
      currentCalculation: null,
      currentPlan: null
    });
    storage.remove(STORAGE_KEYS.CURRENT_USER);
  },

  toggleProject: (projectId) => {
    const { selectedProjectIds, projects, majorInfo } = get();
    
    const newSelected = selectedProjectIds.includes(projectId)
      ? selectedProjectIds.filter(id => id !== projectId)
      : [...selectedProjectIds, projectId];
    
    set({ selectedProjectIds: newSelected });
    
    if (majorInfo && newSelected.length > 0) {
      const calculation = PlanCalculator.calculate(newSelected, projects, majorInfo);
      set({ currentCalculation: calculation });
    } else {
      set({ currentCalculation: null });
    }
  },

  clearSelection: () => {
    set({ selectedProjectIds: [], currentCalculation: null });
  },

  calculatePlan: () => {
    const { selectedProjectIds, projects, majorInfo } = get();
    
    if (!majorInfo) return;
    
    const calculation = PlanCalculator.calculate(selectedProjectIds, projects, majorInfo);
    set({ currentCalculation: calculation });
  },

  saveDraft: async () => {
    const { selectedProjectIds, projects, majorInfo, currentUser, currentCalculation, plans } = get();
    
    if (!currentUser || !majorInfo || !currentCalculation) {
      throw new Error('请先选择项目并计算');
    }
    
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const planId = `PLAN_${Date.now()}`;
    const now = new Date().toISOString();
    
    const newPlan: StudentPlan = {
      id: planId,
      studentId: currentUser.id,
      studentName: currentUser.name,
      majorInfo,
      selectedProjects: selectedProjectIds,
      totalCredits: currentCalculation.totalCredits,
      estimatedSemesterCredits: currentCalculation.estimatedSemesterCredits,
      detectedConflicts: currentCalculation.conflicts,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
      version: 1
    };
    
    const updatedPlans = [...plans, newPlan];
    set({ plans: updatedPlans, currentPlan: newPlan });
    storage.set(STORAGE_KEYS.PLANS, updatedPlans);
    
    return planId;
  },

  submitPlan: async () => {
    const { selectedProjectIds, projects, majorInfo, currentUser, currentCalculation, plans, currentPlan } = get();
    
    if (!currentUser || !majorInfo || !currentCalculation) {
      throw new Error('请先选择项目并计算');
    }
    
    if (currentCalculation.conflicts.creditOverload.length > 0) {
      throw new Error('存在学期学分超载，请调整后再提交');
    }
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const now = new Date().toISOString();
    let updatedPlans: StudentPlan[];
    let planId: string;
    
    if (currentPlan) {
      planId = currentPlan.id;
      updatedPlans = plans.map(p => 
        p.id === planId
          ? {
              ...p,
              selectedProjects: selectedProjectIds,
              totalCredits: currentCalculation.totalCredits,
              estimatedSemesterCredits: currentCalculation.estimatedSemesterCredits,
              detectedConflicts: currentCalculation.conflicts,
              status: 'pending' as PlanStatus,
              updatedAt: now,
              submittedAt: now,
              version: p.version + 1
            }
          : p
      );
    } else {
      planId = `PLAN_${Date.now()}`;
      const newPlan: StudentPlan = {
        id: planId,
        studentId: currentUser.id,
        studentName: currentUser.name,
        majorInfo,
        selectedProjects: selectedProjectIds,
        totalCredits: currentCalculation.totalCredits,
        estimatedSemesterCredits: currentCalculation.estimatedSemesterCredits,
        detectedConflicts: currentCalculation.conflicts,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
        submittedAt: now,
        version: 1
      };
      updatedPlans = [...plans, newPlan];
    }
    
    set({ plans: updatedPlans });
    storage.set(STORAGE_KEYS.PLANS, updatedPlans);
    
    return planId;
  },

  reviewPlan: async (planId, action, feedback) => {
    const { plans, currentUser, reviewRecords } = get();
    
    if (!currentUser) return false;
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const now = new Date().toISOString();
    const newStatus: PlanStatus = action === 'approve' ? 'approved' : 'needs_revision';
    
    const updatedPlans = plans.map(p =>
      p.id === planId
        ? {
            ...p,
            status: newStatus,
            advisorId: currentUser.id,
            advisorFeedback: feedback,
            reviewedAt: now,
            updatedAt: now
          }
        : p
    );
    
    const newReview: ReviewRecord = {
      id: `REVIEW_${Date.now()}`,
      planId,
      advisorId: currentUser.id,
      advisorName: currentUser.name,
      action,
      feedback,
      createdAt: now
    };
    
    const updatedReviews = [...reviewRecords, newReview];
    
    set({ 
      plans: updatedPlans, 
      reviewRecords: updatedReviews,
      currentPlan: updatedPlans.find(p => p.id === planId) || null
    });
    
    storage.set(STORAGE_KEYS.PLANS, updatedPlans);
    storage.set(STORAGE_KEYS.REVIEW_RECORDS, updatedReviews);
    
    return true;
  },

  loadPlan: (planId) => {
    const { plans } = get();
    const plan = plans.find(p => p.id === planId);
    
    if (plan) {
      set({
        currentPlan: plan,
        selectedProjectIds: plan.selectedProjects
      });
    }
  },

  getPlansByStatus: (status) => {
    const { plans } = get();
    return status ? plans.filter(p => p.status === status) : plans;
  },

  getPlansByStudent: (studentId) => {
    const { plans } = get();
    return plans.filter(p => p.studentId === studentId);
  },

  loadStatistics: () => {
    set({ statistics: sampleStatistics });
  }
}));
