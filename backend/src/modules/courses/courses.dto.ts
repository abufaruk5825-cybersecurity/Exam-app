import { z } from 'zod';

export const createCourseSchema = z.object({
  name:         z.string().min(2).max(100),
  code:         z.string().min(1).max(20).toUpperCase(),
  description:  z.string().max(500).optional(),
  departmentId: z.string().optional(),
  instructorId: z.string().optional(),   // set by controller if not provided
});

export const updateCourseSchema = createCourseSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const courseQuerySchema = z.object({
  page:         z.coerce.number().min(1).default(1),
  limit:        z.coerce.number().min(1).max(100).default(50),
  search:       z.string().optional(),
  departmentId: z.string().optional(),
  isActive:     z.coerce.boolean().optional(),
});

export type CreateCourseDto = z.infer<typeof createCourseSchema>;
export type UpdateCourseDto = z.infer<typeof updateCourseSchema>;
export type CourseQueryDto  = z.infer<typeof courseQuerySchema>;
