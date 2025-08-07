import { AuthController } from '../auth.controller';
import { AuthService } from '../auth.service';
import { mockRequest, mockResponse, mockNext, createTestUser } from '@/__tests__/utils/testUtils';
import { AuthenticationError } from '@/shared/errors/AppError';

// Mock the service
jest.mock('../auth.service');
const MockAuthService = AuthService as jest.MockedClass<typeof AuthService>;

describe('AuthController', () => {
  let authController: AuthController;
  let mockService: jest.Mocked<AuthService>;

  beforeEach(() => {
    mockService = new MockAuthService() as jest.Mocked<AuthService>;
    authController = new AuthController();
    (authController as any).authService = mockService;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register user successfully', async () => {
      const req = mockRequest({
        body: {
          email: 'test@example.com',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
        },
      });
      const res = mockResponse();
      const next = mockNext;

      const mockUser = await createTestUser();
      const mockResult = {
        user: mockUser,
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      mockService.register.mockResolvedValue(mockResult);

      await authController.register(req, res, next);

      expect(mockService.register).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'User registered successfully',
        data: mockResult,
      });
    });

    it('should handle registration errors', async () => {
      const req = mockRequest({
        body: {
          email: 'existing@example.com',
          password: 'password123',
        },
      });
      const res = mockResponse();
      const next = mockNext;

      const error = new AuthenticationError('User already exists');
      mockService.register.mockRejectedValue(error);

      await authController.register(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('login', () => {
    it('should login user successfully', async () => {
      const req = mockRequest({
        body: {
          email: 'test@example.com',
          password: 'password123',
        },
      });
      const res = mockResponse();
      const next = mockNext;

      const mockUser = await createTestUser();
      const mockResult = {
        user: mockUser,
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
      };

      mockService.login.mockResolvedValue(mockResult);

      await authController.login(req, res, next);

      expect(mockService.login).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Login successful',
        data: mockResult,
      });
    });

    it('should handle login errors', async () => {
      const req = mockRequest({
        body: {
          email: 'test@example.com',
          password: 'wrongpassword',
        },
      });
      const res = mockResponse();
      const next = mockNext;

      const error = new AuthenticationError('Invalid credentials');
      mockService.login.mockRejectedValue(error);

      await authController.login(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('getProfile', () => {
    it('should get user profile successfully', async () => {
      const mockUser = await createTestUser();
      const req = mockRequest({
        user: {
          userId: 'test-user-id',
          email: 'test@example.com',
          role: 'USER',
        },
      });
      const res = mockResponse();
      const next = mockNext;

      mockService.getProfile.mockResolvedValue(mockUser);

      await authController.getProfile(req, res, next);

      expect(mockService.getProfile).toHaveBeenCalledWith('test-user-id');
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Profile retrieved successfully',
        data: mockUser,
      });
    });

    it('should handle missing user in request', async () => {
      const req = mockRequest();
      const res = mockResponse();
      const next = mockNext;

      await authController.getProfile(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const mockUser = await createTestUser();
      const req = mockRequest({
        user: {
          userId: 'test-user-id',
          email: 'test@example.com',
          role: 'USER',
        },
        body: {
          currentPassword: 'oldpassword',
          newPassword: 'newpassword',
        },
      });
      const res = mockResponse();
      const next = mockNext;

      mockService.changePassword.mockResolvedValue(mockUser);

      await authController.changePassword(req, res, next);

      expect(mockService.changePassword).toHaveBeenCalledWith(
        'test-user-id',
        'oldpassword',
        'newpassword'
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Password changed successfully',
        data: mockUser,
      });
    });
  });

  describe('updateProfile', () => {
    it('should update profile successfully', async () => {
      const mockUser = await createTestUser();
      const req = mockRequest({
        user: {
          userId: 'test-user-id',
          email: 'test@example.com',
          role: 'USER',
        },
        body: {
          firstName: 'Updated',
          lastName: 'Name',
        },
      });
      const res = mockResponse();
      const next = mockNext;

      mockService.updateProfile.mockResolvedValue(mockUser);

      await authController.updateProfile(req, res, next);

      expect(mockService.updateProfile).toHaveBeenCalledWith('test-user-id', {
        firstName: 'Updated',
        lastName: 'Name',
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Profile updated successfully',
        data: mockUser,
      });
    });
  });
}); 