// ─── Shared API Response Wrapper ─────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  meta?: PaginationMeta;
  errors?: Record<string, string[]>;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export const successResponse = <T>(
  message: string,
  data?: T,
  meta?: PaginationMeta
): ApiResponse<T> => ({
  success: true,
  message,
  data,
  meta,
});

export const errorResponse = (
  message: string,
  errors?: Record<string, string[]>
): ApiResponse => ({
  success: false,
  message,
  errors,
});

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 500, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

