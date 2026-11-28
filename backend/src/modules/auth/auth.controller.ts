/// <reference path="../../types/express.d.ts" />
/// <reference path="../../types/express.d.ts" />
import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { successResponse } from '../../common/response';
import { HTTP_STATUS } from '../../common/constants';

const authService = new AuthService();

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.register(req.body);
      res.status(HTTP_STATUS.CREATED).json(successResponse('Account created successfully', result));
    } catch (error) { next(error); }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.login(req.body, req.ip || '', req.get('user-agent') || '');
      res.status(HTTP_STATUS.OK).json(successResponse('Login successful', result));
    } catch (error) { next(error); }
  }

  async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await authService.refreshToken(req.body.refreshToken);
      res.status(HTTP_STATUS.OK).json(successResponse('Token refreshed', result));
    } catch (error) { next(error); }
  }

  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await authService.logout(req.user!.id, req.body.refreshToken);
      res.status(HTTP_STATUS.OK).json(successResponse('Logged out successfully'));
    } catch (error) { next(error); }
  }

  async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await authService.getMe(req.user!.id);
      res.status(HTTP_STATUS.OK).json(successResponse('Profile fetched', user));
    } catch (error) { next(error); }
  }

  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await authService.forgotPassword(req.body.email);
      res.status(HTTP_STATUS.OK).json(successResponse('Password reset email sent if account exists'));
    } catch (error) { next(error); }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await authService.resetPassword(req.body);
      res.status(HTTP_STATUS.OK).json(successResponse('Password reset successful'));
    } catch (error) { next(error); }
  }

  async changePassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await authService.changePassword(req.user!.id, req.body);
      res.status(HTTP_STATUS.OK).json(successResponse('Password changed successfully'));
    } catch (error) { next(error); }
  }
}

