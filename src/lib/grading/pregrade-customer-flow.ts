import { customerBand, type CustomerBand } from '@/lib/grading/pregrade-customer-bands';
import type { CustomerDecision } from '@/lib/grading/pregrade-customer-copy';
import type { PublicPregradeCard } from '@/lib/grading/pregrade-customer-payload';

export const LIST_PAGE = 40;
export const RECEIPT_PAGE = 30;
export const SHEET_DOT_LIMIT = 40;
export const BULK_ARM_MS = 3500;
export const STAMP_ADVANCE_MS = 520;
export const STAMP_HIDE_MS = 1100;
export const CARD_EXIT_MS = 150;
export const FACE_FLIP_MS = 175;

export type ListFilter = 'all' | 'pend' | 'go' | 'not';
export type CustomerStep = 1 | 2 | 3 | 4 | 5;

export type DecisionMap = Record<string, CustomerDecision>;

export const BAND_ORDER: CustomerBand[] = ['high', 'upper', 'mid', 'lower'];

export const BAND_STYLE: Record<CustomerBand, { color: string; text: string; chip: string }> = {
  high: { color: '#D9B25F', text: '#6B4E14', chip: 'rar0' },
  upper: { color: '#E6CC8F', text: '#7A5E24', chip: 'rar1' },
  mid: { color: '#8AA0B4', text: '#3F4E5C', chip: 'rar2' },
  lower: { color: '#9AA08F', text: '#555E4E', chip: 'rar3' },
};

export function padId(index: number, total: number): string {
  const width = String(Math.max(1, total)).length;
  return String(index).padStart(width, '0');
}

export function sortedCards(cards: PublicPregradeCard[]): PublicPregradeCard[] {
  return cards.slice().sort((a, b) => a.index - b.index);
}

export function decisionOf(
  card: PublicPregradeCard,
  decisions: DecisionMap,
): CustomerDecision | undefined {
  return decisions[card.id] || card.decision || undefined;
}

export function decisionCounts(cards: PublicPregradeCard[], decisions: DecisionMap) {
  let go = 0;
  let not = 0;
  for (const card of cards) {
    const decision = decisionOf(card, decisions);
    if (decision === 'GO') go += 1;
    else if (decision === 'NO-GO') not += 1;
  }
  return { go, not, pend: cards.length - go - not, decided: go + not };
}

export function filteredCards(
  cards: PublicPregradeCard[],
  decisions: DecisionMap,
  bandFilter: CustomerBand | null,
  listFilter: ListFilter,
): PublicPregradeCard[] {
  return sortedCards(cards).filter((card) => {
    if (bandFilter && customerBand(card) !== bandFilter) return false;
    const decision = decisionOf(card, decisions);
    switch (listFilter) {
      case 'all':
        return true;
      case 'pend':
        return !decision;
      case 'go':
        return decision === 'GO';
      case 'not':
        return decision === 'NO-GO';
      default: {
        const _exhaustive: never = listFilter;
        return _exhaustive;
      }
    }
  });
}

export function nextPendingCard(
  cards: PublicPregradeCard[],
  decisions: DecisionMap,
  afterIndex = 0,
): PublicPregradeCard | null {
  const ordered = sortedCards(cards);
  const later = ordered.find((card) => card.index > afterIndex && !decisionOf(card, decisions));
  if (later) return later;
  return ordered.find((card) => !decisionOf(card, decisions)) || null;
}

export function applyBulkGo(
  cards: PublicPregradeCard[],
  decisions: DecisionMap,
): DecisionMap {
  const next: DecisionMap = { ...decisions };
  for (const card of cards) {
    const band = customerBand(card);
    if (band === 'high' || band === 'upper') next[card.id] = 'GO';
    else delete next[card.id];
  }
  return next;
}

export function hairlinePercent(step: CustomerStep, decided: number, total: number): number {
  const steps = 5;
  const frac = step === 2 ? (1 + (total ? decided / total : 0)) / (steps - 1) : (step - 1) / (steps - 1);
  return Math.min(100, Math.max(0, frac * 100));
}

export function viewStep(view: 'briefing' | 'list' | 'confirm' | 'sign' | 'complete' | 'pay'): CustomerStep {
  switch (view) {
    case 'briefing':
      return 1;
    case 'list':
      return 2;
    case 'confirm':
      return 3;
    case 'sign':
      return 4;
    case 'complete':
    case 'pay':
      return 5;
    default: {
      const _exhaustive: never = view;
      return _exhaustive;
    }
  }
}

export function countByBand(
  cards: PublicPregradeCard[],
  decisions: DecisionMap,
  band: CustomerBand,
): { go: number; not: number } {
  let go = 0;
  let not = 0;
  for (const card of cards) {
    if (customerBand(card) !== band) continue;
    const decision = decisionOf(card, decisions);
    if (decision === 'GO') go += 1;
    else if (decision === 'NO-GO') not += 1;
  }
  return { go, not };
}
