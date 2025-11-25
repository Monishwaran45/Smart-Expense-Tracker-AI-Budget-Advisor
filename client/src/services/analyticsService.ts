import axios from 'axios';
import authService from './authService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface CategoryTotal {
  category: string;
  total: number;
  count: number;
}

export interface MonthlyTotal {
  year: number;
  month: number;
  total: number;
  count: number;
}

export interface Alert {
  type: 'warning' | 'critical' | 'prediction';
  message: string;
  overage?: number;
}

export interface DashboardAnalytics {
  categoryTotals: CategoryTotal[];
  monthlyTotals: MonthlyTotal[];
  totalSpending: number;
  currentMonthSpending: number;
  budget?: number;
  predictedSpending?: number;
  alerts: Alert[];
}

export interface AnalyticsResponse {
  success: boolean;
  data: DashboardAnalytics;
}

class AnalyticsService {
  async getDashboardAnalytics(filters?: {
    startDate?: string;
    endDate?: string;
  }): Promise<DashboardAnalytics> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const response = await axios.get<AnalyticsResponse>(
      `${API_URL}/analytics/dashboard${params.toString() ? `?${params.toString()}` : ''}`,
      { headers: authService.getAuthHeader() }
    );
    return response.data.data;
  }

  async getCategoryAggregation(filters?: {
    startDate?: string;
    endDate?: string;
  }): Promise<CategoryTotal[]> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const response = await axios.get<{ success: boolean; data: { categoryTotals: CategoryTotal[] } }>(
      `${API_URL}/analytics/categories${params.toString() ? `?${params.toString()}` : ''}`,
      { headers: authService.getAuthHeader() }
    );
    return response.data.data.categoryTotals;
  }

  async getMonthlyAggregation(filters?: {
    startDate?: string;
    endDate?: string;
  }): Promise<MonthlyTotal[]> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);

    const response = await axios.get<{ success: boolean; data: { monthlyTotals: MonthlyTotal[] } }>(
      `${API_URL}/analytics/monthly${params.toString() ? `?${params.toString()}` : ''}`,
      { headers: authService.getAuthHeader() }
    );
    return response.data.data.monthlyTotals;
  }
}

export default new AnalyticsService();
