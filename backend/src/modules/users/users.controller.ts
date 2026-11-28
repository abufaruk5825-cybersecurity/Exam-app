import { Request, Response, NextFunction } from 'express';
import { UsersService } from './users.service';
import { successResponse } from '../../common/response';
import { HTTP_STATUS } from '../../common/constants';

const svc = new UsersService();

export class UsersController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.findAll(req.query as never, req.user);
      res.json(successResponse('Users fetched', result.users, result.meta));
    } catch (e) { next(e); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await svc.findById(req.params.id, req.user);
      res.json(successResponse('User fetched', user));
    } catch (e) { next(e); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await svc.create(req.body, req.user);
      res.status(HTTP_STATUS.CREATED).json(successResponse('User created', user));
    } catch (e) { next(e); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await svc.update(req.params.id, req.body, req.user);
      res.json(successResponse('User updated', user));
    } catch (e) { next(e); }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await svc.remove(req.params.id, req.user);
      res.status(HTTP_STATUS.NO_CONTENT).send();
    } catch (e) { next(e); }
  }

  async getStudents(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.getStudents(req.query as never, req.user);
      res.json(successResponse('Students fetched', result.users, result.meta));
    } catch (e) { next(e); }
  }

  async getInstructors(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await svc.getInstructors(req.query as never, req.user);
      res.json(successResponse('Instructors fetched', result.users, result.meta));
    } catch (e) { next(e); }
  }

  // Self-service: any authenticated user can update their own profile
  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await svc.updateProfile(req.user!.id, req.body);
      res.json(successResponse('Profile updated', user));
    } catch (e) { next(e); }
  }

  // Self-service: any authenticated user can change their own password
  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      await svc.changePassword(req.user!.id, req.body);
      res.json(successResponse('Password changed successfully', null));
    } catch (e) { next(e); }
  }
}
