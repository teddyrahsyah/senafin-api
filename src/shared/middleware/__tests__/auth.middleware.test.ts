import { authenticate, authorize } from '../auth';
import { verifyAccessToken } from '../../utils/jwt';
import { AuthenticationError, AuthorizationError } from '../../errors/AppError';
import { mockRequest, mockResponse, mockNext } from '../../../__tests__/utils/testUtils';

// Mock JWT utility
jest.mock('../../utils/jwt');
const mockVerifyAccessToken = verifyAccessToken as jest.MockedFunction<typeof verifyAccessToken>;

describe('Authentication Middleware', () => {
  let req: any;
  let res: any;
  let next: any;

  beforeEach(() => {
    req = mockRequest();
    res = mockResponse();
    next = mockNext;
    jest.clearAllMocks();
  });

  describe('authenticate', () => {
    it('should authenticate user with valid token', async () => {
      const mockUser = {
        userId: 'test-user-id',
        email: 'test@example.com',
        role: 'USER',
      };

      req.headers.authorization = 'Bearer valid-token';
      mockVerifyAccessToken.mockReturnValue(mockUser);

      await authenticate(req, res, next);

      expect(mockVerifyAccessToken).toHaveBeenCalledWith('valid-token');
      expect(req.user).toEqual(mockUser);
      expect(next).toHaveBeenCalledWith();
    });

    it('should return error when no authorization header', async () => {
      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AuthenticationError));
      expect(next.mock.calls[0][0].message).toBe('Access token is required');
    });

    it('should return error when authorization header does not start with Bearer', async () => {
      req.headers.authorization = 'Invalid valid-token';

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AuthenticationError));
      expect(next.mock.calls[0][0].message).toBe('Access token is required');
    });

    it('should return error when token verification fails', async () => {
      req.headers.authorization = 'Bearer invalid-token';
      mockVerifyAccessToken.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AuthenticationError));
      expect(next.mock.calls[0][0].message).toBe('Invalid or expired token');
    });
  });

  describe('authorize', () => {
    it('should authorize user with correct role', () => {
      req.user = {
        userId: 'test-user-id',
        email: 'test@example.com',
        role: 'ADMIN',
      };

      const authorizeAdmin = authorize('ADMIN');
      authorizeAdmin(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    it('should authorize user with multiple allowed roles', () => {
      req.user = {
        userId: 'test-user-id',
        email: 'test@example.com',
        role: 'USER',
      };

      const authorizeUserOrAdmin = authorize('USER', 'ADMIN');
      authorizeUserOrAdmin(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    it('should return error when user is not authenticated', () => {
      const authorizeAdmin = authorize('ADMIN');
      authorizeAdmin(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AuthenticationError));
      expect(next.mock.calls[0][0].message).toBe('User not authenticated');
    });

    it('should return error when user does not have required role', () => {
      req.user = {
        userId: 'test-user-id',
        email: 'test@example.com',
        role: 'USER',
      };

      const authorizeAdmin = authorize('ADMIN');
      authorizeAdmin(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(AuthorizationError));
      expect(next.mock.calls[0][0].message).toBe('Insufficient permissions');
    });
  });
}); 