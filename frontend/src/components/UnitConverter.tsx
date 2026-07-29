'use client';

import React, { useState, useEffect } from 'react';
import { Ruler, Scale, Thermometer, RefreshCw } from 'lucide-react';
import { useToast } from '../app/providers';

type UnitCategory = 'length' | 'weight' | 'temperature';

const LENGTH_UNITS = [
  { value: 'm', label: 'Meters (m)', factor: 1 },
  { value: 'km', label: 'Kilometers (km)', factor: 1000 },
  { value: 'cm', label: 'Centimeters (cm)', factor: 0.01 },
  { value: 'mm', label: 'Millimeters (mm)', factor: 0.001 },
  { value: 'mi', label: 'Miles (mi)', factor: 1609.34 },
  { value: 'yd', label: 'Yards (yd)', factor: 0.9144 },
  { value: 'ft', label: 'Feet (ft)', factor: 0.3048 },
  { value: 'in', label: 'Inches (in)', factor: 0.0254 }
];

const WEIGHT_UNITS = [
  { value: 'kg', label: 'Kilograms (kg)', factor: 1 },
  { value: 'g', label: 'Grams (g)', factor: 0.001 },
  { value: 'mg', label: 'Milligrams (mg)', factor: 0.000001 },
  { value: 'lb', label: 'Pounds (lb)', factor: 0.453592 },
  { value: 'oz', label: 'Ounces (oz)', factor: 0.0283495 }
];

const TEMP_UNITS = [
  { value: 'C', label: 'Celsius (°C)' },
  { value: 'F', label: 'Fahrenheit (°F)' },
  { value: 'K', label: 'Kelvin (K)' }
];

export default function UnitConverter() {
  const [category, setCategory] = useState<UnitCategory>('length');
  const [value, setValue] = useState('1');
  const [fromUnit, setFromUnit] = useState('m');
  const [toUnit, setToUnit] = useState('cm');
  const [result, setResult] = useState<number | null>(null);
  const { showToast } = useToast();

  // Reset units when category changes
  useEffect(() => {
    if (category === 'length') {
      setFromUnit('m');
      setToUnit('cm');
    } else if (category === 'weight') {
      setFromUnit('kg');
      setToUnit('g');
    } else {
      setFromUnit('C');
      setToUnit('F');
    }
    setResult(null);
  }, [category]);

  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault();
    const numVal = parseFloat(value);
    if (isNaN(numVal)) {
      showToast('Please enter a valid numeric value', 'error');
      return;
    }

    if (category === 'length') {
      const fromObj = LENGTH_UNITS.find(u => u.value === fromUnit);
      const toObj = LENGTH_UNITS.find(u => u.value === toUnit);
      if (fromObj && toObj) {
        // Convert to base unit (meter) then to target unit
        const valueInMeters = numVal * fromObj.factor;
        const finalValue = valueInMeters / toObj.factor;
        setResult(finalValue);
      }
    } else if (category === 'weight') {
      const fromObj = WEIGHT_UNITS.find(u => u.value === fromUnit);
      const toObj = WEIGHT_UNITS.find(u => u.value === toUnit);
      if (fromObj && toObj) {
        // Convert to base unit (kg) then to target unit
        const valueInKg = numVal * fromObj.factor;
        const finalValue = valueInKg / toObj.factor;
        setResult(finalValue);
      }
    } else if (category === 'temperature') {
      let finalValue = numVal;
      if (fromUnit === toUnit) {
        finalValue = numVal;
      } else {
        // Convert to Celsius first
        let celsius = numVal;
        if (fromUnit === 'F') {
          celsius = ((numVal - 32) * 5) / 9;
        } else if (fromUnit === 'K') {
          celsius = numVal - 273.15;
        }

        // Convert from Celsius to Target
        if (toUnit === 'C') {
          finalValue = celsius;
        } else if (toUnit === 'F') {
          finalValue = (celsius * 9) / 5 + 32;
        } else if (toUnit === 'K') {
          finalValue = celsius + 273.15;
        }
      }
      setResult(finalValue);
    }
  };

  const handleSwap = () => {
    const temp = fromUnit;
    setFromUnit(toUnit);
    setToUnit(temp);
    setResult(null);
  };

  const getUnitsList = () => {
    if (category === 'length') return LENGTH_UNITS;
    if (category === 'weight') return WEIGHT_UNITS;
    return TEMP_UNITS;
  };

  return (
    <div className="glass-card rounded-2xl p-6 w-full max-w-lg mx-auto flex flex-col gap-6">
      {/* Selector Headers */}
      <div className="grid grid-cols-3 gap-2 p-1 bg-secondary/40 rounded-xl border border-border/40">
        <button
          onClick={() => setCategory('length')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            category === 'length' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Ruler className="h-4 w-4" />
          Length
        </button>
        <button
          onClick={() => setCategory('weight')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            category === 'weight' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Scale className="h-4 w-4" />
          Weight
        </button>
        <button
          onClick={() => setCategory('temperature')}
          className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
            category === 'temperature' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Thermometer className="h-4 w-4" />
          Temp
        </button>
      </div>

      <form onSubmit={handleConvert} className="flex flex-col gap-4">
        {/* Input Value */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase">Value to Convert</label>
          <input
            type="number"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setResult(null);
            }}
            className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition"
          />
        </div>

        {/* Source Dropdown */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase">From</label>
          <select
            value={fromUnit}
            onChange={(e) => {
              setFromUnit(e.target.value);
              setResult(null);
            }}
            className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition cursor-pointer"
          >
            {getUnitsList().map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        {/* Swap Trigger */}
        <div className="flex justify-center -my-1">
          <button
            type="button"
            onClick={handleSwap}
            className="p-2.5 rounded-full border border-border/40 bg-secondary/80 hover:bg-secondary text-primary transition active:scale-95 cursor-pointer shadow-sm"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {/* Destination Dropdown */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase">To</label>
          <select
            value={toUnit}
            onChange={(e) => {
              setToUnit(e.target.value);
              setResult(null);
            }}
            className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition cursor-pointer"
          >
            {getUnitsList().map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow-md shadow-primary/20 transition cursor-pointer text-sm"
        >
          Compute Conversion
        </button>
      </form>

      {/* Result Display */}
      {result !== null && (
        <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 flex flex-col items-center justify-center text-center gap-1 animate-fade-in-up">
          <span className="text-xs font-medium text-muted-foreground">
            Resulting value is:
          </span>
          <span className="text-2xl font-bold text-primary tracking-tight">
            {result.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 6 })} {toUnit}
          </span>
          <span className="text-[10px] text-muted-foreground mt-1">
            {value} {fromUnit} = {result.toFixed(6)} {toUnit}
          </span>
        </div>
      )}
    </div>
  );
}
