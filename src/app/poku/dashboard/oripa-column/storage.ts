import { FACTORY_DATA } from './factory-data';
import { STORAGE_KEY } from './constants';
import type { ColsData } from './types';

export function cloneCols(o: ColsData): ColsData {
  return JSON.parse(JSON.stringify(o)) as ColsData;
}

export function loadSavedCols(): ColsData {
  if (typeof window === 'undefined') return cloneCols(FACTORY_DATA);
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as ColsData;
      if (p && Array.isArray(p.A) && Array.isArray(p.B)) return p;
    }
  } catch {
    /* ignore */
  }
  return cloneCols(FACTORY_DATA);
}

export function persistCols(cols: ColsData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cols));
  } catch {
    /* quota */
  }
}