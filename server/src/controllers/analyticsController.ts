import { Response } from 'express';
import Expense from '../models/Expense.js';
import Budget from '../models/Budget.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import alertService from '../services/alertService.js';
import aiService from '../services/aiService.js';

// Get category-wise aggregation
export const getCategoryAggregation = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Extract query parameters for filtering
    const { startDate, endDate } = req.query;

    // Build query
    const matchQuery: any = { userId };

    // Add date range filter if provided
    if (startDate || endDate) {
      matchQuery.date = {};
      if (startDate) {
        matchQuery.date.$gte = new Date(startDate as string);
      }
      if (endDate) {
        matchQuery.date.$lte = new Date(endDate as string);
      }
    }

    // Aggregate expenses by category
    const categoryTotals = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: 1,
          count: 1,
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        categoryTotals,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'An error occurred while aggregating category data',
      },
    });
  }
};

// Get monthly expense aggregation
export const getMonthlyAggregation = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Extract query parameters for filtering
    const { startDate, endDate } = req.query;

    // Build query
    const matchQuery: any = { userId };

    // Add date range filter if provided
    if (startDate || endDate) {
      matchQuery.date = {};
      if (startDate) {
        matchQuery.date.$gte = new Date(startDate as string);
      }
      if (endDate) {
        matchQuery.date.$lte = new Date(endDate as string);
      }
    }

    // Aggregate expenses by month
    const monthlyTotals = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          total: 1,
          count: 1,
        },
      },
      { $sort: { year: 1, month: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        monthlyTotals,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'An error occurred while aggregating monthly data',
      },
    });
  }
};

// Get dashboard analytics (combines category and monthly data with alerts)
export const getDashboardAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Extract query parameters for filtering
    const { startDate, endDate } = req.query;

    // Build query
    const matchQuery: any = { userId };

    // Add date range filter if provided
    if (startDate || endDate) {
      matchQuery.date = {};
      if (startDate) {
        matchQuery.date.$gte = new Date(startDate as string);
      }
      if (endDate) {
        matchQuery.date.$lte = new Date(endDate as string);
      }
    }

    // Get category aggregation
    const categoryTotals = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          total: 1,
          count: 1,
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Get monthly aggregation
    const monthlyTotals = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          total: 1,
          count: 1,
        },
      },
      { $sort: { year: 1, month: 1 } },
    ]);

    // Calculate total spending
    const totalSpending = categoryTotals.reduce((sum, cat) => sum + cat.total, 0);

    // Get current month spending for alerts
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const currentMonthExpenses = await Expense.aggregate([
      {
        $match: {
          userId,
          date: {
            $gte: currentMonthStart,
            $lte: currentMonthEnd,
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ]);

    const currentMonthSpending = currentMonthExpenses.length > 0 ? currentMonthExpenses[0].total : 0;

    // Get user's budget
    const budgetDoc = await Budget.findOne({ userId });

    // Generate alerts if budget is set
    let alerts: any[] = [];
    let predictedSpending: number | undefined;

    if (budgetDoc) {
      // Try to get prediction from AI service
      try {
        const allExpenses = await Expense.find({ userId }).sort({ date: 1 });
        if (allExpenses.length > 0) {
          const expenseData = allExpenses.map(expense => ({
            amount: expense.amount,
            category: expense.category,
            date: expense.date.toISOString().split('T')[0],
          }));

          const prediction = await aiService.getPrediction(userId.toString(), expenseData);
          predictedSpending = prediction.predicted_amount;
        }
      } catch (error) {
        // If prediction fails, continue without it
        console.log('Could not fetch prediction for alerts:', error);
      }

      // Generate alerts
      alerts = alertService.generateAlerts(
        currentMonthSpending,
        budgetDoc.monthlyBudget,
        predictedSpending
      );
    }

    res.status(200).json({
      success: true,
      data: {
        categoryTotals,
        monthlyTotals,
        totalSpending,
        currentMonthSpending,
        budget: budgetDoc?.monthlyBudget,
        predictedSpending,
        alerts,
      },
    });
  } catch (error) {
    console.error('Error in getDashboardAnalytics:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'An error occurred while fetching dashboard analytics',
      },
    });
  }
};
