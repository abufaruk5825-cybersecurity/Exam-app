import { Request, Response, NextFunction } from 'express';
import { NotificationsService } from './notifications.service';
import { successResponse } from '../../common/response';
import { HTTP_STATUS } from '../../common/constants';

const svc = new NotificationsService();

export class NotificationsController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.getAll(req.user!.id, req.query as never);
      res.json(successResponse('Notifications fetched', result.notifications, result.meta));
    } catch (e) { next(e); }
  }

  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      await svc.markAsRead(req.params.id, req.user!.id);
      res.json(successResponse('Marked as read'));
    } catch (e) { next(e); }
  }

  async markAllAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      await svc.markAllAsRead(req.user!.id);
      res.json(successResponse('All notifications marked as read'));
    } catch (e) { next(e); }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await svc.remove(req.params.id, req.user!.id);
      res.status(HTTP_STATUS.NO_CONTENT).send();
    } catch (e) { next(e); }
  }
}

