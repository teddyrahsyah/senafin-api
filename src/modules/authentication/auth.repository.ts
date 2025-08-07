import { prisma } from '@/database/connection';
import { ConflictError, NotFoundError } from '@/shared/errors/AppError';
import { User } from '@/shared/types';

export class AuthRepository {
  async findByEmail(email: string): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { id },
    });
  }

  async create(userData: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
  }): Promise<User> {
    try {
      return await prisma.user.create({
        data: userData,
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictError('User with this email already exists');
      }
      throw error;
    }
  }

  async updatePassword(id: string, hashedPassword: string): Promise<User> {
    const user = await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  async updateProfile(
    id: string,
    data: {
      firstName?: string;
      lastName?: string;
    }
  ): Promise<User> {
    const user = await prisma.user.update({
      where: { id },
      data,
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  async deactivateUser(id: string): Promise<User> {
    const user = await prisma.user.update({
      where: { id },
      data: { isActive: false },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }
} 