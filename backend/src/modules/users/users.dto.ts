import { z } from 'zod';

export const createUserSchema = z.object({
  firstName:     z.string().min(2).max(50),
  lastName:      z.string().min(2).max(50),
  email:         z.string().email(),
  password:      z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                   'Must contain uppercase, lowercase and a number'),
  role:          z.enum(['SUPER_ADMIN', 'ADMIN', 'INSTRUCTOR', 'STUDENT']).default('STUDENT'),
  institutionId: z.string().cuid().optional(),
});

export const updateUserSchema = z.object({
  firstName:       z.string().min(2).max(50).optional(),
  lastName:        z.string().min(2).max(50).optional(),
  role:            z.enum(['SUPER_ADMIN', 'ADMIN', 'INSTRUCTOR', 'STUDENT']).optional(),
  profileImageUrl: z.string().url().optional(),
  isActive:        z.boolean().optional(),
  institutionId:   z.string().cuid().optional(),
});

export const updateProfileSchema = z.object({
  firstName: z.string().min(2).max(50).optional(),
  lastName:  z.string().min(2).max(50).optional(),
  profileImageUrl: z.string().url().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword:     z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                     'Must contain uppercase, lowercase and a number'),
});

export const userQuerySchema = z.object({
  page:   z.coerce.number().min(1).default(1),
  limit:  z.coerce.number().min(1).max(100).default(10),
  search: z.string().optional(),
  role:   z.enum(['ADMIN', 'INSTRUCTOR', 'STUDENT']).optional(),
  isActive: z.coerce.boolean().optional(),
});

export type CreateUserDto       = z.infer<typeof createUserSchema>;
export type UpdateUserDto       = z.infer<typeof updateUserSchema>;
export type UpdateProfileDto    = z.infer<typeof updateProfileSchema>;
export type ChangePasswordDto   = z.infer<typeof changePasswordSchema>;
export type UserQueryDto        = z.infer<typeof userQuerySchema>;

