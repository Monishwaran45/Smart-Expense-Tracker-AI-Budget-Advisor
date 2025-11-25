import axios from 'axios';
import authService from './authService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export enum ExpenseCategory {
  FOOD = 'Food',
  TRAVEL = 'Travel',
  SHOPPING = 'Shopping',
  ENTERTAINMENT = 'Entertainment',
  BILLS = 'Bills',
  HEALTHCARE = 'Healthcare',
  EDUCATION = 'Education',
  OTHER = 'Other',
}

export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AddExpenseData {
  amount: number;
  category: ExpenseCategory;
  date: string;
  description?: string;
}

export interface UpdateExpenseData {
  amount?: number;
  category?: ExpenseCategory;
  date?: string;
  description?: string;
}

export interface ExpenseResponse {
  success: boolean;
  data: {
    expenses: Expense[];
  };
}

export interface AddExpenseResponse {
  success: boolean;
  data: {
    expenseId: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    description: string;
  };
  message: string;
}

export interface UpdateExpenseResponse {
  success: boolean;
  data: {
    id: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    description: string;
  };
  message: string;
}

export interface DeleteExpenseResponse {
  success: boolean;
  message: string;
}

class ExpenseService {
  async addExpense(data: AddExpenseData): Promise<AddExpenseResponse> {
    const response = await axios.post<AddExpenseResponse>(
      `${API_URL}/expense/add`,
      data,
      { headers: authService.getAuthHeader() }
    );
    return response.data;
  }

  async getAllExpenses(filters?: {
    startDate?: string;
    endDate?: string;
    category?: ExpenseCategory;
  }): Promise<Expense[]> {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.category) params.append('category', filters.category);

    const response = await axios.get<ExpenseResponse>(
      `${API_URL}/expense/all${params.toString() ? `?${params.toString()}` : ''}`,
      { headers: authService.getAuthHeader() }
    );
    return response.data.data.expenses;
  }

  async updateExpense(id: string, data: UpdateExpenseData): Promise<UpdateExpenseResponse> {
    const response = await axios.put<UpdateExpenseResponse>(
      `${API_URL}/expense/update/${id}`,
      data,
      { headers: authService.getAuthHeader() }
    );
    return response.data;
  }

  async deleteExpense(id: string): Promise<DeleteExpenseResponse> {
    const response = await axios.delete<DeleteExpenseResponse>(
      `${API_URL}/expense/delete/${id}`,
      { headers: authService.getAuthHeader() }
    );
    return response.data;
  }

  async exportExpenses(): Promise<void> {
    const response = await axios.get(
      `${API_URL}/expense/export`,
      {
        headers: authService.getAuthHeader(),
        responseType: 'blob', // Important for file download
      }
    );

    // Create a blob from the response
    const blob = new Blob([response.data], { type: 'text/csv' });
    
    // Create a temporary URL for the blob
    const url = window.URL.createObjectURL(blob);
    
    // Create a temporary anchor element and trigger download
    const link = document.createElement('a');
    link.href = url;
    link.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
}

export default new ExpenseService();
