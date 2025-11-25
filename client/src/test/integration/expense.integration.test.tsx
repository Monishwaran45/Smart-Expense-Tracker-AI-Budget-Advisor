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

describe('Expense CRUD Integration Tests', () => {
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

  describe('Create Expense', () => {
    it('should successfully create a new expense', async () => {
      const user = userEvent.setup();
      
      // Mock initial expense list (empty)
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: { expenses: [] }
        }
      });

      // Mock successful expense creation
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenseId: 'exp123',
            amount: 50.00,
            category: 'Food',
            date: '2024-01-15',
            description: 'Lunch at restaurant'
          },
          message: 'Expense added successfully'
        }
      });

      // Mock updated expense list
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [{
              id: 'exp123',
              amount: 50.00,
              category: 'Food',
              date: '2024-01-15',
              description: 'Lunch at restaurant'
            }]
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

      // Wait for initial load
      await waitFor(() => {
        expect(mockedAxios.get).toHaveBeenCalled();
      });

      // Click add expense button (get the first one in the header)
      const addButtons = screen.getAllByRole('button', { name: /add expense/i });
      await user.click(addButtons[0]);

      // Fill in expense form
      const amountInput = screen.getByLabelText(/amount/i);
      const categorySelect = screen.getByLabelText(/category/i);
      const dateInput = screen.getByLabelText(/date/i);
      const descriptionInput = screen.getByLabelText(/description/i);

      await user.clear(amountInput);
      await user.type(amountInput, '50');
      await user.selectOptions(categorySelect, 'Food');
      await user.clear(dateInput);
      await user.type(dateInput, '2024-01-15');
      await user.clear(descriptionInput);
      await user.type(descriptionInput, 'Lunch at restaurant');

      // Wait for form to be valid
      await waitFor(() => {
        const submitButtons = screen.getAllByRole('button', { name: /add expense/i });
        const submitButton = submitButtons.find(btn => btn.getAttribute('type') === 'submit');
        expect(submitButton).not.toBeDisabled();
      });

      // Submit form - get the submit button inside the form (type="submit")
      const submitButtons = screen.getAllByRole('button', { name: /add expense/i });
      const submitButton = submitButtons.find(btn => btn.getAttribute('type') === 'submit');
      if (submitButton) {
        await user.click(submitButton);
      }

      // Verify API call
      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.stringContaining('/expense/add'),
          expect.objectContaining({
            amount: 50,
            category: 'Food',
            date: '2024-01-15',
            description: 'Lunch at restaurant'
          }),
          expect.any(Object)
        );
      });

      // Verify expense appears in list
      await waitFor(() => {
        expect(screen.getByText('Lunch at restaurant')).toBeInTheDocument();
        expect(screen.getByText('$50.00')).toBeInTheDocument();
      });
    });
  });

  describe('Read Expenses', () => {
    it('should display list of expenses', async () => {
      // Mock expense list
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [
              {
                id: 'exp1',
                amount: 50.00,
                category: 'Food',
                date: '2024-01-15',
                description: 'Lunch at restaurant'
              }
            ]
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

      // Verify expense is displayed
      await waitFor(() => {
        expect(screen.getByText('Lunch at restaurant')).toBeInTheDocument();
        expect(screen.getByText('$50.00')).toBeInTheDocument();
      });
    });
  });

  describe('Update Expense', () => {
    it('should successfully update an existing expense', async () => {
      const user = userEvent.setup();
      
      // Mock initial expense list
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [{
              id: 'exp123',
              amount: 50.00,
              category: 'Food',
              date: '2024-01-15',
              description: 'Lunch'
            }]
          }
        }
      });

      // Mock successful update
      mockedAxios.put.mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Expense updated successfully'
        }
      });

      // Mock updated expense list
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [{
              id: 'exp123',
              amount: 75.00,
              category: 'Food',
              date: '2024-01-15',
              description: 'Dinner'
            }]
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
        expect(screen.getByText('$50.00')).toBeInTheDocument();
      });

      // Click edit button (get all and click the first one)
      const editButtons = screen.getAllByRole('button', { name: /edit/i });
      await user.click(editButtons[0]);

      // Update expense fields
      const amountInput = screen.getByLabelText(/amount/i);
      const descriptionInput = screen.getByLabelText(/description/i);

      await user.clear(amountInput);
      await user.type(amountInput, '75');
      await user.clear(descriptionInput);
      await user.type(descriptionInput, 'Dinner');

      // Submit update
      const updateButton = screen.getByRole('button', { name: /update/i });
      await user.click(updateButton);

      // Verify API call
      await waitFor(() => {
        expect(mockedAxios.put).toHaveBeenCalled();
        const putCall = mockedAxios.put.mock.calls[0];
        expect(putCall[0]).toContain('/expense/update/');
        expect(putCall[1]).toMatchObject({
          amount: 75,
          description: 'Dinner'
        });
      });

      // Verify updated expense appears
      await waitFor(() => {
        expect(screen.getByText('Dinner')).toBeInTheDocument();
        expect(screen.getByText('$75.00')).toBeInTheDocument();
      });
    });
  });

  describe('Delete Expense', () => {
    it('should successfully delete an expense', async () => {
      const user = userEvent.setup();
      
      // Mock initial expense list
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            expenses: [{
              id: 'exp123',
              amount: 50.00,
              category: 'Food',
              date: '2024-01-15',
              description: 'Lunch'
            }]
          }
        }
      });

      // Mock successful deletion
      mockedAxios.delete.mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Expense deleted successfully'
        }
      });

      // Mock empty expense list after deletion
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          success: true,
          data: { expenses: [] }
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
        expect(screen.getByText('$50.00')).toBeInTheDocument();
      });

      // Mock window.confirm to return true
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

      // Click delete button (get all and click the first one)
      const deleteButtons = screen.getAllByRole('button', { name: /delete/i });
      await user.click(deleteButtons[0]);

      // Verify confirm was called
      expect(confirmSpy).toHaveBeenCalled();

      // Verify API call
      await waitFor(() => {
        expect(mockedAxios.delete).toHaveBeenCalled();
      });

      confirmSpy.mockRestore();

      // Verify expense is removed from list
      await waitFor(() => {
        expect(screen.queryByText('Lunch')).not.toBeInTheDocument();
      });
    });
  });
});
