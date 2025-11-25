import { Router } from 'express';
import { getPrediction, getAdvice } from '../controllers/aiController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

// All AI routes require authentication
router.use(authenticate);

// POST /ai/predict - Get spending prediction
router.post('/predict', getPrediction);

// POST /ai/advice - Get budget optimization advice
router.post('/advice', getAdvice);

export default router;
