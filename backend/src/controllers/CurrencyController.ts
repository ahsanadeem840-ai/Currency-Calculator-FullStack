import { Request, Response, NextFunction } from 'express';
import { CurrencyConversion } from '../models/CurrencyConversion';
import { fetchExchangeRates } from '../services/ExchangeRateService';
import { z } from 'zod';

export const convertCurrencySchema = z.object({
  baseCurrency: z.string().length(3, 'Base currency must be 3 characters'),
  targetCurrency: z.string().length(3, 'Target currency must be 3 characters'),
  amount: z.number().positive('Amount must be positive'),
});

export const getHistoryQuerySchema = z.object({
  page: z.string().optional().transform(val => val ? parseInt(val) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
  search: z.string().optional().default(''),
  sort: z.string().optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const convertCurrency = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { baseCurrency, targetCurrency, amount } = req.body;
    const baseUpper = baseCurrency.toUpperCase();
    const targetUpper = targetCurrency.toUpperCase();

    const rates = await fetchExchangeRates(baseUpper);
    const rate = rates[targetUpper];

    if (!rate) {
      res.status(400).json({ status: 'error', message: `Target currency "${targetUpper}" is not supported.` });
      return;
    }

    const convertedAmount = amount * rate;

    const conversion = new CurrencyConversion({
      baseCurrency: baseUpper,
      targetCurrency: targetUpper,
      exchangeRate: rate,
      amount,
      convertedAmount,
    });

    await conversion.save();
    res.status(201).json({ status: 'success', data: conversion });
  } catch (err) {
    next(err);
  }
};

export const getRates = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { base } = req.params;
    const baseUpper = base.toUpperCase();
    const rates = await fetchExchangeRates(baseUpper);
    res.status(200).json({ status: 'success', baseCurrency: baseUpper, rates });
  } catch (err) {
    next(err);
  }
};

export const getHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, search, sort, order } = req.query as any;

    const query: any = {};
    if (search) {
      query.$or = [
        { baseCurrency: { $regex: search, $options: 'i' } },
        { targetCurrency: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const total = await CurrencyConversion.countDocuments(query);
    const history = await CurrencyConversion.find(query)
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
      data: history,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteConversion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const conversion = await CurrencyConversion.findByIdAndDelete(id);
    if (!conversion) {
      res.status(404).json({ status: 'error', message: 'Record not found' });
      return;
    }
    res.status(200).json({ status: 'success', message: 'Record deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const clearHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await CurrencyConversion.deleteMany({});
    res.status(200).json({ status: 'success', message: 'All conversion records cleared successfully' });
  } catch (err) {
    next(err);
  }
};

export const exportConversions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const history = await CurrencyConversion.find({}).sort({ createdAt: -1 });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=currency_history.csv');

    res.write('ID,Base Currency,Target Currency,Exchange Rate,Amount,Converted Amount,Created At\n');

    for (const record of history) {
      const date = record.createdAt.toISOString();
      res.write(`${record._id},${record.baseCurrency},${record.targetCurrency},${record.exchangeRate},${record.amount},${record.convertedAmount},${date}\n`);
    }

    res.end();
  } catch (err) {
    next(err);
  }
};
