import { Router } from 'express';
import { ResultsController } from './results.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isAdmin, isInstructor } from '../../middleware/role.middleware';

const router = Router();
const ctrl   = new ResultsController();

router.use(authMiddleware);

// Order matters: specific routes before parameterized ones
router.get('/',           isAdmin,       ctrl.getAll.bind(ctrl));
router.get('/my',                        ctrl.getMyResults.bind(ctrl));
router.get('/exam/:examId', isInstructor, ctrl.getByExam.bind(ctrl));
router.get('/:id',                       ctrl.getById.bind(ctrl));

export default router;
