import { Router } from 'express';
import {
  getCategoryAggregation,
  getMonthlyAggregation,
  getDashboardAnalytics,
} from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

// All analytics routes require authentication
router.use(authenticate);

// GET /analytics/categories - Get category-wise aggregation
router.get('/categories', getCategoryAggregation);

// GET /analytics/monthly - Get monthly expense aggregation
router.get('/monthly', getMonthlyAggregation);

// GET /analytics/dashboard - Get combined dashboard analytics
router.get('/dashboard', getDashboardAnalytics);

export default router;
