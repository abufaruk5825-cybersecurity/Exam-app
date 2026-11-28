import jwt from 'jsonwebtoken';
import { prisma } from '../../config/database';
import { env } from '../../config/env';
import { AppError } from '../../common/response';
import { hashPassword, comparePassword, sanitizeUser } from '../../common/helpers';
import { UserRole } from '../../common/enums';
import {
  RegisterDto,
  LoginDto,
  RefreshTokenDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  ChangePasswordDto,
} from './auth.schema';

export class AuthService {
  private generateTokens(userId: string, email: string, role: string) {
    const payload = { userId, email, role };
    const accessToken = jwt.sign(payload, env.JWT_SECRET as string, { expiresIn: '15m' });
    const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET as string, { expiresIn: '7d' });
    return { accessToken, refreshToken };
  }

  async register(dto: RegisterDto) {
    const existing = await prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new AppError('Email already in use', 409);

    const hashedPassword = await hashPassword(dto.password);
    const user = await prisma.user.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        password: hashedPassword,
        // Public self-registration is strictly restricted to STUDENT role for security and compliance
        role: UserRole.STUDENT,
        institutionId: dto.institutionId,
      },
    });

    const tokens = this.generateTokens(user.id, user.email, user.role);
    return { user: sanitizeUser(user), ...tokens };
  }

  async login(dto: LoginDto, ipAddress: string, userAgent: string) {
    const user = await prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new AppError('Invalid email or password', 401);
    if (!user.isActive) throw new AppError('Account is deactivated', 401);

    const isValid = await comparePassword(dto.password, user.password);
    if (!isValid) throw new AppError('Invalid email or password', 401);

    const tokens = this.generateTokens(user.id, user.email, user.role);

    // Log security event
    await prisma.securityLog.create({
      data: { userId: user.id, action: 'LOGIN', ipAddress, userAgent },
    });

    return { user: sanitizeUser(user), ...tokens };
  }

  async refreshToken(dto: RefreshTokenDto | string) {
    const token = typeof dto === 'string' ? dto : dto.refreshToken;
    try {
      const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as {
        userId: string;
        email: string;
        role: string;
      };
      const user = await prisma.user.findUnique({ where: { id: payload.userId } });
      if (!user || !user.isActive) throw new AppError('Invalid refresh token', 401);
      return this.generateTokens(user.id, user.email, user.role);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401);
    }
  }

  async logout(userId: string, _refreshToken?: string) {
    await prisma.securityLog.create({
      data: { userId, action: 'LOGOUT', ipAddress: '', userAgent: '' },
    });
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, firstName: true, lastName: true,
        role: true, isActive: true, createdAt: true,
        institution: { select: { id: true, name: true } },
      },
    });
    if (!user) throw new AppError('User not found', 404);
    return user;
  }

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return; // Don't reveal if email exists
    // TODO: generate reset token and send email
  }

  async resetPassword(_dto: ResetPasswordDto) {
    // TODO: verify token and update password
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError('User not found', 404);

    const isValid = await comparePassword(dto.currentPassword, user.password);
    if (!isValid) throw new AppError('Current password is incorrect', 400);

    const hashedPassword = await hashPassword(dto.newPassword);
    await prisma.user.update({ where: { id: userId }, data: { password: hashedPassword } });
  }
}

