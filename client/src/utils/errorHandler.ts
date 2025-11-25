import axios, { AxiosError } from 'axios';

export interface ApiError {
  message: string;
  code?: string;
  field?: string;
  statusCode?: number;
}

export const handleApiError = (error: unknown): ApiError => {
  // Handle Axios errors
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<any>;

    // Network error (no response)
    if (!axiosError.response) {
      return {
        message: 'Network error. Please check your internet connection and try again.',
        code: 'NETWORK_ERROR',
        statusCode: 0,
      };
    }

    // Server responded with error
    const { status, data } = axiosError.response;

    // Extract error message from response
    const errorMessage =
      data?.error?.message ||
      data?.message ||
      getDefaultErrorMessage(status);

    return {
      message: errorMessage,
      code: data?.error?.code || `HTTP_${status}`,
      field: data?.error?.field,
      statusCode: status,
    };
  }

  // Handle generic errors
  if (error instanceof Error) {
    return {
      message: error.message,
      code: 'UNKNOWN_ERROR',
    };
  }

  // Fallback for unknown error types
  return {
    message: 'An unexpected error occurred. Please try again.',
    code: 'UNKNOWN_ERROR',
  };
};

const getDefaultErrorMessage = (statusCode: number): string => {
  switch (statusCode) {
    case 400:
      return 'Invalid request. Please check your input and try again.';
    case 401:
      return 'You are not authorized. Please log in and try again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return 'A conflict occurred. The resource may already exist.';
    case 422:
      return 'Validation error. Please check your input.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
      return 'Server error. Please try again later.';
    case 502:
      return 'Bad gateway. The server is temporarily unavailable.';
    case 503:
      return 'Service unavailable. Please try again later.';
    case 504:
      return 'Gateway timeout. The request took too long.';
    default:
      return 'An error occurred. Please try again.';
  }
};

export const getUserFriendlyMessage = (error: ApiError): string => {
  // Customize messages for specific error codes
  if (error.code === 'NETWORK_ERROR') {
    return 'Unable to connect to the server. Please check your internet connection.';
  }

  if (error.code === 'INVALID_CREDENTIALS') {
    return 'Invalid email or password. Please try again.';
  }

  if (error.code === 'EMAIL_EXISTS') {
    return 'An account with this email already exists. Please log in instead.';
  }

  if (error.code === 'VALIDATION_ERROR') {
    return error.field
      ? `Invalid ${error.field}. Please check your input.`
      : 'Please check your input and try again.';
  }

  return error.message;
};
