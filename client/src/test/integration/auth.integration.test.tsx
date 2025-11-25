import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import LoginForm from '../../components/LoginForm';
import RegisterForm from '../../components/RegisterForm';
import { AuthProvider } from '../../context/AuthContext';
import { ToastProvider } from '../../context/ToastContext';

// Mock axios
vi.mock('axios');
const mockedAxios = vi.mocked(axios, true);

describe('Authentication Integration Tests', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('Registration Flow', () => {
    it('should successfully register a new user and store credentials', async () => {
      const user = userEvent.setup();
      
      // Mock successful registration response
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            userId: 'user123',
            name: 'John Doe',
            email: 'john@example.com',
            token: 'jwt-token-123'
          },
          message: 'Registration successful'
        }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <RegisterForm />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Fill in registration form
      const nameInput = screen.getByLabelText(/name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /register/i });

      await user.type(nameInput, 'John Doe');
      await user.type(emailInput, 'john@example.com');
      await user.type(passwordInput, 'password123');
      await user.click(submitButton);

      // Wait for API call
      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.stringContaining('/auth/register'),
          {
            name: 'John Doe',
            email: 'john@example.com',
            password: 'password123'
          }
        );
      });

      // Verify token and user are stored in localStorage
      await waitFor(() => {
        expect(localStorage.getItem('token')).toBe('jwt-token-123');
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        expect(storedUser.userId).toBe('user123');
        expect(storedUser.name).toBe('John Doe');
        expect(storedUser.email).toBe('john@example.com');
      });
    });

    it('should display error message on registration failure', async () => {
      const user = userEvent.setup();
      
      // Mock failed registration response
      mockedAxios.post.mockRejectedValueOnce({
        response: {
          data: {
            success: false,
            error: {
              code: 'DUPLICATE_EMAIL',
              message: 'Email already exists'
            }
          }
        }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <RegisterForm />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Fill in registration form
      const nameInput = screen.getByLabelText(/name/i);
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /register/i });

      await user.type(nameInput, 'John Doe');
      await user.type(emailInput, 'existing@example.com');
      await user.type(passwordInput, 'password123');
      await user.click(submitButton);

      // Verify error is displayed
      await waitFor(() => {
        expect(screen.getByText(/email already exists/i)).toBeInTheDocument();
      });

      // Verify no credentials are stored
      expect(localStorage.getItem('token')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });
  });

  describe('Login Flow', () => {
    it('should successfully login user and store credentials', async () => {
      const user = userEvent.setup();
      
      // Mock successful login response
      mockedAxios.post.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            userId: 'user456',
            name: 'Jane Smith',
            email: 'jane@example.com',
            token: 'jwt-token-456'
          },
          message: 'Login successful'
        }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <LoginForm />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Fill in login form
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /login/i });

      await user.type(emailInput, 'jane@example.com');
      await user.type(passwordInput, 'password456');
      await user.click(submitButton);

      // Wait for API call
      await waitFor(() => {
        expect(mockedAxios.post).toHaveBeenCalledWith(
          expect.stringContaining('/auth/login'),
          {
            email: 'jane@example.com',
            password: 'password456'
          }
        );
      });

      // Verify token and user are stored in localStorage
      await waitFor(() => {
        expect(localStorage.getItem('token')).toBe('jwt-token-456');
        const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
        expect(storedUser.userId).toBe('user456');
        expect(storedUser.name).toBe('Jane Smith');
      });
    });

    it('should display error message on invalid credentials', async () => {
      const user = userEvent.setup();
      
      // Mock failed login response
      mockedAxios.post.mockRejectedValueOnce({
        response: {
          data: {
            success: false,
            error: {
              code: 'INVALID_CREDENTIALS',
              message: 'Invalid email or password'
            }
          }
        }
      });

      render(
        <BrowserRouter>
          <AuthProvider>
            <ToastProvider>
              <LoginForm />
            </ToastProvider>
          </AuthProvider>
        </BrowserRouter>
      );

      // Fill in login form with invalid credentials
      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/password/i);
      const submitButton = screen.getByRole('button', { name: /login/i });

      await user.type(emailInput, 'wrong@example.com');
      await user.type(passwordInput, 'wrongpassword');
      await user.click(submitButton);

      // Verify error is displayed
      await waitFor(() => {
        expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument();
      });

      // Verify no credentials are stored
      expect(localStorage.getItem('token')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
    });
  });
});
