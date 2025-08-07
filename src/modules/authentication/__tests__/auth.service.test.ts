import bcrypt from 'bcryptjs';
import { AuthService } from '../auth.service';
import { AuthRepository } from '../auth.repository';
import { createTestUser, createTestToken } from '@/__tests__/utils/testUtils';
import { AuthenticationError, NotFoundError } from '@/shared/errors/AppError';

// Mock the repository
jest.mock('../auth.repository');
const MockAuthRepository = AuthRepository as jest.MockedClass<typeof AuthRepository>;

describe('AuthService', () => {
  let authService: AuthService;
  let mockRepository: jest.Mocked<AuthRepository>;

  beforeEach(() => {
    mockRepository = new MockAuthRepository() as jest.Mocked<AuthRepository>;
    authService = new AuthService();
    (authService as any).authRepository = mockRepository;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        email: 'newuser@example.com',
        password: 'password123',
        firstName: 'New',
        lastName: 'User',
      };

      const mockUser = await createTestUser({
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
      });

      mockRepository.findByEmail.mockResolvedValue(null);
      mockRepository.create.mockResolvedValue(mockUser);

      const result = await authService.register(userData);

      expect(mockRepository.findByEmail).toHaveBeenCalledWith(userData.email);
      expect(mockRepository.create).toHaveBeenCalledWith({
        email: userData.email,
        password: expect.any(String), // Hashed password
        firstName: userData.firstName,
        lastName: userData.lastName,
      });
      expect(result.user.email).toBe(userData.email);
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('should throw error if user already exists', async () => {
      const userData = {
        email: 'existing@example.com',
        password: 'password123',
      };

      const existingUser = await createTestUser({ email: userData.email });
      mockRepository.findByEmail.mockResolvedValue(existingUser);

      await expect(authService.register(userData)).rejects.toThrow(
        AuthenticationError
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should login user successfully with correct credentials', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockUser = await createTestUser({
        email: loginData.email,
        password: await bcrypt.hash(loginData.password, 12),
      });

      mockRepository.findByEmail.mockResolvedValue(mockUser);

      const result = await authService.login(loginData);

      expect(mockRepository.findByEmail).toHaveBeenCalledWith(loginData.email);
      expect(result.user.email).toBe(loginData.email);
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('should throw error if user does not exist', async () => {
      const loginData = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      mockRepository.findByEmail.mockResolvedValue(null);

      await expect(authService.login(loginData)).rejects.toThrow(
        AuthenticationError
      );
    });

    it('should throw error if user is deactivated', async () => {
      const loginData = {
        email: 'deactivated@example.com',
        password: 'password123',
      };

      const mockUser = await createTestUser({
        email: loginData.email,
        isActive: false,
      });

      mockRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(authService.login(loginData)).rejects.toThrow(
        AuthenticationError
      );
    });

    it('should throw error if password is incorrect', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      const mockUser = await createTestUser({
        email: loginData.email,
        password: await bcrypt.hash('correctpassword', 12),
      });

      mockRepository.findByEmail.mockResolvedValue(mockUser);

      await expect(authService.login(loginData)).rejects.toThrow(
        AuthenticationError
      );
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      const userId = 'test-user-id';
      const mockUser = await createTestUser({ id: userId });

      mockRepository.findById.mockResolvedValue(mockUser);

      const result = await authService.getProfile(userId);

      expect(mockRepository.findById).toHaveBeenCalledWith(userId);
      expect(result.id).toBe(userId);
    });

    it('should throw error if user not found', async () => {
      const userId = 'nonexistent-id';

      mockRepository.findById.mockResolvedValue(null);

      await expect(authService.getProfile(userId)).rejects.toThrow(
        NotFoundError
      );
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const userId = 'test-user-id';
      const currentPassword = 'oldpassword';
      const newPassword = 'newpassword';

      const mockUser = await createTestUser({
        id: userId,
        password: await bcrypt.hash(currentPassword, 12),
      });

      const updatedUser = await createTestUser({
        id: userId,
        password: await bcrypt.hash(newPassword, 12),
      });

      mockRepository.findById.mockResolvedValue(mockUser);
      mockRepository.updatePassword.mockResolvedValue(updatedUser);

      const result = await authService.changePassword(
        userId,
        currentPassword,
        newPassword
      );

      expect(mockRepository.findById).toHaveBeenCalledWith(userId);
      expect(mockRepository.updatePassword).toHaveBeenCalledWith(
        userId,
        expect.any(String)
      );
      expect(result.id).toBe(userId);
    });

    it('should throw error if current password is incorrect', async () => {
      const userId = 'test-user-id';
      const currentPassword = 'wrongpassword';
      const newPassword = 'newpassword';

      const mockUser = await createTestUser({
        id: userId,
        password: await bcrypt.hash('correctpassword', 12),
      });

      mockRepository.findById.mockResolvedValue(mockUser);

      await expect(
        authService.changePassword(userId, currentPassword, newPassword)
      ).rejects.toThrow(AuthenticationError);
    });
  });
}); 