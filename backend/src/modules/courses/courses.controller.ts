import { Request, Response, NextFunction } from 'express';
import { CoursesService } from './courses.service';
import { successResponse } from '../../common/response';
import { HTTP_STATUS } from '../../common/constants';
import { UserRole } from '../../common/enums';

const svc = new CoursesService();

export class CoursesController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const isSuperAdmin = req.user!.role === UserRole.SUPER_ADMIN;
      const isAdmin = req.user!.role === UserRole.ADMIN;
      const isInstructor = req.user!.role === UserRole.INSTRUCTOR;
      
      // Instructors see only their taught courses; students and admins see general active catalog
      const instructorId = isInstructor ? req.user!.id : undefined;
      const result = await svc.findAll(req.query as never, instructorId);
      res.json(successResponse('Courses fetched', result.courses, result.meta));
    } catch (e) { next(e); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const course = await svc.findById(req.params.id);
      res.json(successResponse('Course fetched', course));
    } catch (e) { next(e); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const course = await svc.create(req.body, req.user!.id);
      res.status(HTTP_STATUS.CREATED).json(successResponse('Course created', course));
    } catch (e) { next(e); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const isAdmin = [UserRole.SUPER_ADMIN, UserRole.ADMIN].includes(req.user!.role as UserRole);
      const course = await svc.update(req.params.id, req.body, req.user!.id, isAdmin);
      res.json(successResponse('Course updated', course));
    } catch (e) { next(e); }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await svc.remove(req.params.id);
      res.status(HTTP_STATUS.NO_CONTENT).send();
    } catch (e) { next(e); }
  }
}

