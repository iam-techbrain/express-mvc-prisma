import bcrypt from 'bcryptjs';
import { LevelModel, UserModel } from '../models';
import { AppError } from '../utils/errors';

const userSelect = {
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

async function ensureLevelExists(levelId: string | null | undefined) {
  if (!levelId) return;
  const level = await LevelModel.findUnique({ where: { id: levelId } });
  if (!level) {
    throw new AppError('Assigned level not found', 404);
  }
}

export async function listUsers(filters: { levelId?: string; q?: string }) {
  return UserModel.findMany({
    where: {
      ...(filters.levelId ? { levelId: filters.levelId } : {}),
      ...(filters.q
        ? {
            OR: [
              { name: { contains: filters.q } },
              { email: { contains: filters.q } },
            ],
          }
        : {}),
    },
    select: userSelect,
    orderBy: { createdAt: 'desc' },
  });
}

export async function getUserById(id: string) {
  const user = await UserModel.findUnique({
    where: { id },
    select: userSelect,
  });
  if (!user) throw new AppError('User not found', 404);
  return user;
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  levelId?: string | null;
  isActive?: boolean;
}) {
  await ensureLevelExists(input.levelId);
  const passwordHash = await bcrypt.hash(input.password, 10);

  return UserModel.create({
    data: {
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      levelId: input.levelId ?? null,
      isActive: input.isActive ?? true,
    },
    select: userSelect,
  });
}

export async function updateUser(
  id: string,
  input: {
    name?: string;
    email?: string;
    password?: string;
    levelId?: string | null;
    isActive?: boolean;
  }
) {
  const existing = await UserModel.findUnique({ where: { id } });
  if (!existing) throw new AppError('User not found', 404);

  if (input.levelId !== undefined) {
    await ensureLevelExists(input.levelId);
  }

  const data: Record<string, unknown> = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.email !== undefined) data.email = input.email.toLowerCase();
  if (input.levelId !== undefined) data.levelId = input.levelId;
  if (input.isActive !== undefined) data.isActive = input.isActive;
  if (input.password) {
    data.passwordHash = await bcrypt.hash(input.password, 10);
  }

  return UserModel.update({
    where: { id },
    data,
    select: userSelect,
  });
}

export async function assignUserLevel(id: string, levelId: string | null) {
  const existing = await UserModel.findUnique({ where: { id } });
  if (!existing) throw new AppError('User not found', 404);

  await ensureLevelExists(levelId);

  return UserModel.update({
    where: { id },
    data: { levelId },
    select: userSelect,
  });
}

export async function deleteUser(id: string, currentUserId: string) {
  if (id === currentUserId) {
    throw new AppError('You cannot delete your own account', 400);
  }
  const existing = await UserModel.findUnique({ where: { id } });
  if (!existing) throw new AppError('User not found', 404);

  await UserModel.delete({ where: { id } });
  return { id, deleted: true };
}
