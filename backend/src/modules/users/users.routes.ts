import { Router } from 'express';
import { UsersController } from './users.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isAdmin, isInstructor, protectSuperAdminPrivilege, enforceInstitutionBoundary } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createUserSchema, updateUserSchema, updateProfileSchema, changePasswordSchema, userQuerySchema } from './users.dto';

const router = Router();
const ctrl   = new UsersController();

router.use(authMiddleware);

// Self-service routes — available to any authenticated user
router.patch('/profile',          validate(updateProfileSchema), ctrl.updateProfile.bind(ctrl));
router.patch('/change-password',  validate(changePasswordSchema), ctrl.changePassword.bind(ctrl));

// Management routes
router.get('/',            isAdmin,      validate(userQuerySchema, 'query'), ctrl.getAll.bind(ctrl));
router.get('/students',    isInstructor, validate(userQuerySchema, 'query'), ctrl.getStudents.bind(ctrl));
router.get('/instructors', isAdmin,      validate(userQuerySchema, 'query'), ctrl.getInstructors.bind(ctrl));
router.get('/:id',         isAdmin,      ctrl.getById.bind(ctrl));
router.post('/',           isAdmin,      protectSuperAdminPrivilege, enforceInstitutionBoundary, validate(createUserSchema), ctrl.create.bind(ctrl));
router.patch('/:id',       isAdmin,      protectSuperAdminPrivilege, enforceInstitutionBoundary, validate(updateUserSchema), ctrl.update.bind(ctrl));
router.delete('/:id',      isAdmin,      ctrl.remove.bind(ctrl));

export default router;
