import jwt from 'jsonwebtoken';
import { generateAccessToken, generateRefreshToken, verifyAccessToken, verifyRefreshToken } from '../jwt';

// Mock environment variables
const originalEnv = process.env;

beforeEach(() => {
  process.env = {
    ...originalEnv,
    JWT_SECRET: 'test-access-secret',
    JWT_REFRESH_SECRET: 'test-refresh-secret',
    JWT_EXPIRES_IN: '1h',
    JWT_REFRESH_EXPIRES_IN: '7d',
  };
});

afterEach(() => {
  process.env = originalEnv;
});

describe('JWT Utils', () => {
  const mockPayload = {
    userId: 'test-user-id',
    email: 'test@example.com',
    role: 'USER',
  };

  describe('generateAccessToken', () => {
    it('should generate access token successfully', () => {
      const token = generateAccessToken(mockPayload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');

      // Verify the token can be decoded
      const decoded = jwt.verify(token, 'test-access-secret') as any;
      expect(decoded.userId).toBe(mockPayload.userId);
      expect(decoded.email).toBe(mockPayload.email);
      expect(decoded.role).toBe(mockPayload.role);
    });

    it('should throw error when JWT_SECRET is not defined', () => {
      delete process.env.JWT_SECRET;

      expect(() => generateAccessToken(mockPayload)).toThrow('JWT_SECRET is not defined');
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate refresh token successfully', () => {
      const token = generateRefreshToken(mockPayload);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');

      // Verify the token can be decoded
      const decoded = jwt.verify(token, 'test-refresh-secret') as any;
      expect(decoded.userId).toBe(mockPayload.userId);
      expect(decoded.email).toBe(mockPayload.email);
      expect(decoded.role).toBe(mockPayload.role);
    });

    it('should throw error when JWT_REFRESH_SECRET is not defined', () => {
      delete process.env.JWT_REFRESH_SECRET;

      expect(() => generateRefreshToken(mockPayload)).toThrow('JWT_REFRESH_SECRET is not defined');
    });
  });

  describe('verifyAccessToken', () => {
    it('should verify valid access token', () => {
      const token = jwt.sign(mockPayload, 'test-access-secret', { expiresIn: '1h' });
      const decoded = verifyAccessToken(token);

      expect(decoded.userId).toBe(mockPayload.userId);
      expect(decoded.email).toBe(mockPayload.email);
      expect(decoded.role).toBe(mockPayload.role);
    });

    it('should throw error when JWT_SECRET is not defined', () => {
      delete process.env.JWT_SECRET;
      const token = jwt.sign(mockPayload, 'test-access-secret');

      expect(() => verifyAccessToken(token)).toThrow('JWT_SECRET is not defined');
    });

    it('should throw error for invalid token', () => {
      expect(() => verifyAccessToken('invalid-token')).toThrow();
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify valid refresh token', () => {
      const token = jwt.sign(mockPayload, 'test-refresh-secret', { expiresIn: '7d' });
      const decoded = verifyRefreshToken(token);

      expect(decoded.userId).toBe(mockPayload.userId);
      expect(decoded.email).toBe(mockPayload.email);
      expect(decoded.role).toBe(mockPayload.role);
    });

    it('should throw error when JWT_REFRESH_SECRET is not defined', () => {
      delete process.env.JWT_REFRESH_SECRET;
      const token = jwt.sign(mockPayload, 'test-refresh-secret');

      expect(() => verifyRefreshToken(token)).toThrow('JWT_REFRESH_SECRET is not defined');
    });

    it('should throw error for invalid token', () => {
      expect(() => verifyRefreshToken('invalid-token')).toThrow();
    });
  });
}); 