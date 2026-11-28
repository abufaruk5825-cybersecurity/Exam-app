import { Router } from 'express';
import { QuestionsController } from './questions.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isInstructor } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createQuestionSchema, updateQuestionSchema, questionQuerySchema } from './questions.dto';

const router = Router();
const ctrl   = new QuestionsController();

router.use(authMiddleware);

// Question Bank is restricted to academic staff and administrators only
router.get('/',    isInstructor, validate(questionQuerySchema, 'query'), ctrl.getAll.bind(ctrl));
router.get('/:id', isInstructor, ctrl.getById.bind(ctrl));
router.post('/',   isInstructor, validate(createQuestionSchema), ctrl.create.bind(ctrl));
router.patch('/:id', isInstructor, validate(updateQuestionSchema), ctrl.update.bind(ctrl));
router.delete('/:id', isInstructor, ctrl.remove.bind(ctrl));

export default router;
