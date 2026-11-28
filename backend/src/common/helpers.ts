import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { SALT_ROUNDS } from './constants';

/** Generate a unique UUID */
export const generateId = (): string => uuidv4();

/** Hash a plain text password */
export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

/** Compare plain text password with hash */
export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

/** Capitalize the first letter of a string */
export const capitalize = (str: string): string =>
  str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

/** Remove sensitive fields from a user object */
export const sanitizeUser = <T extends { password?: string; refreshToken?: string }>(
  user: T
): Omit<T, 'password' | 'refreshToken'> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _p, refreshToken: _r, ...safe } = user;
  return safe;
};

/** Convert minutes to milliseconds */
export const minutesToMs = (minutes: number): number => minutes * 60 * 1000;

/** Format a date to a readable string */
export const formatDate = (date: Date): string =>
  new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);

/** Calculate percentage */
export const calcPercentage = (obtained: number, total: number): number => {
  if (total === 0) return 0;
  return Math.round((obtained / total) * 100 * 100) / 100;
};

/** Check if exam time has expired */
export const isExamExpired = (endTime: Date): boolean => new Date() > endTime;

/** Shuffle an array (Fisher-Yates) */
export const shuffleArray = <T>(array: T[]): T[] => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

