import { bandNeedsAttention, customerBand } from '@/lib/grading/pregrade-customer-bands';
import type { PublicPregradeCard } from '@/lib/grading/pregrade-customer-payload';

/** Shared customer meaning of "needs attention": Mid or Lower after evidence. */
export function cardNeedsAttention(card: Pick<PublicPregradeCard, 'pregradeLevel' | 'pins' | 'overallIssues'>): boolean {
  return bandNeedsAttention(card);
}

export function cardCanCollapse(
  card: Pick<PublicPregradeCard, 'pregradeLevel' | 'pins' | 'overallIssues'>,
): boolean {
  const band = customerBand(card);
  return band === 'high' || band === 'upper';
}

export function nextAttentionIndex(
  cards: Array<Pick<PublicPregradeCard, 'id' | 'index' | 'pregradeLevel' | 'pins' | 'overallIssues'>>,
  currentIndex: number,
): number | null {
  const ordered = [...cards].sort((a, b) => a.index - b.index);
  const after = ordered.find((card) => card.index > currentIndex && cardNeedsAttention(card));
  if (after) return after.index;
  const first = ordered.find((card) => cardNeedsAttention(card));
  return first ? first.index : null;
}
