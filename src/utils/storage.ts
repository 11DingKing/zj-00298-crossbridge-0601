const STORAGE_KEYS = {
  PLANS: 'crossbridge_plans',
  PROJECTS: 'crossbridge_projects',
  CURRENT_USER: 'crossbridge_current_user',
  REVIEW_RECORDS: 'crossbridge_review_records',
  INITIALIZED: 'crossbridge_initialized'
};

export const storage = {
  get<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Storage set error:', error);
    }
  },

  remove(key: string): void {
    localStorage.removeItem(key);
  },

  clear(): void {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }
};

export { STORAGE_KEYS };
