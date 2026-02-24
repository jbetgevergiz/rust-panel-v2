/**
 * Custom application errors
 */

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public context?: Record<string, unknown>
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 400, context);
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string | number) {
    const message = id
      ? `${resource} with id ${id} not found`
      : `${resource} not found`;
    super(message, 404);
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 409, context);
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}

export class InsufficientResourcesError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 507, context);
    Object.setPrototypeOf(this, InsufficientResourcesError.prototype);
  }
}

export class ProcessError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 500, context);
    Object.setPrototypeOf(this, ProcessError.prototype);
  }
}

export class SteamCMDError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 500, context);
    Object.setPrototypeOf(this, SteamCMDError.prototype);
  }
}

export class RCONError extends AppError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, 500, context);
    Object.setPrototypeOf(this, RCONError.prototype);
  }
}

export const isAppError = (error: unknown): error is AppError => {
  return error instanceof AppError;
};
