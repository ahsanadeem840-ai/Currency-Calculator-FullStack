import { Schema, model, Document } from 'mongoose';

export interface ICalculation extends Document {
  expression: string;
  result: string;
  userIp?: string;
  createdAt: Date;
}

const CalculationSchema = new Schema<ICalculation>({
  expression: { type: String, required: true },
  result: { type: String, required: true },
  userIp: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Add text index for searching
CalculationSchema.index({ expression: 'text', result: 'text' });

export const Calculation = model<ICalculation>('Calculation', CalculationSchema);
