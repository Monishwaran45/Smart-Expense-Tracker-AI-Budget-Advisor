import { Router } from 'express';
import { register, login } from '../controllers/authController.js';
import {
  registerValidation,
  loginValidation,
  handleValidationErrors,
} from '../middleware/validationMiddleware.js';

const router = Router();

// POST /auth/register - Register new user
router.post(
  '/register',
  registerValidation,
  handleValidationErrors,
  register
);

// POST /auth/login - Login user
router.post('/login', loginValidation, handleValidationErrors, login);

export default router;
