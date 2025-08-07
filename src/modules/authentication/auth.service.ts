import bcrypt from 'bcryptjs';
import { AuthRepository } from './auth.repository';
import { 
  RegisterDto, 
  LoginDto, 
  RefreshTokenDto,
  UserResponseDto,
  AuthResponseDto,
  TokenResponseDto 
} from './auth.dto';
import { AutoMapper } from '@/shared/utils/autoMapper';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '@/shared/utils/jwt';
import { AuthenticationError, NotFoundError } from '@/shared/errors/AppError';

export class AuthService {
  private authRepository: AuthRepository;

  constructor() {
    this.authRepository = new AuthRepository();
  }

  async register(registerData: RegisterDto): Promise<AuthResponseDto> {
    // Check if user already exists
    const existingUser = await this.authRepository.findByEmail(registerData.email);
    if (existingUser) {
      throw new AuthenticationError('User with this email already exists');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(registerData.password, saltRounds);

    // Create user
    const user = await this.authRepository.create({
      email: registerData.email,
      password: hashedPassword,
      firstName: registerData.firstName,
      lastName: registerData.lastName,
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Map to response DTO
    const userResponse = AutoMapper.map(UserResponseDto, user);
    const authResponse = AutoMapper.map(AuthResponseDto, {
      user: userResponse,
      accessToken,
      refreshToken,
    });

    return authResponse;
  }

  async login(loginData: LoginDto): Promise<AuthResponseDto> {
    // Find user by email
    const user = await this.authRepository.findByEmail(loginData.email);
    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new AuthenticationError('Account is deactivated');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(loginData.password, user.password);
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Map to response DTO
    const userResponse = AutoMapper.map(UserResponseDto, user);
    const authResponse = AutoMapper.map(AuthResponseDto, {
      user: userResponse,
      accessToken,
      refreshToken,
    });

    return authResponse;
  }

  async refreshToken(refreshTokenData: RefreshTokenDto): Promise<TokenResponseDto> {
    try {
      // Verify refresh token
      const decoded = verifyRefreshToken(refreshTokenData.refreshToken);

      // Find user
      const user = await this.authRepository.findById(decoded.userId);
      if (!user || !user.isActive) {
        throw new AuthenticationError('Invalid refresh token');
      }

      // Generate new tokens
      const accessToken = generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      const newRefreshToken = generateRefreshToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      // Map to response DTO
      const tokenResponse = AutoMapper.map(TokenResponseDto, {
        accessToken,
        refreshToken: newRefreshToken,
      });

      return tokenResponse;
    } catch (error) {
      throw new AuthenticationError('Invalid refresh token');
    }
  }

  async getProfile(userId: string): Promise<UserResponseDto> {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return AutoMapper.map(UserResponseDto, user);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<UserResponseDto> {
    const user = await this.authRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new AuthenticationError('Current password is incorrect');
    }

    // Hash new password
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    const updatedUser = await this.authRepository.updatePassword(userId, hashedNewPassword);

    return AutoMapper.map(UserResponseDto, updatedUser);
  }

  async updateProfile(
    userId: string,
    profileData: { firstName?: string; lastName?: string }
  ): Promise<UserResponseDto> {
    const updatedUser = await this.authRepository.updateProfile(userId, profileData);
    return AutoMapper.map(UserResponseDto, updatedUser);
  }
} 