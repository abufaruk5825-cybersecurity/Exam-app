import { Request, Response, NextFunction } from 'express';
import { ResultsService } from './results.service';
import { successResponse } from '../../common/response';
import { UserRole } from '../../common/enums';

const svc = new ResultsService();

export class ResultsController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.getAllResults(req.query as never);
      res.json(successResponse('All results fetched', result.results, result.meta));
    } catch (e) { next(e); }
  }

  async getMyResults(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.getMyResults(req.user!.id, req.query as never);
      res.json(successResponse('Results fetched', result.results, result.meta));
    } catch (e) { next(e); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const isPrivileged = [UserRole.INSTRUCTOR, UserRole.ADMIN, UserRole.SUPER_ADMIN]
        .includes(req.user!.role as UserRole);
      const result = await svc.getById(req.params.id, req.user!.id, isPrivileged);
      res.json(successResponse('Result fetched', result));
    } catch (e) { next(e); }
  }

  async getByExam(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.getByExam(req.params.examId, req.query as never);
      res.json(successResponse('Exam results fetched', result.results, result.meta));
    } catch (e) { next(e); }
  }
}
