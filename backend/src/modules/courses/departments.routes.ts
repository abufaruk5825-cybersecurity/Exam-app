import { Router } from 'express';
import { DepartmentsController } from './departments.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isAdmin, enforceInstitutionBoundary } from '../../middleware/role.middleware';

const router = Router();
const ctrl = new DepartmentsController();

router.use(authMiddleware);

router.get('/', ctrl.getAll.bind(ctrl));
router.post('/', isAdmin, enforceInstitutionBoundary, ctrl.create.bind(ctrl));
router.patch('/:id', isAdmin, enforceInstitutionBoundary, ctrl.update.bind(ctrl));
router.delete('/:id', isAdmin, ctrl.remove.bind(ctrl));

export default router;
