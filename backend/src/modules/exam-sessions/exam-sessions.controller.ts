import { Request, Response, NextFunction } from 'express';
import { ExamSessionsService } from './exam-sessions.service';
import { successResponse } from '../../common/response';
import { HTTP_STATUS } from '../../common/constants';

const svc = new ExamSessionsService();

export class ExamSessionsController {
  async start(req: Request, res: Response, next: NextFunction) {
    try {
      const attempt = await svc.startAttempt(
        req.params.examinationId,
        req.user!.id,
        req.ip || '',
        req.get('user-agent') || ''
      );
      res.status(HTTP_STATUS.CREATED).json(successResponse('Exam started', attempt));
    } catch (e) { next(e); }
  }

  async getAttempt(req: Request, res: Response, next: NextFunction) {
    try {
      const attempt = await svc.getAttempt(req.params.attemptId, req.user!.id);
      res.json(successResponse('Attempt fetched', attempt));
    } catch (e) { next(e); }
  }

  async saveAnswer(req: Request, res: Response, next: NextFunction) {
    try {
      const { questionId, answer } = req.body;
      await svc.saveAnswer(req.params.attemptId, req.user!.id, questionId, answer);
      res.json(successResponse('Answer saved'));
    } catch (e) { next(e); }
  }

  async submit(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.submitAttempt(req.params.attemptId, req.user!.id);
      res.json(successResponse('Exam submitted successfully', result));
    } catch (e) { next(e); }
  }

  async antiCheat(req: Request, res: Response, next: NextFunction) {
    try {
      const { eventType } = req.body;
      const result = await svc.logAntiCheatEvent(req.params.attemptId, req.user!.id, eventType);
      res.json(successResponse('Event logged', result));
    } catch (e) { next(e); }
  }
}

