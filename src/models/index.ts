import { prisma } from '../config/prisma';

export const LevelModel = prisma.level;
export const UserModel = prisma.user;

export { prisma };
