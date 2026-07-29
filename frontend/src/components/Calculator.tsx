'use client';

import React, { useState, useEffect } from 'react';
import { Copy, Check, RotateCcw, HelpCircle, History } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../app/providers';

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isRad, setIsRad] = useState(true);
  const [memory, setMemory] = useState<number | null>(null);
  const [history, setHistory] = useState<{ expression: string; result: string }[]>([]);
  const { showToast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(display);
    setIsCopied(true);
    showToast('Result copied to clipboard!', 'success');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleKeyPress = (val: string) => {
    setDisplay((prev) => {
      if (prev === '0' || prev === 'Error') return val;
      return prev + val;
    });
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
  };

  const handleBackspace = () => {
    setDisplay((prev) => {
      if (prev.length <= 1 || prev === 'Error') return '0';
      return prev.slice(0, -1);
    });
  };

  const handleFunction = (func: string) => {
    setDisplay((prev) => {
      if (prev === 'Error') return func + '(';
      if (prev === '0') return func + '(';
      return prev + func + '(';
    });
  };

  const handleMemory = (action: string) => {
    const currentValue = parseFloat(display);
    if (isNaN(currentValue) && ['M+', 'M-', 'MS'].includes(action)) {
      showToast('Invalid number for memory operation', 'error');
      return;
    }

    switch (action) {
      case 'MC':
        setMemory(null);
        showToast('Memory Cleared', 'info');
        break;
      case 'MR':
        if (memory !== null) {
          setDisplay(memory.toString());
          showToast('Memory Recalled', 'info');
        } else {
          showToast('Memory is empty', 'info');
        }
        break;
      case 'M+':
        setMemory((prev) => (prev || 0) + currentValue);
        showToast('Added to Memory', 'success');
        break;
      case 'M-':
        setMemory((prev) => (prev || 0) - currentValue);
        showToast('Subtracted from Memory', 'success');
        break;
      default:
        break;
    }
  };

  const handleEvaluate = async () => {
    if (display === 'Error') return;
    
    // Prep expression for safe Javascript evaluation
    let rawExpr = display;
    
    // Replace visual tokens with Math library methods
    let formattedExpr = rawExpr
      .replace(/π/g, 'Math.PI')
      .replace(/e/g, 'Math.E')
      .replace(/sin\(/g, isRad ? 'Math.sin(' : 'Math.sin((Math.PI/180)*')
      .replace(/cos\(/g, isRad ? 'Math.cos(' : 'Math.cos((Math.PI/180)*')
      .replace(/tan\(/g, isRad ? 'Math.tan(' : 'Math.tan((Math.PI/180)*')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/ln\(/g, 'Math.log(')
      .replace(/√\(/g, 'Math.sqrt(')
      .replace(/\^/g, '**')
      .replace(/×/g, '*')
      .replace(/÷/g, '/');

    try {
      // Evaluate equation safely
      const evalResult = Function(`"use strict"; return (${formattedExpr})`)();
      
      if (evalResult === null || evalResult === undefined || isNaN(evalResult)) {
        throw new Error('Invalid expression');
      }

      const formattedResult = Number(evalResult.toFixed(8)).toString();
      
      setEquation(display + ' =');
      setDisplay(formattedResult);

      // Save to History (local representation)
      setHistory((prev) => [{ expression: display, result: formattedResult }, ...prev.slice(0, 4)]);

      // Save to Database via API client
      try {
        await api.saveCalculation(display, formattedResult);
      } catch (err) {
        console.error('Failed to save calculation to server');
      }
    } catch (error) {
      setDisplay('Error');
      setEquation(display);
      showToast('Calculation syntax error', 'error');
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 flex flex-col gap-4 w-full h-full max-w-lg mx-auto">
      {/* Top Banner for angle unit & memory status */}
      <div className="flex justify-between items-center text-xs text-muted-foreground">
        <div className="flex gap-2">
          <button 
            onClick={() => setIsRad(true)} 
            className={`px-2 py-0.5 rounded transition ${isRad ? 'bg-primary text-primary-foreground font-semibold' : 'hover:bg-secondary'}`}
          >
            RAD
          </button>
          <button 
            onClick={() => setIsRad(false)} 
            className={`px-2 py-0.5 rounded transition ${!isRad ? 'bg-primary text-primary-foreground font-semibold' : 'hover:bg-secondary'}`}
          >
            DEG
          </button>
        </div>
        <div className="flex items-center gap-2">
          {memory !== null && (
            <span className="bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded font-mono text-[10px] uppercase font-semibold">
              Memory: {memory.toFixed(2)}
            </span>
          )}
          <span className="cursor-help text-muted-foreground hover:text-foreground transition" title="Scientific Calculator Guide">
            <HelpCircle className="h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Screen Display */}
      <div className="flex flex-col items-end justify-center bg-black/5 dark:bg-black/20 p-4 rounded-xl border border-border/40 min-h-[90px] gap-1 select-all font-mono">
        <span className="text-xs text-muted-foreground text-right w-full truncate h-4">
          {equation}
        </span>
        <span className="text-2xl md:text-3xl font-semibold tracking-tight text-right w-full truncate">
          {display}
        </span>
      </div>

      {/* Calculator Buttons Grid */}
      <div className="grid grid-cols-5 gap-2 text-sm font-medium">
        {/* Row 1 */}
        <button onClick={() => handleMemory('MC')} className="p-3 rounded-lg bg-secondary/80 hover:bg-secondary text-foreground text-xs transition duration-150">MC</button>
        <button onClick={() => handleMemory('MR')} className="p-3 rounded-lg bg-secondary/80 hover:bg-secondary text-foreground text-xs transition duration-150">MR</button>
        <button onClick={() => handleMemory('M+')} className="p-3 rounded-lg bg-secondary/80 hover:bg-secondary text-foreground text-xs transition duration-150">M+</button>
        <button onClick={() => handleMemory('M-')} className="p-3 rounded-lg bg-secondary/80 hover:bg-secondary text-foreground text-xs transition duration-150">M-</button>
        <button onClick={handleCopy} className="p-3 rounded-lg bg-secondary/80 hover:bg-secondary text-primary transition duration-150 flex items-center justify-center">
          {isCopied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
        </button>

        {/* Row 2 */}
        <button onClick={() => handleFunction('sin')} className="p-3 rounded-lg bg-blue-500/5 hover:bg-blue-500/10 text-primary dark:text-blue-400 font-semibold transition duration-150">sin</button>
        <button onClick={() => handleFunction('cos')} className="p-3 rounded-lg bg-blue-500/5 hover:bg-blue-500/10 text-primary dark:text-blue-400 font-semibold transition duration-150">cos</button>
        <button onClick={() => handleFunction('tan')} className="p-3 rounded-lg bg-blue-500/5 hover:bg-blue-500/10 text-primary dark:text-blue-400 font-semibold transition duration-150">tan</button>
        <button onClick={() => handleKeyPress('(')} className="p-3 rounded-lg bg-secondary/60 hover:bg-secondary text-foreground transition duration-150 font-semibold">(</button>
        <button onClick={() => handleKeyPress(')')} className="p-3 rounded-lg bg-secondary/60 hover:bg-secondary text-foreground transition duration-150 font-semibold">)</button>

        {/* Row 3 */}
        <button onClick={() => handleFunction('log')} className="p-3 rounded-lg bg-blue-500/5 hover:bg-blue-500/10 text-primary dark:text-blue-400 font-semibold transition duration-150">log</button>
        <button onClick={() => handleFunction('ln')} className="p-3 rounded-lg bg-blue-500/5 hover:bg-blue-500/10 text-primary dark:text-blue-400 font-semibold transition duration-150">ln</button>
        <button onClick={() => handleFunction('√')} className="p-3 rounded-lg bg-blue-500/5 hover:bg-blue-500/10 text-primary dark:text-blue-400 font-semibold transition duration-150">√</button>
        <button onClick={() => handleKeyPress('^')} className="p-3 rounded-lg bg-blue-500/5 hover:bg-blue-500/10 text-primary dark:text-blue-400 font-semibold transition duration-150">^</button>
        <button onClick={handleBackspace} className="p-3 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 transition duration-150 font-bold">C</button>

        {/* Row 4 */}
        <button onClick={() => handleKeyPress('π')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 text-muted-foreground transition duration-150 font-mono">π</button>
        <button onClick={() => handleKeyPress('7')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">7</button>
        <button onClick={() => handleKeyPress('8')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">8</button>
        <button onClick={() => handleKeyPress('9')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">9</button>
        <button onClick={() => handleKeyPress('÷')} className="p-3 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-primary dark:text-blue-400 font-bold transition duration-150">÷</button>

        {/* Row 5 */}
        <button onClick={() => handleKeyPress('e')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 text-muted-foreground transition duration-150 font-mono">e</button>
        <button onClick={() => handleKeyPress('4')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">4</button>
        <button onClick={() => handleKeyPress('5')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">5</button>
        <button onClick={() => handleKeyPress('6')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">6</button>
        <button onClick={() => handleKeyPress('×')} className="p-3 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-primary dark:text-blue-400 font-bold transition duration-150">×</button>

        {/* Row 6 */}
        <button onClick={() => handleKeyPress('%')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 text-muted-foreground transition duration-150 font-semibold">%</button>
        <button onClick={() => handleKeyPress('1')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">1</button>
        <button onClick={() => handleKeyPress('2')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">2</button>
        <button onClick={() => handleKeyPress('3')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">3</button>
        <button onClick={() => handleKeyPress('-')} className="p-3 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-primary dark:text-blue-400 font-bold transition duration-150">-</button>

        {/* Row 7 */}
        <button onClick={handleClear} className="p-3 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold transition duration-150">AC</button>
        <button onClick={() => handleKeyPress('0')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">0</button>
        <button onClick={() => handleKeyPress('.')} className="p-3 rounded-lg bg-secondary/40 hover:bg-secondary/60 font-semibold transition duration-150">.</button>
        <button onClick={handleEvaluate} className="col-span-2 p-3 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground font-bold shadow-md shadow-primary/20 transition duration-150 text-center">=</button>
      </div>

      {/* Session Quick History */}
      {history.length > 0 && (
        <div className="mt-2 border-t border-border/40 pt-4 flex flex-col gap-2">
          <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <History className="h-3.5 w-3.5" /> Recent Actions
          </span>
          <div className="flex flex-col gap-1.5 max-h-[100px] overflow-y-auto">
            {history.map((h, i) => (
              <div 
                key={i} 
                className="flex justify-between items-center text-xs font-mono py-1 px-2.5 rounded hover:bg-secondary/35 cursor-pointer border border-transparent hover:border-border/30"
                onClick={() => {
                  setDisplay(h.result);
                  setEquation(h.expression + ' =');
                }}
              >
                <span className="text-muted-foreground truncate max-w-[70%]">{h.expression}</span>
                <span className="font-bold text-foreground truncate">{h.result}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
