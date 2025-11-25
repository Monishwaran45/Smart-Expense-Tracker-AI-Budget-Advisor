import axios from 'axios';
import authService from './authService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface BudgetData {
  monthlyBudget: number;
  currentSpending: number;
  percentageUsed: number;
}

export interface SetBudgetResponse {
  success: boolean;
  data: {
    monthlyBudget: number;
  };
  message: string;
}

export interface GetBudgetResponse {
  success: boolean;
  data: BudgetData;
}

class BudgetService {
  async setBudget(monthlyBudget: number): Promise<SetBudgetResponse> {
    const response = await axios.post<SetBudgetResponse>(
      `${API_URL}/budget/set`,
      { monthlyBudget },
      { headers: authService.getAuthHeader() }
    );
    return response.data;
  }

  async getCurrentBudget(): Promise<BudgetData> {
    const response = await axios.get<GetBudgetResponse>(
      `${API_URL}/budget/current`,
      { headers: authService.getAuthHeader() }
    );
    return response.data.data;
  }
}

export default new BudgetService();
