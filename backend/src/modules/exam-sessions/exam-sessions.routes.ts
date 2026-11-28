import { Router } from 'express';
import { ExamSessionsController } from './exam-sessions.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isStudent } from '../../middleware/role.middleware';

const router = Router();
const ctrl   = new ExamSessionsController();

router.use(authMiddleware);

// All exam session routes are student-only
router.post('/start/:examinationId', isStudent, ctrl.start.bind(ctrl));
router.get('/:attemptId',            isStudent, ctrl.getAttempt.bind(ctrl));
router.post('/:attemptId/answer',    isStudent, ctrl.saveAnswer.bind(ctrl));
router.post('/:attemptId/submit',    isStudent, ctrl.submit.bind(ctrl));
router.post('/:attemptId/anti-cheat',isStudent, ctrl.antiCheat.bind(ctrl));

export default router;
