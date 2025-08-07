import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate } from '@/shared/middleware/validation';
import { authenticate, authorize } from '@/shared/middleware/auth';
import { 
  registerSchema, 
  loginSchema, 
  refreshTokenSchema,
  changePasswordSchema 
} from './auth.schema';

const router = Router();
const authController = new AuthController();

// Public routes
router.post('/register', validate(registerSchema), authController.register);
router.post('/login', validate(loginSchema), authController.login);
router.post('/refresh-token', validate(refreshTokenSchema), authController.refreshToken);

// Protected routes
router.get('/profile', authenticate, authController.getProfile);
router.put('/change-password', authenticate, validate(changePasswordSchema), authController.changePassword);
router.put('/profile', authenticate, authController.updateProfile);

export default router; 