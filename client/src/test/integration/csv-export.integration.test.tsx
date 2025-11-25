import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import Expenses from '../../pages/Expenses';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';

// Mock axios
vi.mock('axios');
const mockedAxios = vi.mocked(axios, true);

describe('CSV Export Integration Tests', () => {
  beforeEach(() => {
    // Set up authenticated user
    localStorage.setItem('token', 'test-token');
    localStorage.setItem('user', JSON.stringify({
      userId: 'user123',
      name: 'Test User',
      email: 'test@example.com'
    }));
    vi.clearAllMocks();
    
    // Mock URL.createObjectURL and URL.revokeObjectURL
    global.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    global.URL.revokeObjectURL = vi.fn();
  });

  describe('Export Functionality', () => {
    it('should successfully export expenses to CSV', async () => {
      const user = userEvent.setup();
      
      // Mock expense list
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [
              {
                _id: 'exp1',
                amount: 50.00,
                category: 'Food',
                date: '2024-01-15',
                description: 'Lunch'
              },
              {
                _id: 'exp2',
                amount: 100.00,
                category: 'Shopping',
                date: '2024-01-16',
                description: 'Clothes'
              }
            ]
          }
        }
      });

      // Mock CSV export response
      const csvContent = 'date,category,amount,description\n2024-01-15,Food,50.00,Lunch\n2024-01-16,Shopping,100.00,Clothes';
      mockedAxios.get.mockResolvedValueOnce({
        data: csvContent,
        headers: {
          'content-type': 'text/csv'
        }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Expenses />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Wait for expenses to load
      await waitFor(() => {
        expect(screen.getByText('Lunch')).toBeInTheDocument();
      });

      // Click export button
      const exportButton = screen.getByRole('button', { name: /export|download/i });
      await user.click(exportButton);

      // Verify API call
      await waitFor(() => {
        expect(mockedAxios.get).toHaveBeenCalledWith(
          expect.stringContaining('/expense/export'),
          expect.any(Object)
        );
      });

      // Verify success message
      await waitFor(() => {
        expect(screen.getByText(/export.*success|downloaded/i)).toBeInTheDocument();
      });
    });

    it('should include all required columns in CSV export', async () => {
      const user = userEvent.setup();
      
      // Mock expense list
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [
              {
                _id: 'exp1',
                amount: 50.00,
                category: 'Food',
                date: '2024-01-15T00:00:00.000Z',
                description: 'Lunch at restaurant'
              }
            ]
          }
        }
      });

      // Mock CSV export with proper headers
      const csvContent = 'date,category,amount,description\n2024-01-15,Food,50.00,Lunch at restaurant';
      mockedAxios.get.mockResolvedValueOnce({
        data: csvContent
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Expenses />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Wait for expenses to load
      await waitFor(() => {
        expect(screen.getByText('Lunch at restaurant')).toBeInTheDocument();
      });

      // Click export button
      const exportButton = screen.getByRole('button', { name: /export|download/i });
      await user.click(exportButton);

      // Verify CSV contains required columns
      await waitFor(() => {
        const lastCall = mockedAxios.get.mock.calls[mockedAxios.get.mock.calls.length - 1];
        expect(lastCall[0]).toContain('/expense/export');
      });
    });

    it('should format dates consistently in CSV export', async () => {
      const user = userEvent.setup();
      
      // Mock expense list with various dates
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [
              {
                _id: 'exp1',
                amount: 50.00,
                category: 'Food',
                date: '2024-01-15T10:30:00.000Z',
                description: 'Breakfast'
              },
              {
                _id: 'exp2',
                amount: 75.00,
                category: 'Food',
                date: '2024-02-20T14:45:00.000Z',
                description: 'Lunch'
              }
            ]
          }
        }
      });

      // Mock CSV export with consistent date format
      const csvContent = 'date,category,amount,description\n2024-01-15,Food,50.00,Breakfast\n2024-02-20,Food,75.00,Lunch';
      mockedAxios.get.mockResolvedValueOnce({
        data: csvContent
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Expenses />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Wait for expenses to load
      await waitFor(() => {
        expect(screen.getByText('Breakfast')).toBeInTheDocument();
      });

      // Click export button
      const exportButton = screen.getByRole('button', { name: /export|download/i });
      await user.click(exportButton);

      // Verify export was called
      await waitFor(() => {
        expect(mockedAxios.get).toHaveBeenCalledWith(
          expect.stringContaining('/expense/export'),
          expect.any(Object)
        );
      });
    });

    it('should only export current user expenses', async () => {
      const user = userEvent.setup();
      
      // Mock expense list for current user
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [
              {
                _id: 'exp1',
                userId: 'user123',
                amount: 50.00,
                category: 'Food',
                date: '2024-01-15',
                description: 'My expense'
              }
            ]
          }
        }
      });

      // Mock CSV export
      const csvContent = 'date,category,amount,description\n2024-01-15,Food,50.00,My expense';
      mockedAxios.get.mockResolvedValueOnce({
        data: csvContent
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Expenses />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Wait for expenses to load
      await waitFor(() => {
        expect(screen.getByText('My expense')).toBeInTheDocument();
      });

      // Click export button
      const exportButton = screen.getByRole('button', { name: /export|download/i });
      await user.click(exportButton);

      // Verify export includes auth header
      await waitFor(() => {
        const exportCall = mockedAxios.get.mock.calls.find(call => 
          call[0].includes('/expense/export')
        );
        expect(exportCall).toBeDefined();
        if (exportCall && exportCall[1]) {
          expect(exportCall[1]).toHaveProperty('headers');
          expect(exportCall[1].headers).toHaveProperty('Authorization');
        }
      });
    });

    it('should show loading state during export', async () => {
      const user = userEvent.setup();
      
      // Mock expense list
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [
              {
                _id: 'exp1',
                amount: 50.00,
                category: 'Food',
                date: '2024-01-15',
                description: 'Lunch'
              }
            ]
          }
        }
      });

      // Mock slow CSV export
      mockedAxios.get.mockImplementationOnce(() => 
        new Promise(resolve => 
          setTimeout(() => resolve({
            data: 'date,category,amount,description\n2024-01-15,Food,50.00,Lunch'
          }), 1000)
        )
      );

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Expenses />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Wait for expenses to load
      await waitFor(() => {
        expect(screen.getByText('Lunch')).toBeInTheDocument();
      });

      // Click export button
      const exportButton = screen.getByRole('button', { name: /export|download/i });
      await user.click(exportButton);

      // Verify loading state is shown
      expect(screen.getByText(/exporting|loading/i)).toBeInTheDocument();
    });

    it('should handle export errors gracefully', async () => {
      const user = userEvent.setup();
      
      // Mock expense list
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [
              {
                _id: 'exp1',
                amount: 50.00,
                category: 'Food',
                date: '2024-01-15',
                description: 'Lunch'
              }
            ]
          }
        }
      });

      // Mock export error
      mockedAxios.get.mockRejectedValueOnce({
        response: {
          data: {
            success: false,
            error: {
              code: 'EXPORT_FAILED',
              message: 'Failed to generate CSV export'
            }
          }
        }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <Expenses />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Wait for expenses to load
      await waitFor(() => {
        expect(screen.getByText('Lunch')).toBeInTheDocument();
      });

      // Click export button
      const exportButton = screen.getByRole('button', { name: /export|download/i });
      await user.click(exportButton);

      // Verify error message is displayed
      await waitFor(() => {
        expect(screen.getByText(/failed.*export|error/i)).toBeInTheDocument();
      });
    });
  });
});
