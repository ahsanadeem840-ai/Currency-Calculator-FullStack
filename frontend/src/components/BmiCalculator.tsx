'use client';

import React, { useState } from 'react';
import { Activity, User } from 'lucide-react';
import { useToast } from '../app/providers';

export default function BmiCalculator() {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [heightMetric, setHeightMetric] = useState('170'); // cm
  const [weightMetric, setWeightMetric] = useState('70'); // kg
  const [heightFt, setHeightFt] = useState('5');
  const [heightIn, setHeightIn] = useState('7');
  const [weightLbs, setWeightLbs] = useState('150');
  const [bmi, setBmi] = useState<number | null>(null);
  const [category, setCategory] = useState<string>('');
  const [color, setColor] = useState<string>('');
  const { showToast } = useToast();

  const calculateBmi = (e: React.FormEvent) => {
    e.preventDefault();
    let bmiValue = 0;

    if (unit === 'metric') {
      const h = parseFloat(heightMetric) / 100; // cm to m
      const w = parseFloat(weightMetric);
      if (isNaN(h) || isNaN(w) || h <= 0 || w <= 0) {
        showToast('Please enter valid height and weight values', 'error');
        return;
      }
      bmiValue = w / (h * h);
    } else {
      const ft = parseFloat(heightFt) || 0;
      const inch = parseFloat(heightIn) || 0;
      const lbs = parseFloat(weightLbs) || 0;
      const totalInches = ft * 12 + inch;
      if (totalInches <= 0 || lbs <= 0) {
        showToast('Please enter valid height and weight values', 'error');
        return;
      }
      bmiValue = (lbs / (totalInches * totalInches)) * 703;
    }

    const finalBmi = parseFloat(bmiValue.toFixed(1));
    setBmi(finalBmi);

    // Determine category
    if (finalBmi < 18.5) {
      setCategory('Underweight');
      setColor('text-blue-500 bg-blue-500/10 border-blue-200');
    } else if (finalBmi >= 18.5 && finalBmi <= 24.9) {
      setCategory('Normal Weight');
      setColor('text-emerald-500 bg-emerald-500/10 border-emerald-200');
    } else if (finalBmi >= 25 && finalBmi <= 29.9) {
      setCategory('Overweight');
      setColor('text-amber-500 bg-amber-500/10 border-amber-200');
    } else {
      setCategory('Obese');
      setColor('text-rose-500 bg-rose-500/10 border-rose-200');
    }

    showToast('BMI computed successfully!', 'success');
  };

  return (
    <div className="glass-card rounded-2xl p-6 w-full max-w-lg mx-auto flex flex-col gap-6">
      <div className="flex items-center gap-2 mb-2 border-b border-border/40 pb-3">
        <Activity className="h-5 w-5 text-emerald-500" />
        <h2 className="font-semibold text-base text-foreground">Body Mass Index (BMI) Calculator</h2>
      </div>

      {/* Metric/Imperial toggles */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-secondary/40 rounded-xl border border-border/40">
        <button
          onClick={() => { setUnit('metric'); setBmi(null); }}
          className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            unit === 'metric' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Metric Units (kg/cm)
        </button>
        <button
          onClick={() => { setUnit('imperial'); setBmi(null); }}
          className={`py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            unit === 'imperial' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Imperial Units (lbs/ft-in)
        </button>
      </div>

      <form onSubmit={calculateBmi} className="flex flex-col gap-4">
        {/* Height Controls */}
        {unit === 'metric' ? (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Height (cm)</label>
            <input
              type="number"
              value={heightMetric}
              onChange={(e) => { setHeightMetric(e.target.value); setBmi(null); }}
              placeholder="e.g. 175"
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Height</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={heightFt}
                onChange={(e) => { setHeightFt(e.target.value); setBmi(null); }}
                placeholder="Feet"
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition"
              />
              <input
                type="number"
                value={heightIn}
                onChange={(e) => { setHeightIn(e.target.value); setBmi(null); }}
                placeholder="Inches"
                className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition"
              />
            </div>
          </div>
        )}

        {/* Weight Controls */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase">
            Weight ({unit === 'metric' ? 'kg' : 'lbs'})
          </label>
          <input
            type="number"
            value={unit === 'metric' ? weightMetric : weightLbs}
            onChange={(e) => {
              if (unit === 'metric') setWeightMetric(e.target.value);
              else setWeightLbs(e.target.value);
              setBmi(null);
            }}
            placeholder={unit === 'metric' ? 'e.g. 70' : 'e.g. 150'}
            className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow-md shadow-primary/20 rounded-lg transition cursor-pointer text-sm"
        >
          Calculate BMI
        </button>
      </form>

      {/* Result Indicator Card */}
      {bmi !== null && (
        <div className="flex flex-col gap-4 animate-fade-in-up">
          <div className={`p-4 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 ${color}`}>
            <span className="text-xs font-medium text-muted-foreground">Your Body Mass Index</span>
            <span className="text-3xl font-extrabold tracking-tight">{bmi}</span>
            <span className="text-xs uppercase font-bold tracking-wider">{category}</span>
          </div>

          {/* Visual BMI scale bar */}
          <div className="flex flex-col gap-1">
            <div className="h-2 w-full rounded-full bg-secondary overflow-hidden flex">
              <div className="h-full bg-blue-500" style={{ width: '25%' }} title="Underweight" />
              <div className="h-full bg-emerald-500" style={{ width: '35%' }} title="Normal Weight" />
              <div className="h-full bg-amber-500" style={{ width: '20%' }} title="Overweight" />
              <div className="h-full bg-rose-500" style={{ width: '20%' }} title="Obese" />
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground px-1">
              <span>Under (&lt;18.5)</span>
              <span>Healthy (18.5-24.9)</span>
              <span>Over (25-29.9)</span>
              <span>Obese (&gt;30)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
