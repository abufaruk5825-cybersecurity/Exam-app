import { Router } from 'express';
import { SecurityController } from './security.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { isAdmin, isSuperAdmin } from '../../middleware/role.middleware';

const router = Router();
const ctrl   = new SecurityController();

router.use(authMiddleware);

// Audit logs and sessions accessible to administrators
router.get('/logs',              isAdmin, ctrl.getLogs.bind(ctrl));
router.get('/sessions',          isAdmin, ctrl.getSessions.bind(ctrl));
router.delete('/sessions/:id',   isAdmin, ctrl.revokeSession.bind(ctrl));

// Database-backed RBAC permission management — Super Admin exclusive
router.get('/permissions',         isAdmin,      ctrl.getRolePermissions.bind(ctrl));
router.post('/permissions/assign', isSuperAdmin, ctrl.assignPermission.bind(ctrl));
router.post('/permissions/revoke', isSuperAdmin, ctrl.revokePermission.bind(ctrl));

export default router;
