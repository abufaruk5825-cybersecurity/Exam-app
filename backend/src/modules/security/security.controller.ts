import { Request, Response, NextFunction } from 'express';
import { SecurityService } from './security.service';
import { rbacService } from './rbac.service';
import { successResponse } from '../../common/response';
import { HTTP_STATUS } from '../../common/constants';
import { UserRole } from '../../common/enums';

const svc = new SecurityService();

export class SecurityController {
  async getLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.getAuditLogs(req.query as never);
      res.json(successResponse('Audit logs fetched', result.logs, result.meta));
    } catch (e) { next(e); }
  }

  async getSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.getActiveSessions(req.query as never);
      res.json(successResponse('Active sessions fetched', result.sessions, result.meta));
    } catch (e) { next(e); }
  }

  async revokeSession(req: Request, res: Response, next: NextFunction) {
    try {
      await svc.revokeSession(req.params.id);
      res.status(HTTP_STATUS.NO_CONTENT).send();
    } catch (e) { next(e); }
  }

  async getRolePermissions(_req: Request, res: Response, next: NextFunction) {
    try {
      const matrix = await rbacService.getAllRolePermissions();
      res.json(successResponse('Role permissions matrix fetched', matrix));
    } catch (e) { next(e); }
  }

  async assignPermission(req: Request, res: Response, next: NextFunction) {
    try {
      const { role, permission } = req.body;
      await rbacService.assignPermission(role as UserRole, permission);
      res.json(successResponse(`Permission [${permission}] granted to role [${role}]`));
    } catch (e) { next(e); }
  }

  async revokePermission(req: Request, res: Response, next: NextFunction) {
    try {
      const { role, permission } = req.body;
      await rbacService.revokePermission(role as UserRole, permission);
      res.json(successResponse(`Permission [${permission}] revoked from role [${role}]`));
    } catch (e) { next(e); }
  }
}
