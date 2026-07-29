import { Schema, model, Document } from 'mongoose';

export interface ICurrencyConversion extends Document {
  baseCurrency: string;
  targetCurrency: string;
  exchangeRate: number;
  amount: number;
  convertedAmount: number;
  createdAt: Date;
}

const CurrencyConversionSchema = new Schema<ICurrencyConversion>({
  baseCurrency: { type: String, required: true, uppercase: true },
  targetCurrency: { type: String, required: true, uppercase: true },
  exchangeRate: { type: Number, required: true },
  amount: { type: Number, required: true },
  convertedAmount: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Add text indexing for search capability
CurrencyConversionSchema.index({ baseCurrency: 'text', targetCurrency: 'text' });

export const CurrencyConversion = model<ICurrencyConversion>('CurrencyConversion', CurrencyConversionSchema);
