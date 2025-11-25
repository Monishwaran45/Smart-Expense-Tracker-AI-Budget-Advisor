import { Request, Response, NextFunction } from 'express';

// Custom error class for application errors
export class AppError extends Error {
  statusCode: number;
  code: string;
  field?: string;
  isOperational: boolean;

  constructor(
    message: string,
    statusCode: number,
    code: string,
    field?: string
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.field = field;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Error response interface
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    field?: string;
  };
}

// Format validation errors from express-validator
export const formatValidationError = (errors: any[]): ErrorResponse => {
  const firstError = errors[0];
  return {
    success: false,
    error: {
      code: 'VALIDATION_ERROR',
      message: firstError.msg,
      field: firstError.type === 'field' ? firstError.path : undefined,
    },
  };
};

// Not found error handler (404)
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const error = new AppError(
    `Route ${req.originalUrl} not found`,
    404,
    'NOT_FOUND'
  );
  next(error);
};

// Global error handler middleware
export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Default error values
  let statusCode = err.statusCode || 500;
  let code = err.code || 'SERVER_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let field = err.field;

  // Handle specific error types
  
  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 400;
    code = 'DUPLICATE_ERROR';
    const field = Object.keys(err.keyPattern || {})[0];
    message = `${field} already exists`;
  }

  // MongoDB validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    const firstField = Object.keys(err.errors)[0];
    message = err.errors[firstField].message;
    field = firstField;
  }

  // MongoDB cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = 'Invalid ID format';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    code = 'INVALID_TOKEN';
    message = 'Invalid authentication token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'TOKEN_EXPIRED';
    message = 'Authentication token has expired';
  }

  // Log server errors (500+)
  if (statusCode >= 500) {
    console.error('Server Error:', {
      message: err.message,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
      timestamp: new Date().toISOString(),
    });
  }

  // Don't expose sensitive information in production
  if (process.env.NODE_ENV === 'production' && statusCode >= 500) {
    message = 'An unexpected error occurred';
  }

  // Send error response
  const errorResponse: ErrorResponse = {
    success: false,
    error: {
      code,
      message,
      ...(field && { field }),
    },
  };

  res.status(statusCode).json(errorResponse);
};

// Async error wrapper to catch errors in async route handlers
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Database connection error handler
export const handleDatabaseError = (error: any): void => {
  console.error('Database Connection Error:', {
    message: error.message,
    code: error.code,
    timestamp: new Date().toISOString(),
  });
};
