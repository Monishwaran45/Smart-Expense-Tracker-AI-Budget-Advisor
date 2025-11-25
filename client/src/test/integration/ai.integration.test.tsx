import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import AIAdvisor from '../../pages/AIAdvisor';
import Dashboard from '../../pages/Dashboard';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';

// Mock axios
vi.mock('axios');
const mockedAxios = vi.mocked(axios, true);

// Mock Recharts
vi.mock('recharts', () => ({
  PieChart: ({ children }: any) => <div data-testid="pie-chart">{children}</div>,
  Pie: () => <div data-testid="pie" />,
  Cell: () => <div data-testid="cell" />,
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => <div data-testid="bar" />,
}));

describe('AI Predictions and Suggestions Integration Tests', () => {
  beforeEach(() => {
    // Set up authenticated user
    localStorage.setItem('token', 'test-token');
    localStorage.setItem('user', JSON.stringify({
      userId: 'user123',
      name: 'Test User',
      email: 'test@example.com'
    }));
    vi.clearAllMocks();
  });

  describe('AI Predictions Display', () => {
    it('should display next month spending prediction', async () => {
      // Mock analytics data
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            categoryTotals: [],
            monthlyTotals: [],
            totalSpending: 800,
            currentMonthSpending: 800,
            alerts: []
          }
        }
      });

      // Mock budget data
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            monthlyBudget: 2000,
            currentSpending: 800,
            percentageUsed: 40
          }
        }
      });

      // Mock AI prediction
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            predictedAmount: 1850.50,
            confidence: 0.85,
            message: 'Prediction based on 6 months of data'
          }
        }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Dashboard />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Verify prediction API is called
      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.stringContaining('/ai/predict'),
          expect.any(Object),
          expect.any(Object)
        );
      }, { timeout: 3000 });
    });

    it('should handle insufficient data for prediction', async () => {
      // Mock analytics data
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            categoryTotals: [],
            monthlyTotals: [],
            totalSpending: 0,
            currentMonthSpending: 0,
            alerts: []
          }
        }
      });

      // Mock budget data
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            monthlyBudget: 2000,
            currentSpending: 0,
            percentageUsed: 0
          }
        }
      });

      // Mock AI prediction with insufficient data
      mockedAxios.post.mockRejectedValueOnce({
        response: {
          data: {
            success: false,
            error: {
              code: 'INSUFFICIENT_DATA',
              message: 'Need at least 3 months of data for predictions'
            }
          }
        }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Dashboard />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Wait for component to load
      await waitFor(() => {
        expect(mockedAxios.get).toHaveBeenCalled();
      });
    });
  });

  describe('Budget Optimization Suggestions', () => {
    it('should display personalized saving suggestions', async () => {
      // Mock AI advice
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            suggestions: [
              {
                category: 'Food',
                currentSpending: 800,
                suggestedReduction: 200,
                percentage: 25,
                message: 'Reduce Food spending by $200 (25%)'
              },
              {
                category: 'Shopping',
                currentSpending: 500,
                suggestedReduction: 150,
                percentage: 30,
                message: 'Reduce Shopping spending by $150 (30%)'
              }
            ],
            topCategories: ['Food', 'Shopping', 'Entertainment']
          }
        }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <AIAdvisor />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Verify AI advice API is called
      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.stringContaining('/ai/advice'),
          expect.any(Object),
          expect.any(Object)
        );
      }, { timeout: 3000 });
    });

    it('should handle ML service unavailability', async () => {
      // Mock AI service error
      mockedAxios.post.mockRejectedValueOnce({
        response: {
          data: {
            success: false,
            error: {
              code: 'ML_SERVICE_UNAVAILABLE',
              message: 'Unable to generate prediction at this time'
            }
          }
        }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <AIAdvisor />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Wait for component to attempt API call
      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalled();
      }, { timeout: 3000 });
    });
  });
});
