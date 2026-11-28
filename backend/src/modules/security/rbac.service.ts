import { prisma } from '../../config/database';
import { Permission, ROLE_DEFAULT_PERMISSIONS } from '../../common/permissions';
import { UserRole } from '../../common/enums';

class RbacService {
  private cache: Map<string, Set<string>> = new Map();
  private lastFetchTime = 0;
  private readonly CACHE_TTL_MS = 60 * 1000; // 1 minute cache

  /**
   * Check if a given user role possesses a specific permission.
   * Backed by database records in `role_permissions` table with fallback to baseline policy.
   */
  async hasPermission(role: string, permission: Permission): Promise<boolean> {
    if (role === UserRole.SUPER_ADMIN) return true; // Super admin always has full privileges

    const permissions = await this.getPermissionsForRole(role);
    return permissions.includes(permission);
  }

  /**
   * Retrieve all permissions granted to a given role.
   */
  async getPermissionsForRole(role: string): Promise<string[]> {
    await this.refreshCacheIfStale();

    const cached = this.cache.get(role);
    if (cached && cached.size > 0) {
      return Array.from(cached);
    }

    // Fallback to coded defaults if database is not yet seeded/migrated
    return ROLE_DEFAULT_PERMISSIONS[role] || [];
  }

  /**
   * Get complete matrix of all roles and their configured permissions.
   */
  async getAllRolePermissions(): Promise<Record<string, string[]>> {
    await this.refreshCacheIfStale();

    const result: Record<string, string[]> = {};
    for (const role of Object.keys(ROLE_DEFAULT_PERMISSIONS)) {
      const cached = this.cache.get(role);
      result[role] = cached && cached.size > 0
        ? Array.from(cached)
        : ROLE_DEFAULT_PERMISSIONS[role] || [];
    }
    return result;
  }

  /**
   * Super Admin operation: Assign a permission to a role in the database.
   */
  async assignPermission(role: UserRole, permission: string): Promise<void> {
    try {
      await (prisma as any).rolePermission?.upsert({
        where: {
          role_permission: { role, permission },
        },
        update: {},
        create: { role, permission },
      });
      this.invalidateCache();
    } catch {
      // In-memory update if DB table unavailable
      if (!this.cache.has(role)) {
        this.cache.set(role, new Set(ROLE_DEFAULT_PERMISSIONS[role] || []));
      }
      this.cache.get(role)!.add(permission);
    }
  }

  /**
   * Super Admin operation: Revoke a permission from a role in the database.
   */
  async revokePermission(role: UserRole, permission: string): Promise<void> {
    try {
      await (prisma as any).rolePermission?.delete({
        where: {
          role_permission: { role, permission },
        },
      });
      this.invalidateCache();
    } catch {
      if (this.cache.has(role)) {
        this.cache.get(role)!.delete(permission);
      }
    }
  }

  private invalidateCache(): void {
    this.lastFetchTime = 0;
    this.cache.clear();
  }

  private async refreshCacheIfStale(): Promise<void> {
    const now = Date.now();
    if (this.cache.size > 0 && now - this.lastFetchTime < this.CACHE_TTL_MS) {
      return;
    }

    try {
      const dbEntries = await (prisma as any).rolePermission?.findMany();
      if (Array.isArray(dbEntries) && dbEntries.length > 0) {
        this.cache.clear();
        for (const entry of dbEntries) {
          if (!this.cache.has(entry.role)) {
            this.cache.set(entry.role, new Set());
          }
          this.cache.get(entry.role)!.add(entry.permission);
        }
        this.lastFetchTime = now;
        return;
      }
    } catch {
      // DB not reachable or table not yet migrated; use defaults
    }

    // Populate cache from baseline defaults
    this.cache.clear();
    for (const [r, perms] of Object.entries(ROLE_DEFAULT_PERMISSIONS)) {
      this.cache.set(r, new Set(perms));
    }
    this.lastFetchTime = now;
  }
}

export const rbacService = new RbacService();
