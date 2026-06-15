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
  PlanStatus
} from '../../shared/types';

const API_BASE = '/api';

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response.json();
}

export const api = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    return request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async getMajorInfo(): Promise<StudentMajorInfo> {
    return request<StudentMajorInfo>('/student/major-info');
  },

  async getProjects(type?: string): Promise<InterdisciplinaryProject[]> {
    const url = type ? `/projects?type=${type}` : '/projects';
    return request<InterdisciplinaryProject[]>(url);
  },

  async getProject(id: string): Promise<InterdisciplinaryProject> {
    return request<InterdisciplinaryProject>(`/projects/${id}`);
  },

  async calculatePlan(data: PlanCalculationRequest): Promise<PlanCalculationResponse> {
    return request<PlanCalculationResponse>('/plans/calculate', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async savePlan(data: StudentPlan): Promise<{ planId: string; status: PlanStatus }> {
    return request<{ planId: string; status: PlanStatus }>('/plans', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async getPlans(params?: { studentId?: string; status?: PlanStatus }): Promise<StudentPlan[]> {
    let url = '/plans';
    if (params) {
      const queryParams = new URLSearchParams();
      if (params.studentId) queryParams.append('studentId', params.studentId);
      if (params.status) queryParams.append('status', params.status);
      const queryString = queryParams.toString();
      if (queryString) url += `?${queryString}`;
    }
    return request<StudentPlan[]>(url);
  },

  async getPlan(id: string): Promise<StudentPlan> {
    return request<StudentPlan>(`/plans/${id}`);
  },

  async reviewPlan(id: string, data: PlanReviewRequest): Promise<{ success: boolean; newStatus: PlanStatus }> {
    return request<{ success: boolean; newStatus: PlanStatus }>(`/plans/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async getStatistics(): Promise<StatisticsData> {
    return request<StatisticsData>('/statistics');
  },

  async exportStatistics(format: 'csv' | 'excel'): Promise<Blob> {
    const response = await fetch(`${API_BASE}/statistics/export?format=${format}`);
    return response.blob();
  }
};
