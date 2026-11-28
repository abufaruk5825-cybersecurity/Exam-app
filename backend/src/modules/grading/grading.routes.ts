import { Router } from 'express';
import { GradingController } from './grading.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isInstructor } from '../../middleware/role.middleware';

const router = Router();
const ctrl   = new GradingController();

router.use(authMiddleware, isInstructor);

router.get('/pending',          ctrl.getPending.bind(ctrl));
router.get('/:attemptId',       ctrl.getAttempt.bind(ctrl));
router.post('/:attemptId/grade',ctrl.submitGrades.bind(ctrl));

export default router;
