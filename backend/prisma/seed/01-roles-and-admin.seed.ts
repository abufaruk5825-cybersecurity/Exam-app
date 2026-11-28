import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { ROLE_DEFAULT_PERMISSIONS } from '../../src/common/permissions';

export async function seedRolesAndAdmin(prisma: PrismaClient) {
  const hashedPassword = await bcrypt.hash('SuperAdmin@123', 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@oems.com' },
    update: {},
    create: {
      firstName: 'Super',
      lastName: 'Admin',
      email: 'superadmin@oems.com',
      password: hashedPassword,
      role: 'SUPER_ADMIN',
      isActive: true,
      isEmailVerified: true,
    },
  });

  // Seed default database-backed permissions
  for (const [role, perms] of Object.entries(ROLE_DEFAULT_PERMISSIONS)) {
    for (const permission of perms) {
      try {
        await (prisma as any).rolePermission?.upsert({
          where: {
            role_permission: { role, permission },
          },
          update: {},
          create: { role, permission },
        });
      } catch {
        // Safe skip if table pending migration
      }
    }
  }

  return { superAdmin };
}
