import { Request } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

// Prisma-generated types
export type User = {
  id: string;
  email: string;
  password: string;
  firstName?: string | null;
  lastName?: string | null;
  isActive: boolean;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}; 