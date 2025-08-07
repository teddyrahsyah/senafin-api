import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '@/shared/types';

export const createTestUser = async (overrides: Partial<User> = {}): Promise<User> => {
  const hashedPassword = await bcrypt.hash('password123', 12);
  
  return {
    id: 'test-user-id',
    email: 'test@example.com',
    password: hashedPassword,
    firstName: 'Test',
    lastName: 'User',
    isActive: true,
    role: 'USER',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
};

export const createTestToken = (user: Partial<User> = {}): string => {
  const payload = {
    userId: user.id || 'test-user-id',
    email: user.email || 'test@example.com',
    role: user.role || 'USER',
  };

  return jwt.sign(payload, process.env.JWT_SECRET || 'test-secret', { expiresIn: '1h' });
};

export const mockRequest = (overrides: any = {}) => {
  return {
    body: {},
    query: {},
    params: {},
    headers: {},
    method: 'GET',
    url: '/test',
    originalUrl: '/test',
    ip: '127.0.0.1',
    ...overrides,
  };
};

export const mockResponse = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.end = jest.fn().mockReturnValue(res);
  res.getHeaders = jest.fn().mockReturnValue({});
  return res;
};

export const mockNext = jest.fn(); 