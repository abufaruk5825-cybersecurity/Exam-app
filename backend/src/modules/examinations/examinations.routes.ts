import { Router } from 'express';
import { ExaminationsController } from './examinations.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isAdmin, isInstructor, isStudent } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createExamSchema, updateExamSchema, addQuestionsSchema, examQuerySchema } from './examinations.dto';

const router = Router();
const ctrl   = new ExaminationsController();

router.use(authMiddleware);

router.get('/',                   validate(examQuerySchema, 'query'), ctrl.getAll.bind(ctrl));
router.get('/:id',                ctrl.getById.bind(ctrl));
router.get('/:id/student-view',   isStudent,    ctrl.getForStudent.bind(ctrl));
router.post('/',                  isInstructor, validate(createExamSchema), ctrl.create.bind(ctrl));
router.patch('/:id',              isInstructor, validate(updateExamSchema), ctrl.update.bind(ctrl));
router.delete('/:id',             isInstructor, ctrl.remove.bind(ctrl));
router.post('/:id/publish',       isInstructor, ctrl.publish.bind(ctrl));
router.post('/:id/questions',     isInstructor, validate(addQuestionsSchema), ctrl.addQuestions.bind(ctrl));

export default router;
