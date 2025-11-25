import { Router } from 'express';
import { setBudget, getCurrentBudget } from '../controllers/budgetController.js';
import { setBudgetValidation, handleValidationErrors } from '../middleware/validationMiddleware.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

// All budget routes require authentication
router.use(authenticate);

// POST /budget/set - Set or update monthly budget
router.post('/set', setBudgetValidation, handleValidationErrors, setBudget);

// GET /budget/current - Get current budget with spending calculation
router.get('/current', getCurrentBudget);

export default router;
