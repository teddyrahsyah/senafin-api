import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { 
  RegisterDto, 
  LoginDto, 
  RefreshTokenDto,
  UserResponseDto 
} from './auth.dto';
import { AutoMapper } from '@/shared/utils/autoMapper';
import { ApiResponse } from '@/shared/types';
import { AuthenticatedRequest } from '@/shared/types';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const registerData = AutoMapper.map(RegisterDto, req.body);
      const result = await this.authService.register(registerData);

      const response: ApiResponse = {
        success: true,
        message: 'User registered successfully',
        data: result,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const loginData = AutoMapper.map(LoginDto, req.body);
      const result = await this.authService.login(loginData);

      const response: ApiResponse = {
        success: true,
        message: 'Login successful',
        data: result,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshTokenData = AutoMapper.map(RefreshTokenDto, req.body);
      const result = await this.authService.refreshToken(refreshTokenData);

      const response: ApiResponse = {
        success: true,
        message: 'Token refreshed successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new Error('User not authenticated');
      }

      const result = await this.authService.getProfile(req.user.userId);

      const response: ApiResponse = {
        success: true,
        message: 'Profile retrieved successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new Error('User not authenticated');
      }

      const { currentPassword, newPassword } = req.body;
      const result = await this.authService.changePassword(
        req.user.userId,
        currentPassword,
        newPassword
      );

      const response: ApiResponse = {
        success: true,
        message: 'Password changed successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw new Error('User not authenticated');
      }

      const { firstName, lastName } = req.body;
      const result = await this.authService.updateProfile(req.user.userId, {
        firstName,
        lastName,
      });

      const response: ApiResponse = {
        success: true,
        message: 'Profile updated successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
} 