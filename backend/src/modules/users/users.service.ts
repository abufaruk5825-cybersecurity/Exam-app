import { prisma } from '../../config/database';
import { AppError } from '../../common/response';
import { getPagination, buildPaginationMeta } from '../../common/pagination';
import { sanitizeUser, hashPassword, comparePassword } from '../../common/helpers';
import { CreateUserDto, UpdateUserDto, UpdateProfileDto, ChangePasswordDto, UserQueryDto } from './users.dto';
import { UserRole } from '../../common/enums';

interface CallerContext {
  id: string;
  role: string;
  institutionId?: string;
}

export class UsersService {
  async findAll(query: UserQueryDto, caller?: CallerContext) {
    const { skip, take, page, limit } = getPagination(query);

    // If caller is an Admin, scope strictly to their institution
    const institutionFilter =
      caller?.role === UserRole.ADMIN && caller.institutionId
        ? caller.institutionId
        : undefined;

    const where = {
      ...(query.search && {
        OR: [
          { firstName: { contains: query.search, mode: 'insensitive' as const } },
          { lastName:  { contains: query.search, mode: 'insensitive' as const } },
          { email:     { contains: query.search, mode: 'insensitive' as const } },
        ],
      }),
      ...(query.role     && { role:     query.role }),
      ...(query.isActive !== undefined && { isActive: query.isActive }),
      ...(institutionFilter && { institutionId: institutionFilter }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where, skip, take,
        select: {
          id: true, firstName: true, lastName: true, email: true,
          role: true, isActive: true, createdAt: true,
          institution: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return { users, meta: buildPaginationMeta(total, page, limit) };
  }

  async findById(id: string, caller?: CallerContext) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true, firstName: true, lastName: true, email: true,
        role: true, isActive: true, isEmailVerified: true,
        profileImageUrl: true, lastLoginAt: true, createdAt: true,
        institutionId: true,
        institution: { select: { id: true, name: true } },
        _count: { select: { attempts: true, taughtCourses: true } },
      },
    });
    if (!user) throw new AppError('User not found', 404);

    // If caller is an Admin, prevent viewing users from different institutions
    if (caller?.role === UserRole.ADMIN && caller.institutionId && user.institutionId && user.institutionId !== caller.institutionId) {
      throw new AppError('Access denied to users outside your institution', 403);
    }

    return user;
  }

  async create(dto: CreateUserDto, caller?: CallerContext) {
    // Prevent non-Super-Admins from creating Super Admin accounts
    if (dto.role === UserRole.SUPER_ADMIN && caller?.role !== UserRole.SUPER_ADMIN) {
      throw new AppError('Only Super Administrators can create Super Admin accounts', 403);
    }

    // Force institution ID to caller's institution if caller is Admin
    if (caller?.role === UserRole.ADMIN && caller.institutionId) {
      dto.institutionId = caller.institutionId;
    }

    const existing = await prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new AppError('Email already in use', 409);

    const hashed = await hashPassword(dto.password);
    const user = await prisma.user.create({
      data: { ...dto, password: hashed },
    });
    return sanitizeUser(user);
  }

  async update(id: string, dto: UpdateUserDto, caller?: CallerContext) {
    const existing = await this.findById(id, caller);

    // Prevent non-Super-Admins from modifying Super Admin accounts
    if (existing.role === UserRole.SUPER_ADMIN && caller?.role !== UserRole.SUPER_ADMIN) {
      throw new AppError('Cannot modify a Super Administrator account', 403);
    }

    // Prevent non-Super-Admins from promoting anyone to Super Admin
    if (dto.role === UserRole.SUPER_ADMIN && caller?.role !== UserRole.SUPER_ADMIN) {
      throw new AppError('Only Super Administrators can assign the Super Admin role', 403);
    }

    const user = await prisma.user.update({ where: { id }, data: dto });
    return sanitizeUser(user);
  }

  async remove(id: string, caller?: CallerContext) {
    const existing = await this.findById(id, caller);

    // Never allow deleting a Super Admin unless caller is another Super Admin
    if (existing.role === UserRole.SUPER_ADMIN) {
      if (caller?.role !== UserRole.SUPER_ADMIN) {
        throw new AppError('Cannot delete a Super Administrator account', 403);
      }
      if (caller?.id === id) {
        throw new AppError('You cannot delete your own Super Administrator account', 400);
      }
    }

    await prisma.user.delete({ where: { id } });
  }

  async getStudents(query: UserQueryDto, caller?: CallerContext) {
    return this.findAll({ ...query, role: UserRole.STUDENT }, caller);
  }

  async getInstructors(query: UserQueryDto, caller?: CallerContext) {
    return this.findAll({ ...query, role: UserRole.INSTRUCTOR }, caller);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: dto,
    });
    return sanitizeUser(user);
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError('User not found', 404);

    const match = await comparePassword(dto.currentPassword, user.password);
    if (!match) throw new AppError('Current password is incorrect', 400);

    const hashed = await hashPassword(dto.newPassword);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });
  }
}
