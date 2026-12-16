import { LevelModel } from '../models';
import { AppError } from '../utils/errors';

export async function listLevels(filters: { q?: string; isActive?: boolean }) {
  return LevelModel.findMany({
    where: {
      ...(filters.isActive !== undefined ? { isActive: filters.isActive } : {}),
      ...(filters.q
        ? {
            OR: [
              { name: { contains: filters.q } },
              { description: { contains: filters.q } },
            ],
          }
        : {}),
    },
    include: {
      _count: {
        select: { users: true },
      },
    },
    orderBy: { createdAt: 'asc' },
  });
}

export async function getLevelById(id: string) {
  const level = await LevelModel.findUnique({
    where: { id },
    include: {
      _count: {
        select: { users: true },
      },
    },
  });
  if (!level) throw new AppError('Level not found', 404);
  return level;
}

export async function createLevel(input: {
  name: string;
  description?: string;
  isActive?: boolean;
}) {
  const normalizedName = input.name.trim().toUpperCase();
  return LevelModel.create({
    data: {
      name: normalizedName,
      description: input.description,
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateLevel(
  id: string,
  input: {
    name?: string;
    description?: string | null;
    isActive?: boolean;
  }
) {
  const existing = await LevelModel.findUnique({ where: { id } });
  if (!existing) throw new AppError('Level not found', 404);

  const data: Record<string, unknown> = {};
  if (input.name !== undefined) data.name = input.name.trim().toUpperCase();
  if (input.description !== undefined) data.description = input.description;
  if (input.isActive !== undefined) data.isActive = input.isActive;

  return LevelModel.update({
    where: { id },
    data,
  });
}

export async function deleteLevel(id: string) {
  const existing = await LevelModel.findUnique({ where: { id } });
  if (!existing) throw new AppError('Level not found', 404);

  await LevelModel.delete({ where: { id } });
  return { id, deleted: true };
}
