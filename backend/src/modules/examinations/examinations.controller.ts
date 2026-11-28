import { Request, Response, NextFunction } from 'express';
import { ExaminationsService } from './examinations.service';
import { successResponse } from '../../common/response';
import { HTTP_STATUS } from '../../common/constants';
import { UserRole } from '../../common/enums';

const svc = new ExaminationsService();

export class ExaminationsController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const isStudentRole = req.user!.role === UserRole.STUDENT;
      const isInstructorRole = req.user!.role === UserRole.INSTRUCTOR;
      // Students see only published/active exams; instructors see their own; admins see all
      const createdById = isInstructorRole ? req.user!.id : undefined;
      const query = { ...(req.query as any) };
      if (isStudentRole) {
        query.status = 'PUBLISHED';
      }
      const result = await svc.findAll(query as never, createdById);
      res.json(successResponse('Examinations fetched', result.exams, result.meta));
    } catch (e) { next(e); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const isStudent = req.user!.role === UserRole.STUDENT;
      if (isStudent) {
        const exam = await svc.getForStudent(req.params.id, req.user!.id);
        return res.json(successResponse('Examination fetched', exam));
      }
      const exam = await svc.findById(req.params.id, true);
      res.json(successResponse('Examination fetched', exam));
    } catch (e) { next(e); }
  }

  async getForStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const exam = await svc.getForStudent(req.params.id, req.user!.id);
      res.json(successResponse('Examination fetched', exam));
    } catch (e) { next(e); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const exam = await svc.create(req.body, req.user!.id);
      res.status(HTTP_STATUS.CREATED).json(successResponse('Examination created', exam));
    } catch (e) { next(e); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const isAdmin = [UserRole.SUPER_ADMIN, UserRole.ADMIN].includes(req.user!.role as UserRole);
      const exam = await svc.update(req.params.id, req.body, req.user!.id, isAdmin);
      res.json(successResponse('Examination updated', exam));
    } catch (e) { next(e); }
  }

  async publish(req: Request, res: Response, next: NextFunction) {
    try {
      const exam = await svc.publish(req.params.id, req.user!.id);
      res.json(successResponse('Examination published', exam));
    } catch (e) { next(e); }
  }

  async addQuestions(req: Request, res: Response, next: NextFunction) {
    try {
      const exam = await svc.addQuestions(req.params.id, req.body);
      res.json(successResponse('Questions added', exam));
    } catch (e) { next(e); }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await svc.remove(req.params.id);
      res.status(HTTP_STATUS.NO_CONTENT).send();
    } catch (e) { next(e); }
  }
}

