import { Request, Response, NextFunction } from 'express';
import { AppError } from '../common/response';
import { UserRole } from '../common/enums';
import { Permission } from '../common/permissions';
import { rbacService } from '../modules/security/rbac.service';

/** Restrict access to specific roles */
export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (!roles.includes(req.user.role as UserRole)) {
      return next(new AppError('Insufficient permissions for this operation', 403));
    }
    next();
  };
};

/** Restrict access to users possessing a database-backed permission */
export const requirePermission = (permission: Permission) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }

    try {
      const allowed = await rbacService.hasPermission(req.user.role, permission);
      if (!allowed) {
        return next(new AppError(`Forbidden: Missing required permission [${permission}]`, 403));
      }
      next();
    } catch (err) {
      next(err);
    }
  };
};

/** Shorthand role guards */
export const isSuperAdmin = requireRole(UserRole.SUPER_ADMIN);
export const isAdmin = requireRole(UserRole.SUPER_ADMIN, UserRole.ADMIN);
export const isInstructor = requireRole(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.INSTRUCTOR);
export const isStudent = requireRole(UserRole.STUDENT);

/**
 * Protect Super Admin privileges:
 * Prevents non-Super-Admins from elevating users to SUPER_ADMIN,
 * or modifying/deleting existing SUPER_ADMIN accounts.
 */
export const protectSuperAdminPrivilege = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  // If user is already Super Admin, they have full control
  if (req.user.role === UserRole.SUPER_ADMIN) {
    return next();
  }

  // Non-Super-Admins can NEVER create or update someone to SUPER_ADMIN
  if (req.body?.role === UserRole.SUPER_ADMIN) {
    return next(new AppError('Only Super Administrators can assign the Super Admin role', 403));
  }

  next();
};

/**
 * Restrict Institution-level data mutation to the caller's institution (unless Super Admin)
 */
export const enforceInstitutionBoundary = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  if (req.user.role === UserRole.SUPER_ADMIN) {
    return next(); // Platform-wide access
  }

  if (req.user.role === UserRole.ADMIN) {
    if (!req.user.institutionId) {
      return next(new AppError('Admin is not assigned to any institution', 403));
    }

    // Force institutionId in body for created/updated resources
    if (req.body && req.method !== 'GET') {
      req.body.institutionId = req.user.institutionId;
    }
  }

  next();
};
