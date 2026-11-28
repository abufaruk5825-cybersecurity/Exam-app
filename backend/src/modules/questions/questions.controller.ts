import { Request, Response, NextFunction } from 'express';
import { QuestionsService } from './questions.service';
import { successResponse } from '../../common/response';
import { HTTP_STATUS } from '../../common/constants';
import { UserRole } from '../../common/enums';

const svc = new QuestionsService();

export class QuestionsController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const isInstructor = req.user!.role === UserRole.INSTRUCTOR;
      const result = await svc.findAll(req.query as never, isInstructor ? req.user!.id : undefined);
      res.json(successResponse('Questions fetched', result.questions, result.meta));
    } catch (e) { next(e); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const q = await svc.findById(req.params.id);
      res.json(successResponse('Question fetched', q));
    } catch (e) { next(e); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const q = await svc.create(req.body, req.user!.id);
      res.status(HTTP_STATUS.CREATED).json(successResponse('Question created', q));
    } catch (e) { next(e); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const q = await svc.update(req.params.id, req.body);
      res.json(successResponse('Question updated', q));
    } catch (e) { next(e); }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await svc.remove(req.params.id);
      res.status(HTTP_STATUS.NO_CONTENT).send();
    } catch (e) { next(e); }
  }
}

