import { Response } from 'express';
import Budget from '../models/Budget.js';
import Expense from '../models/Expense.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

// Set or update monthly budget
export const setBudget = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { monthlyBudget } = req.body;
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'User not authenticated',
        },
      });
      return;
    }

    // Upsert budget (create if doesn't exist, update if exists)
    const budget = await Budget.findOneAndUpdate(
      { userId },
      { monthlyBudget },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: {
        monthlyBudget: budget.monthlyBudget,
      },
      message: 'Budget set successfully',
    });
  } catch (error: any) {
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const field = Object.keys(error.errors)[0];
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error.errors[field].message,
          field,
        },
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'An error occurred while setting budget',
      },
    });
  }
};

// Get current budget with spending calculation
export const getCurrentBudget = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'User not authenticated',
        },
      });
      return;
    }

    // Find user's budget
    const budget = await Budget.findOne({ userId });

    if (!budget) {
      // Return default values when no budget is set
      res.status(200).json({
        success: true,
        data: {
          monthlyBudget: 0,
          currentSpending: 0,
          percentageUsed: 0,
          hasBudget: false,
        },
      });
      return;
    }

    // Calculate current month spending
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const expenses = await Expense.find({
      userId,
      date: {
        $gte: startOfMonth,
        $lte: endOfMonth,
      },
    });

    const currentSpending = expenses.reduce((total, expense) => total + expense.amount, 0);
    const percentageUsed = (currentSpending / budget.monthlyBudget) * 100;

    res.status(200).json({
      success: true,
      data: {
        monthlyBudget: budget.monthlyBudget,
        currentSpending,
        percentageUsed: Math.round(percentageUsed * 100) / 100, // Round to 2 decimal places
        hasBudget: true,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'An error occurred while retrieving budget',
      },
    });
  }
};
