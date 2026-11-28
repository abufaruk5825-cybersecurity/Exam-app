import { Request, Response, NextFunction } from 'express';
import { GradingService } from './grading.service';
import { successResponse } from '../../common/response';

const svc = new GradingService();

export class GradingController {
  async getPending(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.getPendingAttempts(req.user!.id, req.query as never);
      res.json(successResponse('Pending attempts fetched', result.attempts, result.meta));
    } catch (e) { next(e); }
  }

  async getAttempt(req: Request, res: Response, next: NextFunction) {
    try {
      const attempt = await svc.getAttemptForGrading(req.params.attemptId);
      res.json(successResponse('Attempt fetched for grading', attempt));
    } catch (e) { next(e); }
  }

  async submitGrades(req: Request, res: Response, next: NextFunction) {
    try {
      const { grades } = req.body;
      const result = await svc.submitGrades(req.params.attemptId, grades, req.user!.id);
      res.json(successResponse('Grades submitted', result));
    } catch (e) { next(e); }
  }
}

