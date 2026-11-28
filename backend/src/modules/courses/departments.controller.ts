import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../config/database';
import { successResponse, AppError } from '../../common/response';

export class DepartmentsController {
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const departments = await prisma.department.findMany({
        include: {
          institution: { select: { id: true, name: true } },
          _count: { select: { courses: true } },
        },
        orderBy: { name: 'asc' },
      });
      res.json(successResponse('Departments fetched', departments));
    } catch (e) { next(e); }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, code, institutionId } = req.body;
      if (!name || !code) throw new AppError('Name and code are required', 400);

      let instId = institutionId;
      if (!instId) {
        const inst = await prisma.institution.findFirst();
        instId = inst?.id;
      }
      if (!instId) throw new AppError('No institution found. Create an institution first.', 400);

      const dept = await prisma.department.create({
        data: { name, code: code.toUpperCase(), institutionId: instId },
        include: { _count: { select: { courses: true } } },
      });
      res.status(201).json(successResponse('Department created', dept));
    } catch (e) { next(e); }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, code } = req.body;
      const dept = await prisma.department.update({
        where: { id: req.params.id },
        data: {
          ...(name && { name }),
          ...(code && { code: code.toUpperCase() }),
        },
        include: { _count: { select: { courses: true } } },
      });
      res.json(successResponse('Department updated', dept));
    } catch (e) { next(e); }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await prisma.department.delete({ where: { id: req.params.id } });
      res.status(204).send();
    } catch (e) { next(e); }
  }
}
