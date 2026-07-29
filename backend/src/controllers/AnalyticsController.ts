import { Request, Response, NextFunction } from 'express';
import { Calculation } from '../models/Calculation';
import { CurrencyConversion } from '../models/CurrencyConversion';

export const getDashboardAnalytics = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // 1. Total Counts
    const totalCalculations = await Calculation.countDocuments({});
    const totalConversions = await CurrencyConversion.countDocuments({});

    // 2. Top currencies converted
    const topCurrencies = await CurrencyConversion.aggregate([
      { $group: { _id: '$targetCurrency', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // 3. Conversions by day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const conversionsByDay = await CurrencyConversion.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
          volume: { $sum: '$amount' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // 4. Calculations by day (last 7 days)
    const calculationsByDay = await Calculation.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        totalCalculations,
        totalConversions,
        topCurrencies: topCurrencies.map((c) => ({ currency: c._id, count: c.count })),
        conversionsByDay,
        calculationsByDay,
      }
    });
  } catch (err) {
    next(err);
  }
};
