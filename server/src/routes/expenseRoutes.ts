import { Router } from 'express';
import {
  addExpense,
  getAllExpenses,
  updateExpense,
  deleteExpense,
  exportExpenses,
} from '../controllers/expenseController.js';
import {
  addExpenseValidation,
  updateExpenseValidation,
  handleValidationErrors,
} from '../middleware/validationMiddleware.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

// All expense routes require authentication
router.use(authenticate);

// POST /expense/add - Add new expense
router.post('/add', addExpenseValidation, handleValidationErrors, addExpense);

// GET /expense/all - Get all expenses for authenticated user
router.get('/all', getAllExpenses);

// PUT /expense/update/:id - Update existing expense
router.put(
  '/update/:id',
  updateExpenseValidation,
  handleValidationErrors,
  updateExpense
);

// DELETE /expense/delete/:id - Delete expense
router.delete('/delete/:id', deleteExpense);

// GET /expense/export - Export expenses to CSV
router.get('/export', exportExpenses);

export default router;
