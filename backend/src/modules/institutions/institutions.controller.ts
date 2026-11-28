import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { successResponse, AppError } from '../../common/response';

export class InstitutionsController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const institutions = await prisma.institution.findMany({
        include: {
          _count: {
            select: { users: true, departments: true },
          },
          departments: {
            select: { id: true, name: true, code: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      res.json(successResponse('Institutions fetched', institutions));
    } catch (e) { next(e); }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const institution = await prisma.institution.findUnique({
        where: { id: req.params.id },
        include: {
          departments: true,
          _count: { select: { users: true, departments: true } },
        },
      });
      if (!institution) throw new AppError('Institution not found', 404);
      res.json(successResponse('Institution fetched', institution));
    } catch (e) { next(e); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, code, address, website, isActive } = req.body;
      if (!name || !code) throw new AppError('Name and code are required', 400);

      const existing = await prisma.institution.findUnique({ where: { code: code.toUpperCase() } });
      if (existing) throw new AppError('Institution code already exists', 409);

      const institution = await prisma.institution.create({
        data: {
          name,
          code: code.toUpperCase(),
          address: address || null,
          website: website || null,
          isActive: isActive !== undefined ? Boolean(isActive) : true,
        },
        include: {
          _count: { select: { users: true, departments: true } },
        },
      });
      res.status(201).json(successResponse('Institution created', institution));
    } catch (e) { next(e); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, code, address, website, isActive } = req.body;
      const institution = await prisma.institution.update({
        where: { id: req.params.id },
        data: {
          ...(name && { name }),
          ...(code && { code: code.toUpperCase() }),
          ...(address !== undefined && { address }),
          ...(website !== undefined && { website }),
          ...(isActive !== undefined && { isActive: Boolean(isActive) }),
        },
        include: {
          _count: { select: { users: true, departments: true } },
        },
      });
      res.json(successResponse('Institution updated', institution));
    } catch (e) { next(e); }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.institution.delete({ where: { id: req.params.id } });
      res.status(204).send();
    } catch (e) { next(e); }
  }
}
