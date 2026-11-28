import { Router } from 'express';
import { CoursesController } from './courses.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isAdmin, isInstructor } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createCourseSchema, updateCourseSchema, courseQuerySchema } from './courses.dto';

const router = Router();
const ctrl   = new CoursesController();

router.use(authMiddleware);

router.get('/',    validate(courseQuerySchema, 'query'), ctrl.getAll.bind(ctrl));
router.get('/:id', ctrl.getById.bind(ctrl));
router.post('/',   isInstructor, validate(createCourseSchema), ctrl.create.bind(ctrl));
router.patch('/:id', isInstructor, validate(updateCourseSchema), ctrl.update.bind(ctrl));
router.delete('/:id', isAdmin,  ctrl.remove.bind(ctrl));

export default router;
