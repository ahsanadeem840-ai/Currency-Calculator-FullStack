'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Award, Hourglass, Cake } from 'lucide-react';
import { useToast } from '../app/providers';

export default function AgeCalculator() {
  const [birthdate, setBirthdate] = useState('2000-01-01');
  const [age, setAge] = useState<{ years: number; months: number; days: number } | null>(null);
  const [nextBirthday, setNextBirthday] = useState<{ months: number; days: number; daysLeft: number } | null>(null);
  const [stats, setStats] = useState<{ days: number; hours: number; minutes: number } | null>(null);
  const { showToast } = useToast();

  const calculateAge = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!birthdate) {
      showToast('Please select a valid birth date', 'error');
      return;
    }

    const birth = new Date(birthdate);
    const today = new Date();

    if (birth > today) {
      showToast('Birth date cannot be in the future', 'error');
      return;
    }

    // 1. Calculate Exact Age (Years, Months, Days)
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      // Get total days in previous month
      const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += prevMonth.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    setAge({ years, months, days });

    // 2. Next Birthday Countdown
    const nextBday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBday < today) {
      nextBday.setFullYear(today.getFullYear() + 1);
    }
    const diffTime = nextBday.getTime() - today.getTime();
    const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Convert days left to months & days
    const bdayMonths = Math.floor(daysLeft / 30);
    const bdayDays = daysLeft % 30;
    setNextBirthday({ months: bdayMonths, days: bdayDays, daysLeft });

    // 3. Fun Stats
    const totalDiff = today.getTime() - birth.getTime();
    const totalDays = Math.floor(totalDiff / (1000 * 60 * 60 * 24));
    const totalHours = totalDays * 24;
    const totalMinutes = totalHours * 60;
    
    setStats({
      days: totalDays,
      hours: totalHours,
      minutes: totalMinutes
    });

    showToast('Age details calculated!', 'success');
  };

  // Run calculation on initial load
  useEffect(() => {
    calculateAge();
  }, []);

  return (
    <div className="glass-card rounded-2xl p-6 w-full max-w-lg mx-auto flex flex-col gap-6">
      <div className="flex items-center gap-2 mb-2 border-b border-border/40 pb-3">
        <Calendar className="h-5 w-5 text-indigo-500" />
        <h2 className="font-semibold text-base text-foreground">Exact Age Calculator & Birthday Countdown</h2>
      </div>

      <form onSubmit={calculateAge} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-muted-foreground uppercase">Date of Birth</label>
          <input
            type="date"
            value={birthdate}
            onChange={(e) => { setBirthdate(e.target.value); setAge(null); }}
            className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition"
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow-md shadow-primary/20 rounded-lg transition cursor-pointer text-sm"
        >
          Calculate Age
        </button>
      </form>

      {age !== null && nextBirthday !== null && stats !== null && (
        <div className="flex flex-col gap-4 animate-fade-in-up">
          {/* Main Age Card */}
          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 flex flex-col items-center justify-center text-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Your Exact Age</span>
            <div className="flex gap-4">
              <div className="flex flex-col">
                <span className="text-2xl md:text-3xl font-extrabold text-primary">{age.years}</span>
                <span className="text-[10px] uppercase font-bold text-muted-foreground">Years</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl md:text-3xl font-extrabold text-primary">{age.months}</span>
                <span className="text-[10px] uppercase font-bold text-muted-foreground">Months</span>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl md:text-3xl font-extrabold text-primary">{age.days}</span>
                <span className="text-[10px] uppercase font-bold text-muted-foreground">Days</span>
              </div>
            </div>
          </div>

          {/* Birthday Countdown */}
          <div className="p-3.5 rounded-xl border border-border/40 bg-card/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Cake className="h-5 w-5 text-rose-500 animate-bounce" />
              <div className="flex flex-col">
                <span className="font-bold text-xs">Next Birthday Countdown</span>
                <span className="text-[10px] text-muted-foreground">
                  {nextBirthday.months > 0 ? `${nextBirthday.months} months, ` : ''}{nextBirthday.days} days remaining
                </span>
              </div>
            </div>
            <div className="bg-rose-500/10 text-rose-500 px-3 py-1 rounded-lg text-xs font-mono font-bold">
              {nextBirthday.daysLeft} Days Left
            </div>
          </div>

          {/* Fun Statistics List */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
              <Hourglass className="h-3.5 w-3.5" /> Total Lived Time Metrics
            </span>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2.5 rounded-lg border border-border/40 bg-card">
                <span className="block text-sm font-bold font-mono text-foreground">
                  {stats.days.toLocaleString()}
                </span>
                <span className="text-[9px] uppercase text-muted-foreground font-semibold">Days</span>
              </div>
              <div className="p-2.5 rounded-lg border border-border/40 bg-card">
                <span className="block text-sm font-bold font-mono text-foreground">
                  {stats.hours.toLocaleString()}
                </span>
                <span className="text-[9px] uppercase text-muted-foreground font-semibold">Hours</span>
              </div>
              <div className="p-2.5 rounded-lg border border-border/40 bg-card">
                <span className="block text-sm font-bold font-mono text-foreground">
                  {stats.minutes.toLocaleString()}
                </span>
                <span className="text-[9px] uppercase text-muted-foreground font-semibold">Minutes</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
