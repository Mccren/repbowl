import React, { createContext, useContext, useMemo } from 'react';
import { resolveHoliday, type HolidayDef, type ThemeAccents } from './holidays';
import { useStore } from './store';

export type Colors = {
  bg: string;
  card: string;
  ink: string;
  muted: string;
  line: string;
  brand: string;
  brand2: string;
  brandSoft: string;
  warn: string;
  red: string;
  water: string;
  chip: string;
  gold: string;
};

export const BASE: Colors = {
  bg: '#f4f6f5',
  card: '#ffffff',
  ink: '#14201d',
  muted: '#6b7a76',
  line: '#e4e9e7',
  brand: '#0f766e',
  brand2: '#14b8a6',
  brandSoft: '#e6f4f1',
  warn: '#b45309',
  red: '#dc2626',
  water: '#38bdf8',
  chip: '#f1f4f3',
  gold: '#14b8a6',
};

/** Mutable palette. ThemeGate assigns the active colours before children render, so existing `C.brand` reads update. */
export const C: Colors = { ...BASE };

export const R = 18;
export const shadow = {
  shadowColor: '#101828',
  shadowOpacity: 0.07,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

export function mergeAccents(accents?: ThemeAccents | null): Colors {
  return { ...BASE, ...(accents ?? {}) };
}

interface ThemeValue {
  colors: Colors;
  holiday: HolidayDef | null;
}

const ThemeCtx = createContext<ThemeValue>({ colors: BASE, holiday: null });
export const useTheme = () => useContext(ThemeCtx);
export const useColors = () => useTheme().colors;

export function ThemeGate({ children }: { children: React.ReactNode }) {
  const { settings } = useStore();
  const value = useMemo<ThemeValue>(() => {
    const holiday = resolveHoliday(new Date(), settings.holidayTheme !== false, settings.holidayPreview ?? 'auto');
    const colors = mergeAccents(holiday?.accents);
    Object.assign(C, colors);
    return { colors, holiday };
  }, [settings.holidayTheme, settings.holidayPreview]);
  return React.createElement(ThemeCtx.Provider, { value }, children);
}
