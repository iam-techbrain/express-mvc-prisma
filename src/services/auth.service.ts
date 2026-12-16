import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { LevelModel, UserModel } from '../models';
import { DEFAULT_LEVELS } from '../types/constants';
import { AppError } from '../utils/errors';

const userProfileSelect = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  levelId: true,
  level: {
    select: {
      id: true,
      name: true,
      description: true,
    },
  },
  createdAt: true,
  updatedAt: true,
};

function signToken(userId: string, levelName: string | null): string {
  return jwt.sign({ userId, level: levelName }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}) {
  const passwordHash = await bcrypt.hash(input.password, 10);
  const defaultLevel = await LevelModel.findUnique({
    where: { name: DEFAULT_LEVELS.USER },
    select: { id: true, name: true },
  });

  const user = await UserModel.create({
    data: {
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      levelId: defaultLevel?.id ?? null,
    },
    select: userProfileSelect,
  });

  const token = signToken(user.id, user.level?.name ?? null);
  return { token, user };
}

export async function loginUser(email: string, password: string) {
  const user = await UserModel.findUnique({
    where: { email: email.toLowerCase() },
    include: {
      level: {
        select: { id: true, name: true, description: true, isActive: true },
      },
    },
  });

  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password', 401);
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password', 401);
  }

  const levelName = user.level && user.level.isActive ? user.level.name : null;
  const token = signToken(user.id, levelName);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      isActive: user.isActive,
      levelId: user.levelId,
      level: user.level
        ? {
            id: user.level.id,
            name: user.level.name,
            description: user.level.description,
          }
        : null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
  };
}

export async function getProfile(userId: string) {
  const user = await UserModel.findUnique({
    where: { id: userId },
    select: userProfileSelect,
  });
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await UserModel.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true, isActive: true },
  });

  if (!user || !user.isActive) {
    throw new AppError('User not found', 404);
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError('Current password is incorrect', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await UserModel.update({
    where: { id: userId },
    data: { passwordHash },
  });

  return { changed: true };
}
