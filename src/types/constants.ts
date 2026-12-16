export const DEFAULT_LEVELS = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  USER: 'USER',
} as const;

export type DefaultLevel = (typeof DEFAULT_LEVELS)[keyof typeof DEFAULT_LEVELS];
