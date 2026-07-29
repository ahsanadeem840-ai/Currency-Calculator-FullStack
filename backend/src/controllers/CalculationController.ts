import { Request, Response, NextFunction } from 'express';
import { Calculation } from '../models/Calculation';
import { z } from 'zod';

export const saveCalculationSchema = z.object({
  expression: z.string().min(1, 'Expression is required'),
  result: z.string().min(1, 'Result is required'),
});

export const getCalculationsQuerySchema = z.object({
  page: z.string().optional().transform(val => val ? parseInt(val) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
  search: z.string().optional().default(''),
  sort: z.string().optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const saveCalculation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { expression, result } = req.body;
    const userIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    const calculation = new Calculation({
      expression,
      result,
      userIp: typeof userIp === 'string' ? userIp : undefined,
    });

    await calculation.save();
    res.status(201).json({ status: 'success', data: calculation });
  } catch (err) {
    next(err);
  }
};

export const getCalculations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, search, sort, order } = req.query as any;

    const query: any = {};
    if (search) {
      query.$or = [
        { expression: { $regex: search, $options: 'i' } },
        { result: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const total = await Calculation.countDocuments(query);
    const calculations = await Calculation.find(query)
      .sort({ [sort]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      status: 'success',
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
      data: calculations,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteCalculation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const calculation = await Calculation.findByIdAndDelete(id);
    if (!calculation) {
      res.status(404).json({ status: 'error', message: 'Calculation not found' });
      return;
    }
    res.status(200).json({ status: 'success', message: 'Calculation deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const clearCalculations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await Calculation.deleteMany({});
    res.status(200).json({ status: 'success', message: 'All calculations cleared successfully' });
  } catch (err) {
    next(err);
  }
};

export const exportCalculations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const calculations = await Calculation.find({}).sort({ createdAt: -1 });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=calculations_history.csv');

    res.write('ID,Expression,Result,IP Address,Created At\n');

    for (const calc of calculations) {
      const expression = `"${calc.expression.replace(/"/g, '""')}"`;
      const result = `"${calc.result.replace(/"/g, '""')}"`;
      const ip = calc.userIp || 'N/A';
      const date = calc.createdAt.toISOString();
      res.write(`${calc._id},${expression},${result},${ip},${date}\n`);
    }

    res.end();
  } catch (err) {
    next(err);
  }
};
