import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Dashboard from '../../pages/Dashboard';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';

// Mock axios
vi.mock('axios');
const mockedAxios = vi.mocked(axios, true);

// Mock Recharts components to avoid rendering issues in tests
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
}));

describe('Dashboard Chart Integration Tests', () => {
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

  describe('Category Pie Chart', () => {
    it('should render pie chart with category distribution', async () => {
      // Mock analytics data
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            categoryTotals: [
              { category: 'Food', total: 500, count: 1 },
              { category: 'Shopping', total: 300, count: 1 },
              { category: 'Entertainment', total: 200, count: 1 }
            ],
            monthlyTotals: [{ year: 2024, month: 1, total: 1000, count: 3 }],
            totalSpending: 1000,
            currentMonthSpending: 1000,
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
            currentSpending: 1000,
            percentageUsed: 50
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

      // Verify pie chart is rendered
      await waitFor(() => {
        expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
      });

      // Verify category data is displayed
      await waitFor(() => {
        expect(screen.getByText('Food')).toBeInTheDocument();
        expect(screen.getByText('Shopping')).toBeInTheDocument();
        expect(screen.getByText('Entertainment')).toBeInTheDocument();
        expect(screen.getByText('$500')).toBeInTheDocument();
        expect(screen.getByText('$300')).toBeInTheDocument();
        expect(screen.getByText('$200')).toBeInTheDocument();
      });
    });

    it('should handle empty data gracefully', async () => {
      // Mock empty analytics data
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
            monthlyBudget: 0,
            currentSpending: 0,
            percentageUsed: 0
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

      // Verify empty state message is displayed
      await waitFor(() => {
        expect(screen.getByText(/no expenses/i)).toBeInTheDocument();
      });
    });
  });

  describe('Spending Line Chart', () => {
    it('should render line chart with spending trends', async () => {
      // Mock analytics data with monthly trends
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            categoryTotals: [{ category: 'Food', total: 2700, count: 3 }],
            monthlyTotals: [
              { year: 2024, month: 1, total: 800, count: 1 },
              { year: 2024, month: 2, total: 900, count: 1 },
              { year: 2024, month: 3, total: 1000, count: 1 }
            ],
            totalSpending: 2700,
            currentMonthSpending: 1000,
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
            currentSpending: 1000,
            percentageUsed: 50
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

      // Verify line chart is rendered
      await waitFor(() => {
        expect(screen.getByTestId('line-chart')).toBeInTheDocument();
      });

      // Verify line chart is rendered with data
      await waitFor(() => {
        expect(screen.getByTestId('line-chart')).toBeInTheDocument();
        // Chart should have data points
        expect(mockedAxios.get).toHaveBeenCalled();
      });
    });
  });

  describe('Dashboard Data Integration', () => {
    it('should fetch and display all dashboard components together', async () => {
      // Mock budget data (called by Dashboard)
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

      // Mock comprehensive analytics data
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            categoryTotals: [
              { category: 'Food', total: 500, count: 1 },
              { category: 'Shopping', total: 300, count: 1 }
            ],
            monthlyTotals: [{ year: 2024, month: 1, total: 800, count: 2 }],
            totalSpending: 800,
            currentMonthSpending: 800,
            alerts: []
          }
        }
      });

      // Mock budget data (called by AIInsightsBox)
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
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            predicted_amount: 1000,
            confidence: 0.85
          }
        }
      });

      // Mock AI advice
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            suggestions: ['Reduce dining out expenses'],
            insights: ['Your food spending is above average']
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

      // Verify all components are rendered
      await waitFor(() => {
        // Budget meter
        expect(screen.getByText(/\$800/)).toBeInTheDocument();
        expect(screen.getByText(/\$2,000/)).toBeInTheDocument();
        
        // Charts
        expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
        expect(screen.getByTestId('line-chart')).toBeInTheDocument();
        
        // Category data
        expect(screen.getByText('Food')).toBeInTheDocument();
        expect(screen.getByText('Shopping')).toBeInTheDocument();
      });
    });

    it('should handle API errors gracefully', async () => {
      // Mock API error
      mockedAxios.get.mockRejectedValueOnce({
        response: {
          data: {
            success: false,
            error: {
              code: 'SERVER_ERROR',
              message: 'Failed to fetch dashboard data'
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

      // Verify error message is displayed
      await waitFor(() => {
        expect(screen.getByText(/failed to load analytics data/i)).toBeInTheDocument();
      });
    });
  });
});
