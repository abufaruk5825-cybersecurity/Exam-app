import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service';
import { successResponse } from '../../common/response';

const svc = new AnalyticsService();

export class AnalyticsController {
  async getPublicStats(_req: Request, res: Response, next: NextFunction) {
    try {
      const data = await svc.getPublicStats();
      res.json(successResponse('Verified public platform statistics fetched successfully', data));
    } catch (e) { next(e); }
  }

  async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await svc.getDashboard(req.user!.id, req.user!.role);
      res.json(successResponse('Dashboard data fetched', data));
    } catch (e) { next(e); }
  }

  async getExamList(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await svc.getExamList(req.user!.id, req.user!.role);
      res.json(successResponse('Exam list fetched', data));
    } catch (e) { next(e); }
  }

  async getExamAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await svc.getExamAnalytics(req.params.examId);
      res.json(successResponse('Exam analytics fetched', data));
    } catch (e) { next(e); }
  }

  async getStudentProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await svc.getStudentProfile(req.params.studentId);
      res.json(successResponse('Student profile fetched', data));
    } catch (e) { next(e); }
  }
}
