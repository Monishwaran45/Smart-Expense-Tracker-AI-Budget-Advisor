import { Response } from 'express';
import Expense from '../models/Expense.js';
import mongoose from 'mongoose';
import { AuthRequest } from '../middleware/authMiddleware.js';

// Add new expense
export const addExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { amount, category, date, description } = req.body;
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

    // Create new expense
    const expense = await Expense.create({
      userId,
      amount,
      category,
      date,
      description: description || '',
    });

    res.status(201).json({
      success: true,
      data: {
        expenseId: expense._id,
        amount: expense.amount,
        category: expense.category,
        date: expense.date,
        description: expense.description,
      },
      message: 'Expense added successfully',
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
        message: 'An error occurred while adding expense',
      },
    });
  }
};

// Get all expenses for authenticated user
export const getAllExpenses = async (req: AuthRequest, res: Response): Promise<void> => {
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
    const { startDate, endDate, category } = req.query;

    // Build query
    const query: any = { userId };

    // Add date range filter if provided
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate as string);
      }
      if (endDate) {
        query.date.$lte = new Date(endDate as string);
      }
    }

    // Add category filter if provided
    if (category) {
      query.category = category;
    }

    // Retrieve expenses sorted by date (newest first)
    const expenses = await Expense.find(query).sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: {
        expenses: expenses.map((expense) => ({
          id: expense._id,
          amount: expense.amount,
          category: expense.category,
          date: expense.date,
          description: expense.description,
          createdAt: expense.createdAt,
          updatedAt: expense.updatedAt,
        })),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'An error occurred while retrieving expenses',
      },
    });
  }
};

// Update existing expense
export const updateExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { amount, category, date, description } = req.body;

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

    // Validate expense ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Invalid expense ID format',
        },
      });
      return;
    }

    // Find expense and verify ownership
    const expense = await Expense.findOne({ _id: id, userId });

    if (!expense) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Expense not found',
        },
      });
      return;
    }

    // Update fields if provided
    if (amount !== undefined) expense.amount = amount;
    if (category !== undefined) expense.category = category;
    if (date !== undefined) expense.date = date;
    if (description !== undefined) expense.description = description;

    // Save updated expense
    await expense.save();

    res.status(200).json({
      success: true,
      data: {
        id: expense._id,
        amount: expense.amount,
        category: expense.category,
        date: expense.date,
        description: expense.description,
      },
      message: 'Expense updated successfully',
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
        message: 'An error occurred while updating expense',
      },
    });
  }
};

// Delete expense
export const deleteExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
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

    // Validate expense ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_ID',
          message: 'Invalid expense ID format',
        },
      });
      return;
    }

    // Find and delete expense (verify ownership)
    const expense = await Expense.findOneAndDelete({ _id: id, userId });

    if (!expense) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Expense not found',
        },
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Expense deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'An error occurred while deleting expense',
      },
    });
  }
};

// Export expenses to CSV
export const exportExpenses = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Retrieve all expenses for the user, sorted by date
    const expenses = await Expense.find({ userId }).sort({ date: 1 });

    // Format date consistently (YYYY-MM-DD)
    const formatDate = (date: Date): string => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    // Escape CSV fields (handle commas, quotes, newlines)
    const escapeCSVField = (field: string | number): string => {
      const str = String(field);
      if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    // Generate CSV header
    const csvHeader = 'date,category,amount,description\n';

    // Generate CSV rows
    const csvRows = expenses.map((expense) => {
      const date = formatDate(expense.date);
      const category = escapeCSVField(expense.category);
      const amount = escapeCSVField(expense.amount);
      const description = escapeCSVField(expense.description || '');
      return `${date},${category},${amount},${description}`;
    }).join('\n');

    // Combine header and rows
    const csvContent = csvHeader + csvRows;

    // Set response headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses.csv');

    res.status(200).send(csvContent);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'An error occurred while exporting expenses',
      },
    });
  }
};
