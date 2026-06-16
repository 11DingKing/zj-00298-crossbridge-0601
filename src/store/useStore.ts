import { create } from "zustand";
import type {
  User,
  InterdisciplinaryProject,
  StudentMajorInfo,
  StudentPlan,
  PlanStatus,
  ReviewRecord,
  StatisticsData,
  PlanCalculationResponse,
  RecommendationResponse,
  RecommendedPlan,
  StudentPreference,
  RecommendationStatistics,
  InterestDirection,
  ProjectType,
} from "../../shared/types";
import { api, getToken, removeToken } from "../services/api";

interface AppState {
  currentUser: User | null;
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
  recommendations: RecommendedPlan[];
  currentRecommendation: RecommendationResponse | null;
  studentPreferences: StudentPreference | null;
  recommendationStatistics: RecommendationStatistics | null;
  isGeneratingRecommendations: boolean;
  lastUsedRecommendationId: string | null;
  pollIntervalId: number | null;
  lastPlanUpdateTime: string | null;

  initData: () => Promise<void>;
  login: (username: string, password: string, role: string) => Promise<boolean>;
  logout: () => Promise<void>;
  toggleProject: (projectId: string) => Promise<void>;
  clearSelection: () => void;
  calculatePlan: () => Promise<void>;
  saveDraft: () => Promise<string>;
  submitPlan: () => Promise<string>;
  reviewPlan: (
    planId: string,
    action: "approve" | "request_revision",
    feedback: string,
  ) => Promise<boolean>;
  loadPlan: (planId: string) => Promise<void>;
  loadPlans: () => Promise<void>;
  getPlansByStatus: (status?: PlanStatus) => StudentPlan[];
  getPlansByStudent: (studentId: string) => StudentPlan[];
  loadStatistics: () => Promise<void>;
  setError: (error: string | null) => void;
  generateRecommendations: (
    preferences: Omit<StudentPreference, "studentId" | "updatedAt">,
  ) => Promise<void>;
  loadStudentPreferences: () => Promise<void>;
  updateStudentPreferences: (
    preferences: Omit<StudentPreference, "studentId" | "updatedAt">,
  ) => Promise<boolean>;
  selectRecommendation: (recommendation: RecommendedPlan) => void;
  recordAdoption: (
    recommendationId: string,
    recommendedProjectIds: string[],
    finalProjectIds: string[],
    planId?: string,
    modificationDetails?: string,
  ) => Promise<void>;
  loadRecommendationStatistics: () => Promise<void>;
  clearRecommendations: () => void;
  startPlanPolling: (intervalMs?: number) => void;
  stopPlanPolling: () => void;
  refreshCurrentPlan: () => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  currentUser: null,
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
  recommendations: [],
  currentRecommendation: null,
  studentPreferences: null,
  recommendationStatistics: null,
  isGeneratingRecommendations: false,
  lastUsedRecommendationId: null,
  pollIntervalId: null,
  lastPlanUpdateTime: null,

  setError: (error) => set({ error }),

  initData: async () => {
    set({ isLoading: true, error: null });
    try {
      const projects = await api.getProjects();
      set({ projects });

      const token = getToken();
      if (!token) {
        set({ isLoading: false });
        return;
      }

      try {
        const user = (await api.getCurrentUser()) as User;
        set({ currentUser: user });

        if (user.role === "student") {
          const majorInfo = await api.getMajorInfo();
          set({ majorInfo });
        }

        await get().loadPlans();
      } catch {
        removeToken();
      }
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (username, password, role) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.login({
        username,
        password,
        role: role as any,
      });
      const user = response.userInfo;

      set({ currentUser: user });

      if (user.role === "student") {
        const majorInfo = await api.getMajorInfo();
        set({ majorInfo });
      }

      await get().loadPlans();

      return true;
    } catch (error: any) {
      set({ error: error.message || "用户名或密码错误", isLoading: false });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await api.logout();
    } catch {}

    const { pollIntervalId } = get();
    if (pollIntervalId) {
      clearInterval(pollIntervalId);
    }

    set({
      currentUser: null,
      majorInfo: null,
      selectedProjectIds: [],
      currentCalculation: null,
      currentPlan: null,
      plans: [],
      reviewRecords: [],
      statistics: null,
      pollIntervalId: null,
      lastPlanUpdateTime: null,
    });
  },

  toggleProject: async (projectId) => {
    const { selectedProjectIds, projects, majorInfo } = get();

    const newSelected = selectedProjectIds.includes(projectId)
      ? selectedProjectIds.filter((id) => id !== projectId)
      : [...selectedProjectIds, projectId];

    set({ selectedProjectIds: newSelected });

    if (majorInfo && newSelected.length > 0) {
      try {
        const calculation = await api.calculatePlan({
          projectIds: newSelected,
          majorInfo,
        });
        set({ currentCalculation: calculation });
      } catch (error: any) {
        set({ error: error.message });
      }
    } else {
      set({ currentCalculation: null });
    }
  },

  clearSelection: () => {
    set({ selectedProjectIds: [], currentCalculation: null });
  },

  calculatePlan: async () => {
    const { selectedProjectIds, majorInfo } = get();

    if (!majorInfo || selectedProjectIds.length === 0) {
      set({ currentCalculation: null });
      return;
    }

    set({ isLoading: true });
    try {
      const calculation = await api.calculatePlan({
        projectIds: selectedProjectIds,
        majorInfo,
      });
      set({ currentCalculation: calculation });
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  saveDraft: async () => {
    const {
      selectedProjectIds,
      majorInfo,
      currentUser,
      currentCalculation,
      currentPlan,
    } = get();

    if (!currentUser || !majorInfo || !currentCalculation) {
      throw new Error("请先选择项目并计算");
    }

    set({ isLoading: true });

    try {
      const now = new Date().toISOString();

      const planData: StudentPlan = {
        id: currentPlan?.id || `PLAN_${Date.now()}`,
        studentId: currentUser.id,
        studentName: currentUser.name,
        majorInfo,
        selectedProjects: selectedProjectIds,
        totalCredits: currentCalculation.totalCredits,
        estimatedSemesterCredits: currentCalculation.estimatedSemesterCredits,
        detectedConflicts: currentCalculation.conflicts,
        status: "draft",
        createdAt: currentPlan?.createdAt || now,
        updatedAt: now,
        version: currentPlan?.version || 1,
      };

      const result = await api.savePlan(planData);

      await get().loadPlans();

      const savedPlan = get().plans.find((p) => p.id === result.planId);
      if (savedPlan) {
        set({ currentPlan: savedPlan });
      }

      return result.planId;
    } finally {
      set({ isLoading: false });
    }
  },

  submitPlan: async () => {
    const {
      selectedProjectIds,
      majorInfo,
      currentUser,
      currentCalculation,
      currentPlan,
    } = get();

    if (!currentUser || !majorInfo || !currentCalculation) {
      throw new Error("请先选择项目并计算");
    }

    if (currentCalculation.conflicts.creditOverload.length > 0) {
      throw new Error("存在学期学分超载，请调整后再提交");
    }

    if (currentCalculation.conflicts.timeConflicts.length > 0) {
      console.warn("存在时间冲突，已允许提交");
    }

    if (currentCalculation.conflicts.duplicateCourses.length > 0) {
      console.warn("存在重复课程，已允许提交");
    }

    set({ isLoading: true });

    try {
      const now = new Date().toISOString();

      const planData: StudentPlan = {
        id: currentPlan?.id || `PLAN_${Date.now()}`,
        studentId: currentUser.id,
        studentName: currentUser.name,
        majorInfo,
        selectedProjects: selectedProjectIds,
        totalCredits: currentCalculation.totalCredits,
        estimatedSemesterCredits: currentCalculation.estimatedSemesterCredits,
        detectedConflicts: currentCalculation.conflicts,
        status: "pending",
        createdAt: currentPlan?.createdAt || now,
        updatedAt: now,
        submittedAt: now,
        version: currentPlan ? currentPlan.version + 1 : 1,
      };

      const result = await api.savePlan(planData);

      await get().loadPlans();

      const savedPlan = get().plans.find((p) => p.id === result.planId);
      if (savedPlan) {
        set({ currentPlan: savedPlan });
      }

      return result.planId;
    } finally {
      set({ isLoading: false });
    }
  },

  reviewPlan: async (planId, action, feedback) => {
    const { currentUser } = get();

    if (!currentUser) return false;

    set({ isLoading: true });

    try {
      const result = await api.reviewPlan(planId, { action, feedback });

      await get().loadPlans();

      const updatedPlan = get().plans.find((p) => p.id === planId);
      if (updatedPlan) {
        set({ currentPlan: updatedPlan });
      }

      return result.success;
    } catch (error: any) {
      set({ error: error.message });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  loadPlan: async (planId) => {
    set({ isLoading: true });
    try {
      const plan = await api.getPlan(planId);
      set({
        currentPlan: plan,
        selectedProjectIds: plan.selectedProjects,
      });

      if (plan.majorInfo && plan.selectedProjects.length > 0) {
        const calculation = await api.calculatePlan({
          projectIds: plan.selectedProjects,
          majorInfo: plan.majorInfo,
        });
        set({ currentCalculation: calculation, majorInfo: plan.majorInfo });
      }
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  loadPlans: async () => {
    try {
      const plans = await api.getPlans();
      set({ plans });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  getPlansByStatus: (status) => {
    const { plans } = get();
    return status ? plans.filter((p) => p.status === status) : plans;
  },

  getPlansByStudent: (studentId) => {
    const { plans } = get();
    return plans.filter((p) => p.studentId === studentId);
  },

  loadStatistics: async () => {
    set({ isLoading: true });
    try {
      const statistics = await api.getStatistics();
      set({ statistics });
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  generateRecommendations: async (preferences) => {
    const { majorInfo } = get();
    if (!majorInfo) {
      throw new Error("缺少主修信息");
    }

    set({ isGeneratingRecommendations: true, error: null });
    try {
      const response = await api.generateRecommendations({
        majorInfo,
        preferences,
      });
      set({
        recommendations: response.recommendations,
        currentRecommendation: response,
      });
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    } finally {
      set({ isGeneratingRecommendations: false });
    }
  },

  loadStudentPreferences: async () => {
    try {
      const preferences = await api.getStudentPreferences();
      set({ studentPreferences: preferences });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  updateStudentPreferences: async (preferences) => {
    try {
      const result = await api.updateStudentPreferences(preferences);
      set({ studentPreferences: result.preferences });
      return true;
    } catch (error: any) {
      set({ error: error.message });
      return false;
    }
  },

  selectRecommendation: async (recommendation) => {
    const { toggleProject } = get();
    set({
      selectedProjectIds: [],
      lastUsedRecommendationId: recommendation.id,
    });

    for (const projectId of recommendation.projectIds) {
      await toggleProject(projectId);
    }
  },

  recordAdoption: async (
    recommendationId,
    recommendedProjectIds,
    finalProjectIds,
    planId,
    modificationDetails,
  ) => {
    try {
      await api.recordAdoption({
        recommendationId,
        recommendedProjectIds,
        finalProjectIds,
        planId,
        modificationDetails,
      });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  loadRecommendationStatistics: async () => {
    set({ isLoading: true });
    try {
      const statistics = await api.getRecommendationStatistics();
      set({ recommendationStatistics: statistics });
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  clearRecommendations: () => {
    set({
      recommendations: [],
      currentRecommendation: null,
      lastUsedRecommendationId: null,
    });
  },

  startPlanPolling: (intervalMs = 10000) => {
    const { pollIntervalId } = get();
    if (pollIntervalId) {
      clearInterval(pollIntervalId);
    }

    const intervalId = window.setInterval(async () => {
      const { currentUser, currentPlan } = get();
      if (!currentUser || currentUser.role !== "student") {
        return;
      }

      try {
        await get().loadPlans();

        if (currentPlan) {
          const updatedPlan = get().plans.find((p) => p.id === currentPlan.id);
          if (updatedPlan && updatedPlan.updatedAt !== currentPlan.updatedAt) {
            set({
              currentPlan: updatedPlan,
              lastPlanUpdateTime: new Date().toISOString(),
            });
          }
        }
      } catch (error) {
        console.error("Polling plans error:", error);
      }
    }, intervalMs);

    set({ pollIntervalId: intervalId });
  },

  stopPlanPolling: () => {
    const { pollIntervalId } = get();
    if (pollIntervalId) {
      clearInterval(pollIntervalId);
      set({ pollIntervalId: null });
    }
  },

  refreshCurrentPlan: async () => {
    const { currentPlan } = get();
    if (!currentPlan) return;

    try {
      const plan = await api.getPlan(currentPlan.id);
      set({
        currentPlan: plan,
        lastPlanUpdateTime: new Date().toISOString(),
      });

      if (plan.selectedProjects.length > 0 && plan.majorInfo) {
        const calculation = await api.calculatePlan({
          projectIds: plan.selectedProjects,
          majorInfo: plan.majorInfo,
        });
        set({
          currentCalculation: calculation,
          majorInfo: plan.majorInfo,
          selectedProjectIds: plan.selectedProjects,
        });
      }
    } catch (error: any) {
      set({ error: error.message });
    }
  },
}));
