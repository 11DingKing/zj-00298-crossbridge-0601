import type {
  LoginRequest,
  LoginResponse,
  StudentMajorInfo,
  InterdisciplinaryProject,
  StudentPlan,
  PlanCalculationRequest,
  PlanCalculationResponse,
  PlanReviewRequest,
  StatisticsData,
  UserRole,
  PlanStatus,
  ReviewRecord,
  RecommendationRequest,
  RecommendationResponse,
  StudentPreference,
  RecommendationStatistics,
} from "../../shared/types";

const API_BASE = "/api";
const TOKEN_KEY = "crossbridge_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    removeToken();
    window.location.href = "/login";
    throw new Error("登录已过期，请重新登录");
  }

  if (!response.ok) {
    let errorMessage = `HTTP error! status: ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData.error) {
        errorMessage = errorData.error;
      }
    } catch {}
    throw new Error(errorMessage);
  }

  return response.json();
}

export const api = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
    setToken(response.token);
    return response;
  },

  async logout(): Promise<void> {
    try {
      await request<void>("/auth/logout", {
        method: "POST",
      });
    } finally {
      removeToken();
    }
  },

  async getCurrentUser() {
    return request("/auth/me");
  },

  async getMajorInfo(): Promise<StudentMajorInfo> {
    return request<StudentMajorInfo>("/student/major-info");
  },

  async getProjects(type?: string): Promise<InterdisciplinaryProject[]> {
    const url = type ? `/projects?type=${type}` : "/projects";
    return request<InterdisciplinaryProject[]>(url);
  },

  async getProject(id: string): Promise<InterdisciplinaryProject> {
    return request<InterdisciplinaryProject>(`/projects/${id}`);
  },

  async calculatePlan(
    data: PlanCalculationRequest,
  ): Promise<PlanCalculationResponse> {
    return request<PlanCalculationResponse>("/plans/calculate", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async savePlan(
    data: StudentPlan,
  ): Promise<{ planId: string; status: PlanStatus }> {
    return request<{ planId: string; status: PlanStatus }>("/plans", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async updatePlan(
    id: string,
    data: StudentPlan,
  ): Promise<{ success: boolean; plan: StudentPlan }> {
    return request<{ success: boolean; plan: StudentPlan }>(`/plans/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async getPlans(params?: {
    studentId?: string;
    status?: PlanStatus;
  }): Promise<StudentPlan[]> {
    let url = "/plans";
    if (params) {
      const queryParams = new URLSearchParams();
      if (params.studentId) queryParams.append("studentId", params.studentId);
      if (params.status) queryParams.append("status", params.status);
      const queryString = queryParams.toString();
      if (queryString) url += `?${queryString}`;
    }
    return request<StudentPlan[]>(url);
  },

  async getPlan(id: string): Promise<StudentPlan> {
    return request<StudentPlan>(`/plans/${id}`);
  },

  async getPlanReviews(id: string): Promise<ReviewRecord[]> {
    return request<ReviewRecord[]>(`/plans/${id}/reviews`);
  },

  async reviewPlan(
    id: string,
    data: PlanReviewRequest,
  ): Promise<{ success: boolean; newStatus: PlanStatus }> {
    return request<{ success: boolean; newStatus: PlanStatus }>(
      `/plans/${id}/review`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
  },

  async getStatistics(): Promise<StatisticsData> {
    return request<StatisticsData>("/statistics");
  },

  async exportStatistics(format: "csv" | "excel"): Promise<Blob> {
    const token = getToken();
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const response = await fetch(
      `${API_BASE}/statistics/export?format=${format}`,
      {
        headers,
      },
    );
    return response.blob();
  },

  async generateRecommendations(
    data: RecommendationRequest,
  ): Promise<RecommendationResponse> {
    return request<RecommendationResponse>("/recommendations", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getStudentPreferences(): Promise<StudentPreference> {
    return request<StudentPreference>("/recommendations/preferences");
  },

  async updateStudentPreferences(
    data: Omit<StudentPreference, "studentId" | "updatedAt">,
  ): Promise<{ success: boolean; preferences: StudentPreference }> {
    return request<{ success: boolean; preferences: StudentPreference }>(
      "/recommendations/preferences",
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
    );
  },

  async recordAdoption(data: {
    recommendationId: string;
    recommendedProjectIds: string[];
    finalProjectIds: string[];
    planId?: string;
    modificationDetails?: string;
  }): Promise<{ success: boolean }> {
    return request<{ success: boolean }>("/recommendations/adopt", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getRecommendationStatistics(): Promise<RecommendationStatistics> {
    return request<RecommendationStatistics>("/recommendations/statistics");
  },
};
