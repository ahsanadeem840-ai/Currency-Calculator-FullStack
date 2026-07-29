import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  saveCalculation,
  getCalculations,
  deleteCalculation,
  clearCalculations,
  exportCalculations,
  saveCalculationSchema,
  getCalculationsQuerySchema
} from '../controllers/CalculationController';
import {
  convertCurrency,
  getRates,
  getHistory,
  deleteConversion,
  clearHistory,
  exportConversions,
  convertCurrencySchema,
  getHistoryQuerySchema
} from '../controllers/CurrencyController';
import { getDashboardAnalytics } from '../controllers/AnalyticsController';
import { validateBody, validateQuery } from '../middleware/validator';

const router = Router();

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { status: 'error', message: 'Too many write operations from this IP, please try again after 15 minutes.' }
});

/**
 * @openapi
 * /api/analytics:
 *   get:
 *     summary: Retrieve dashboard KPI metrics and historical counts
 *     responses:
 *       200:
 *         description: Successfully fetched analytics
 */
router.get('/analytics', getDashboardAnalytics);

/**
 * @openapi
 * /api/calculations:
 *   post:
 *     summary: Save a new calculation expression and result
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - expression
 *               - result
 *             properties:
 *               expression:
 *                 type: string
 *               result:
 *                 type: string
 *     responses:
 *       201:
 *         description: Calculation saved
 *   get:
 *     summary: Fetch calculations list with search and pagination
 *     responses:
 *       200:
 *         description: List of calculations
 *   delete:
 *     summary: Clear all calculations
 *     responses:
 *       200:
 *         description: All calculations cleared
 */
router.post('/calculations', writeLimiter, validateBody(saveCalculationSchema), saveCalculation);
router.get('/calculations', validateQuery(getCalculationsQuerySchema), getCalculations);
router.delete('/calculations', clearCalculations);
router.delete('/calculations/:id', deleteCalculation);
router.get('/calculations/export/csv', exportCalculations);

/**
 * @openapi
 * /api/currency:
 *   post:
 *     summary: Perform a currency conversion and save the record
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - baseCurrency
 *               - targetCurrency
 *               - amount
 *             properties:
 *               baseCurrency:
 *                 type: string
 *               targetCurrency:
 *                 type: string
 *               amount:
 *                 type: number
 *     responses:
 *       201:
 *         description: Conversion computed and saved
 */
router.post('/currency', writeLimiter, validateBody(convertCurrencySchema), convertCurrency);

/**
 * @openapi
 * /api/currency/rates/{base}:
 *   get:
 *     summary: Fetch real-time exchange rates for a base currency
 *     parameters:
 *       - in: path
 *         name: base
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Rates dictionary
 */
router.get('/currency/rates/:base', getRates);

/**
 * @openapi
 * /api/currency/history:
 *   get:
 *     summary: Fetch conversions list with search and pagination
 *     responses:
 *       200:
 *         description: List of conversions
 *   delete:
 *     summary: Clear all conversions
 *     responses:
 *       200:
 *         description: All conversions cleared
 */
router.get('/currency/history', validateQuery(getHistoryQuerySchema), getHistory);
router.delete('/currency/history', clearHistory);
router.delete('/currency/:id', deleteConversion);
router.get('/currency/export/csv', exportConversions);

export default router;
