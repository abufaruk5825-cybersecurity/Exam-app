import { Router } from 'express';
import { AnalyticsController } from './analytics.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isAdmin, isInstructor } from '../../middleware/role.middleware';

const router = Router();
const ctrl   = new AnalyticsController();

// Public verified stats endpoint
router.get('/public-stats', ctrl.getPublicStats.bind(ctrl));

router.use(authMiddleware);

router.get('/dashboard',              ctrl.getDashboard.bind(ctrl));
router.get('/exams',           isInstructor, ctrl.getExamList.bind(ctrl));
router.get('/exams/:examId',   isInstructor, ctrl.getExamAnalytics.bind(ctrl));
router.get('/students/:studentId', isInstructor, ctrl.getStudentProfile.bind(ctrl));

export default router;
