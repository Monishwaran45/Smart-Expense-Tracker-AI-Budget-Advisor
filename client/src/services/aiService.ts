import axios from 'axios';
import authService from './authService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface PredictionData {
  predicted_amount: number;
  confidence: number;
  message?: string;
}

export interface Suggestion {
  category: string;
  current_spending: number;
  suggested_reduction: number;
  percentage: number;
  message: string;
}

export interface AdviceData {
  suggestions: Suggestion[];
  top_categories: string[];
  category_forecasts?: Record<string, number>;
  message?: string;
}

export interface PredictionResponse {
  success: boolean;
  data: PredictionData;
  error?: {
    code: string;
    message: string;
  };
}

export interface AdviceResponse {
  success: boolean;
  data: AdviceData;
  error?: {
    code: string;
    message: string;
  };
}

class AIService {
  async getPrediction(): Promise<PredictionData> {
    try {
      const response = await axios.post<PredictionResponse>(
        `${API_URL}/ai/predict`,
        {},
        { headers: authService.getAuthHeader() }
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(error.response.data.error?.message || 'Failed to get prediction');
      }
      throw new Error('Failed to get prediction');
    }
  }

  async getAdvice(): Promise<AdviceData> {
    try {
      const response = await axios.post<AdviceResponse>(
        `${API_URL}/ai/advice`,
        {},
        { headers: authService.getAuthHeader() }
      );
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(error.response.data.error?.message || 'Failed to get advice');
      }
      throw new Error('Failed to get advice');
    }
  }
}

export default new AIService();
