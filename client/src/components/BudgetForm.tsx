import React, { useState } from 'react';
import budgetService from '../services/budgetService';
import { useToast } from '../context/ToastContext';
import { handleApiError, getUserFriendlyMessage } from '../utils/errorHandler';

interface BudgetFormProps {
  currentBudget?: number;
  onBudgetSet: () => void;
}

const BudgetForm: React.FC<BudgetFormProps> = ({ currentBudget, onBudgetSet }) => {
  const [monthlyBudget, setMonthlyBudget] = useState<string>(
    currentBudget ? currentBudget.toString() : ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const { showSuccess, showError } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const budgetValue = parseFloat(monthlyBudget);

    // Validation
    if (isNaN(budgetValue) || budgetValue <= 0) {
      const errorMsg = 'Please enter a valid budget amount greater than 0';
      setError(errorMsg);
      showError(errorMsg);
      return;
    }

    setLoading(true);

    try {
      await budgetService.setBudget(budgetValue);
      showSuccess(
        currentBudget
          ? 'Budget updated successfully!'
          : 'Budget set successfully!'
      );
      onBudgetSet();
      setError('');
    } catch (err: any) {
      const apiError = handleApiError(err);
      const errorMessage = getUserFriendlyMessage(apiError);
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 card-hover">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">
        {currentBudget ? 'Update Monthly Budget' : 'Set Monthly Budget'}
      </h2>
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="monthlyBudget" className="block text-sm font-medium text-gray-700 mb-2">
            Monthly Budget Amount
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500 text-lg">
              $
            </span>
            <input
              type="number"
              id="monthlyBudget"
              value={monthlyBudget}
              onChange={(e) => setMonthlyBudget(e.target.value)}
              step="0.01"
              min="0.01"
              placeholder="Enter budget amount"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-smooth"
              required
              aria-label="Monthly budget amount"
            />
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md fade-in" role="alert">
            <div className="flex">
              <span className="text-red-400 mr-2">⚠️</span>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn w-full px-4 py-3 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          aria-label={loading ? 'Setting budget' : currentBudget ? 'Update budget' : 'Set budget'}
        >
          {loading && (
            <span className="spinner h-4 w-4 border-white mr-2 inline-block"></span>
          )}
          {loading ? 'Setting Budget...' : currentBudget ? 'Update Budget' : 'Set Budget'}
        </button>
      </form>
    </div>
  );
};

export default BudgetForm;
