import { prisma } from '../../config/database';
import { getPagination, buildPaginationMeta } from '../../common/pagination';
import { NotificationType } from '../../common/enums';

export class NotificationsService {
  async getAll(userId: string, query: { page?: number; limit?: number }) {
    const { skip, take, page, limit } = getPagination(query);
    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        skip, take,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.count({ where: { userId } }),
    ]);
    const unreadCount = await prisma.notification.count({ where: { userId, isRead: false } });
    return { notifications, unreadCount, meta: buildPaginationMeta(total, page ?? 1, limit ?? 20) };
  }

  async markAsRead(id: string, userId: string) {
    return prisma.notification.update({ where: { id }, data: { isRead: true } });
  }

  async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
  }

  async remove(id: string, userId: string) {
    return prisma.notification.deleteMany({ where: { id, userId } });
  }

  // Helper: create a notification (called by other services)
  static async create(userId: string, title: string, message: string, type: NotificationType = NotificationType.SYSTEM) {
    return prisma.notification.create({ data: { userId, title, message, type } });
  }
}

