import { Router } from 'express';
import { InstitutionsController } from './institutions.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isSuperAdmin } from '../../middleware/role.middleware';

const router = Router();
const ctrl = new InstitutionsController();

router.use(authMiddleware);

// Public to authenticated users for directory listing
router.get('/', ctrl.getAll.bind(ctrl));
router.get('/:id', ctrl.getById.bind(ctrl));

// Platform Governance: Super Admin exclusive operations
router.post('/', isSuperAdmin, ctrl.create.bind(ctrl));
router.patch('/:id', isSuperAdmin, ctrl.update.bind(ctrl));
router.delete('/:id', isSuperAdmin, ctrl.remove.bind(ctrl));

export default router;
