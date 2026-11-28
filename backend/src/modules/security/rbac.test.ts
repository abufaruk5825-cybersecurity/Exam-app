import { Permissions } from '../../common/permissions';
import { UserRole } from '../../common/enums';
import { rbacService } from './rbac.service';

describe('Role-Based Access Control (RBAC) System', () => {
  describe('Least Privilege & Role Isolation', () => {
    it('Super Admin has full access to all permissions across the system', async () => {
      const superAdminPermissions = await rbacService.getPermissionsForRole(UserRole.SUPER_ADMIN);
      expect(superAdminPermissions).toContain(Permissions.SETTINGS_PLATFORM);
      expect(superAdminPermissions).toContain(Permissions.INSTITUTIONS_CREATE);
      expect(superAdminPermissions).toContain(Permissions.INSTITUTIONS_DELETE);
      expect(superAdminPermissions).toContain(Permissions.USERS_MANAGE_ADMINS);
      expect(superAdminPermissions).toContain(Permissions.SECURITY_READ_GLOBAL);
    });

    it('Admin cannot access Super Admin exclusive permissions or platform settings', async () => {
      const adminPermissions = await rbacService.getPermissionsForRole(UserRole.ADMIN);
      expect(adminPermissions).not.toContain(Permissions.SETTINGS_PLATFORM);
      expect(adminPermissions).not.toContain(Permissions.INSTITUTIONS_CREATE);
      expect(adminPermissions).not.toContain(Permissions.INSTITUTIONS_DELETE);
      expect(adminPermissions).not.toContain(Permissions.USERS_MANAGE_ADMINS);
      expect(adminPermissions).not.toContain(Permissions.SECURITY_READ_GLOBAL);

      const hasAdminPlatformSettings = await rbacService.hasPermission(UserRole.ADMIN, Permissions.SETTINGS_PLATFORM);
      expect(hasAdminPlatformSettings).toBe(false);
    });

    it('Admin has full management permissions within their institution', async () => {
      const adminPermissions = await rbacService.getPermissionsForRole(UserRole.ADMIN);
      expect(adminPermissions).toContain(Permissions.USERS_CREATE);
      expect(adminPermissions).toContain(Permissions.COURSES_CREATE);
      expect(adminPermissions).toContain(Permissions.EXAMS_CREATE);
      expect(adminPermissions).toContain(Permissions.RESULTS_READ_INSTITUTION);
      expect(adminPermissions).toContain(Permissions.ANALYTICS_INSTITUTION);
    });

    it('Instructor is restricted to assigned courses, exam creation, and grading', async () => {
      const instructorPerms = await rbacService.getPermissionsForRole(UserRole.INSTRUCTOR);
      expect(instructorPerms).toContain(Permissions.COURSES_READ);
      expect(instructorPerms).toContain(Permissions.EXAMS_CREATE);
      expect(instructorPerms).toContain(Permissions.QUESTIONS_CREATE);
      expect(instructorPerms).toContain(Permissions.GRADING_EVALUATE);

      // Instructors cannot manage users, institutions, or platform settings
      expect(instructorPerms).not.toContain(Permissions.USERS_CREATE);
      expect(instructorPerms).not.toContain(Permissions.INSTITUTIONS_READ);
      expect(instructorPerms).not.toContain(Permissions.SETTINGS_PLATFORM);
    });

    it('Student has strict least-privilege access and zero access to question banks or grading', async () => {
      const studentPerms = await rbacService.getPermissionsForRole(UserRole.STUDENT);
      expect(studentPerms).toContain(Permissions.EXAMS_TAKE);
      expect(studentPerms).toContain(Permissions.RESULTS_READ_OWN);
      expect(studentPerms).toContain(Permissions.COURSES_READ);

      // Must NEVER have access to Question Bank, Exam Creation, or Grading
      expect(studentPerms).not.toContain(Permissions.QUESTIONS_READ);
      expect(studentPerms).not.toContain(Permissions.QUESTIONS_CREATE);
      expect(studentPerms).not.toContain(Permissions.EXAMS_CREATE);
      expect(studentPerms).not.toContain(Permissions.GRADING_EVALUATE);
      expect(studentPerms).not.toContain(Permissions.USERS_CREATE);
      expect(studentPerms).not.toContain(Permissions.SETTINGS_PLATFORM);
    });
  });

  describe('Dynamic Role Permission Lookup & Modification', () => {
    it('Assigning a new permission to a role grants that permission', async () => {
      await rbacService.assignPermission(UserRole.STUDENT, Permissions.ANALYTICS_INSTITUTION);
      const hasPermission = await rbacService.hasPermission(UserRole.STUDENT, Permissions.ANALYTICS_INSTITUTION);
      expect(hasPermission).toBe(true);
    });

    it('Revoking a permission removes it from the role', async () => {
      await rbacService.revokePermission(UserRole.STUDENT, Permissions.ANALYTICS_INSTITUTION);
      const hasPermission = await rbacService.hasPermission(UserRole.STUDENT, Permissions.ANALYTICS_INSTITUTION);
      expect(hasPermission).toBe(false);
    });
  });
});
