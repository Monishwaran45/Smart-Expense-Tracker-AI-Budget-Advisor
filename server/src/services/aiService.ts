import axios, { AxiosError } from 'axios';

interface ExpenseData {
  amount: number;
  category: string;
  date: string;
}

interface PredictionResponse {
  predicted_amount: number;
  confidence: number;
  message: string;
}

interface Suggestion {
  category: string;
  current_spending: number;
  suggested_reduction: number;
  percentage: number;
  message: string;
}

interface AdviceResponse {
  suggestions: Suggestion[];
  top_categories: string[];
  category_forecasts: Record<string, number>;
}

// Cache structure
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

class AIService {
  private mlServiceUrl: string;
  private cache: Map<string, CacheEntry<any>>;
  private cacheTTL: number = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  private maxRetries: number = 3;
  private baseDelay: number = 1000; // 1 second

  constructor() {
    this.mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';
    this.cache = new Map();
  }

  /**
   * Sleep for exponential backoff
   */
  private async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Calculate exponential backoff delay
   */
  private getBackoffDelay(attempt: number): number {
    return this.baseDelay * Math.pow(2, attempt);
  }

  /**
   * Get cached data if available and not expired
   */
  private getCachedData<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }

    const now = Date.now();
    if (now - entry.timestamp > this.cacheTTL) {
      // Cache expired
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  /**
   * Set cached data with current timestamp
   */
  private setCachedData<T>(key: string, data: T): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  /**
   * Make HTTP request with retry logic and exponential backoff
   */
  private async makeRequestWithRetry<T>(
    method: 'get' | 'post',
    endpoint: string,
    data?: any
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        const url = `${this.mlServiceUrl}${endpoint}`;
        const response = await axios({
          method,
          url,
          data,
          timeout: 30000, // 30 second timeout
        });

        return response.data as T;
      } catch (error) {
        lastError = error as Error;
        
        const axiosError = error as AxiosError;
        
        // Don't retry on client errors (4xx)
        if (axiosError.response && axiosError.response.status >= 400 && axiosError.response.status < 500) {
          throw new Error(`ML Service error: ${axiosError.response.data || axiosError.message}`);
        }

        // If this is not the last attempt, wait before retrying
        if (attempt < this.maxRetries - 1) {
          const delay = this.getBackoffDelay(attempt);
          console.log(`ML Service request failed (attempt ${attempt + 1}/${this.maxRetries}). Retrying in ${delay}ms...`);
          await this.sleep(delay);
        }
      }
    }

    // All retries failed
    throw new Error(`ML Service unavailable after ${this.maxRetries} attempts: ${lastError?.message}`);
  }

  /**
   * Get spending prediction from ML service
   */
  async getPrediction(userId: string, expenses: ExpenseData[]): Promise<PredictionResponse> {
    // Check cache first
    const cacheKey = `prediction:${userId}`;
    const cachedData = this.getCachedData<PredictionResponse>(cacheKey);
    
    if (cachedData) {
      console.log('Returning cached prediction for user:', userId);
      return cachedData;
    }

    try {
      const response = await this.makeRequestWithRetry<PredictionResponse>(
        'post',
        '/predict',
        {
          user_id: userId,
          expenses,
        }
      );

      // Cache successful response
      this.setCachedData(cacheKey, response);

      return response;
    } catch (error) {
      console.error('Error getting prediction:', error);
      throw error;
    }
  }

  /**
   * Get budget advice from ML service
   */
  async getAdvice(userId: string, budget: number, expenses: ExpenseData[]): Promise<AdviceResponse> {
    // Check cache first
    const cacheKey = `advice:${userId}:${budget}`;
    const cachedData = this.getCachedData<AdviceResponse>(cacheKey);
    
    if (cachedData) {
      console.log('Returning cached advice for user:', userId);
      return cachedData;
    }

    try {
      const response = await this.makeRequestWithRetry<AdviceResponse>(
        'post',
        '/advice',
        {
          user_id: userId,
          budget,
          expenses,
        }
      );

      // Cache successful response
      this.setCachedData(cacheKey, response);

      return response;
    } catch (error) {
      console.error('Error getting advice:', error);
      throw error;
    }
  }

  /**
   * Check if ML service is available
   */
  async healthCheck(): Promise<boolean> {
    try {
      await axios.get(`${this.mlServiceUrl}/health`, { timeout: 5000 });
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export default new AIService();
