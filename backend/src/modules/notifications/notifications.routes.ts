import { Router } from 'express';
import { NotificationsController } from './notifications.controller';
import { authMiddleware } from '../../middleware/auth.middleware';

const router = Router();
const ctrl   = new NotificationsController();

router.use(authMiddleware);

router.get('/',              ctrl.getAll.bind(ctrl));
router.patch('/read-all',    ctrl.markAllAsRead.bind(ctrl));
router.patch('/:id/read',    ctrl.markAsRead.bind(ctrl));
router.delete('/:id',        ctrl.remove.bind(ctrl));

export default router;
