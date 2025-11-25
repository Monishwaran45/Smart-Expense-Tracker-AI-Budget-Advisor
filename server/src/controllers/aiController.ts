import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware.js';
import aiService from '../services/aiService.js';
import Expense from '../models/Expense.js';
import Budget from '../models/Budget.js';

/**
 * Get spending prediction for the authenticated user
 * POST /ai/predict
 */
export const getPrediction = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Fetch all expenses for the user
    const expenses = await Expense.find({ userId }).sort({ date: 1 });

    if (expenses.length === 0) {
      res.status(200).json({
        success: true,
        data: {
          predicted_amount: 0,
          confidence: 0,
          message: 'No expense data available for prediction',
        },
      });
      return;
    }

    // Transform expenses to ML service format
    const expenseData = expenses.map(expense => ({
      amount: expense.amount,
      category: expense.category,
      date: expense.date.toISOString().split('T')[0], // YYYY-MM-DD format
    }));

    // Call ML service
    const prediction = await aiService.getPrediction(userId.toString(), expenseData);

    res.status(200).json({
      success: true,
      data: prediction,
    });
  } catch (error) {
    console.error('Error in getPrediction:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    // Check if it's an ML service unavailability error
    if (errorMessage.includes('ML Service unavailable')) {
      res.status(503).json({
        success: false,
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'AI prediction service is temporarily unavailable. Please try again later.',
        },
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: {
        code: 'PREDICTION_ERROR',
        message: 'Unable to generate prediction at this time',
      },
    });
  }
};

/**
 * Get budget advice for the authenticated user
 * POST /ai/advice
 */
export const getAdvice = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Fetch user's budget
    const budgetDoc = await Budget.findOne({ userId });

    if (!budgetDoc) {
      res.status(400).json({
        success: false,
        error: {
          code: 'NO_BUDGET',
          message: 'Please set a monthly budget before requesting advice',
        },
      });
      return;
    }

    // Fetch all expenses for the user
    const expenses = await Expense.find({ userId }).sort({ date: 1 });

    if (expenses.length === 0) {
      res.status(200).json({
        success: true,
        data: {
          suggestions: [],
          top_categories: [],
          category_forecasts: {},
          message: 'No expense data available for advice generation',
        },
      });
      return;
    }

    // Transform expenses to ML service format
    const expenseData = expenses.map(expense => ({
      amount: expense.amount,
      category: expense.category,
      date: expense.date.toISOString().split('T')[0], // YYYY-MM-DD format
    }));

    // Call ML service
    const advice = await aiService.getAdvice(
      userId.toString(),
      budgetDoc.monthlyBudget,
      expenseData
    );

    res.status(200).json({
      success: true,
      data: advice,
    });
  } catch (error) {
    console.error('Error in getAdvice:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    // Check if it's an ML service unavailability error
    if (errorMessage.includes('ML Service unavailable')) {
      res.status(503).json({
        success: false,
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'AI advice service is temporarily unavailable. Please try again later.',
        },
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: {
        code: 'ADVICE_ERROR',
        message: 'Unable to generate advice at this time',
      },
    });
  }
};
