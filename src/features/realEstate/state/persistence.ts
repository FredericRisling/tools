import type { Calculation } from '../domain/types';
import { calculationSchema } from '../domain/schema';

const STORAGE_KEY = 'finance-toolbox:realEstate:current';

export function saveCalculation(calculation: Calculation): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(calculation));
  } catch (e) {
    console.warn('Speichern fehlgeschlagen:', e);
  }
}

export function loadCalculation(): Calculation | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const result = calculationSchema.safeParse(parsed);
    if (result.success) return result.data;
    console.warn('Gespeicherte Berechnung ungültig:', result.error);
    return null;
  } catch {
    return null;
  }
}

export function clearCalculation(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
