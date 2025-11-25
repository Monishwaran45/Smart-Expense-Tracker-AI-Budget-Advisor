import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Dashboard from '../../pages/Dashboard';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';

// Mock axios
vi.mock('axios');
const mockedAxios = vi.mocked(axios, true);

describe('Budget Integration Tests', () => {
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

  describe('Set Budget', () => {
    it('should successfully set a monthly budget', async () => {
      const user = userEvent.setup();
      
      // Mock initial analytics data (no budget)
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

      // Mock budget retrieval (no budget set)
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

      // Mock successful budget setting
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Budget set successfully'
        }
      });

      // Mock updated budget retrieval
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

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Dashboard />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Wait for initial load
      await waitFor(() => {
        expect(mockedAxios.get).toHaveBeenCalled();
      });

      // Find and fill budget input
      const budgetInput = screen.getByLabelText(/budget/i);
      await user.type(budgetInput, '2000');

      // Submit budget
      const setBudgetButton = screen.getByRole('button', { name: /set budget/i });
      await user.click(setBudgetButton);

      // Verify API call
      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.stringContaining('/budget/set'),
          { monthlyBudget: 2000 },
          expect.any(Object)
        );
      });

      // Verify budget is displayed
      await waitFor(() => {
        expect(screen.getByText(/\$2,000/)).toBeInTheDocument();
      });
    });
  });

  describe('Display Budget Progress', () => {
    it('should display budget meter with correct percentage', async () => {
      // Mock analytics data with expenses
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

      // Mock budget with current spending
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

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Dashboard />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Verify budget meter displays correct information
      await waitFor(() => {
        expect(screen.getByText(/\$800/)).toBeInTheDocument();
        expect(screen.getByText(/\$2,000/)).toBeInTheDocument();
        expect(screen.getByText(/40%/)).toBeInTheDocument();
      });
    });

    it('should show warning when spending exceeds 80% of budget', async () => {
      // Mock analytics data with high spending
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            categoryTotals: [{ category: 'Bills', total: 1700, count: 1 }],
            monthlyTotals: [{ year: 2024, month: 1, total: 1700, count: 1 }],
            totalSpending: 1700,
            currentMonthSpending: 1700,
            alerts: []
          }
        }
      });

      // Mock budget with high spending
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            monthlyBudget: 2000,
            currentSpending: 1700,
            percentageUsed: 85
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

      // Verify warning is displayed
      await waitFor(() => {
        expect(screen.getByText(/85%/)).toBeInTheDocument();
        // Budget meter should show warning state (typically yellow/orange)
      });
    });

    it('should show critical alert when budget is exceeded', async () => {
      // Mock analytics data with overspending
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            categoryTotals: [{ category: 'Bills', total: 2500, count: 1 }],
            monthlyTotals: [{ year: 2024, month: 1, total: 2500, count: 1 }],
            totalSpending: 2500,
            currentMonthSpending: 2500,
            alerts: []
          }
        }
      });

      // Mock budget exceeded
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            monthlyBudget: 2000,
            currentSpending: 2500,
            percentageUsed: 125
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

      // Verify critical alert is displayed
      await waitFor(() => {
        expect(screen.getByText(/125%/)).toBeInTheDocument();
        // Should show overage amount
        expect(screen.getByText(/\$500/)).toBeInTheDocument();
      });
    });
  });
});
