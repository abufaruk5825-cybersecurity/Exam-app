import { prisma } from '../../config/database';
import { getPagination, buildPaginationMeta } from '../../common/pagination';

export class SecurityService {
  async getAuditLogs(query: { page?: number; limit?: number; userId?: string; action?: string }) {
    const { skip, take, page, limit } = getPagination(query);
    const where = {
      ...(query.userId && { userId: query.userId }),
      ...(query.action && { action: query.action }),
    };
    const [logs, total] = await Promise.all([
      prisma.securityLog.findMany({
        where, skip, take,
        include: { user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.securityLog.count({ where }),
    ]);
    return { logs, meta: buildPaginationMeta(total, page ?? 1, limit ?? 20) };
  }

  async getActiveSessions(query: { page?: number; limit?: number }) {
    const { skip, take, page, limit } = getPagination(query);
    const now = new Date();
    const [sessions, total] = await Promise.all([
      prisma.userSession.findMany({
        where: { expiresAt: { gt: now } },
        include: { user: { select: { id: true, firstName: true, lastName: true, role: true } } },
        skip, take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.userSession.count({ where: { expiresAt: { gt: now } } }),
    ]);
    return { sessions, meta: buildPaginationMeta(total, page ?? 1, limit ?? 20) };
  }

  async revokeSession(sessionId: string) {
    return prisma.userSession.delete({ where: { id: sessionId } });
  }

  // Log a security event (called from other services)
  static async log(userId: string, action: string, ipAddress: string, userAgent: string, metadata?: object) {
    return prisma.securityLog.create({
      data: { userId, action, ipAddress, userAgent, metadata },
    });
  }
}

