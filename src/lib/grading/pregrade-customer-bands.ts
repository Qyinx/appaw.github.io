import { pinSeverity, type PregradeLevel, type PregradePin } from '@/lib/grading/pregrade-types';

type CustomerDecision = 'GO' | 'NO-GO';

export type CustomerBand = 'high' | 'upper' | 'mid' | 'lower';

export type BandCard = {
  pregradeLevel: PregradeLevel | null;
  pins: Array<Pick<PregradePin, 'severity' | 'label'> & Partial<Pick<PregradePin, 'id' | 'side' | 'x' | 'y'>>>;
  overallIssues: string[];
  optionalNote?: string;
};

const BAND_RANK: Record<CustomerBand, number> = {
  high: 3,
  upper: 2,
  mid: 1,
  lower: 0,
};

export const CUSTOMER_BANDS: CustomerBand[] = ['high', 'upper', 'mid', 'lower'];

export function staffBand(level: PregradeLevel | null): CustomerBand | null {
  switch (level) {
    case 'high_potential':
      return 'high';
    case 'good_condition':
      return 'upper';
    case 'noticeable_flaw':
      return 'mid';
    case 'not_recommended':
      return 'lower';
    case null:
      return null;
    default: {
      const _exhaustive: never = level;
      return _exhaustive;
    }
  }
}

function capBand(current: CustomerBand, cap: CustomerBand): CustomerBand {
  return BAND_RANK[current] <= BAND_RANK[cap] ? current : cap;
}

function pinEvidence(pins: BandCard['pins']) {
  let minor = 0;
  let noticeable = 0;
  let major = 0;
  let crease = 0;
  for (const pin of pins) {
    const severity = pinSeverity(pin);
    if (severity === 'major') major += 1;
    else if (severity === 'noticeable') noticeable += 1;
    else minor += 1;
    if (pin.label === 'Crease') crease += 1;
  }
  return { minor, noticeable, major, crease, total: pins.length };
}

export function customerBand(card: BandCard): CustomerBand | null {
  const start = staffBand(card.pregradeLevel);
  if (!start) return null;
  const counts = pinEvidence(card.pins);
  let band = start;
  if (counts.major > 0) band = capBand(band, 'lower');
  if (counts.noticeable > 0 || counts.crease > 0) band = capBand(band, 'mid');
  if ((counts.minor > 0 && counts.noticeable === 0 && counts.major === 0 && counts.crease === 0) || card.overallIssues.length > 0) {
    if (counts.noticeable === 0 && counts.major === 0 && counts.crease === 0) {
      band = capBand(band, 'upper');
    }
  }
  return band;
}

export function bandWasDowngraded(card: BandCard): boolean {
  const start = staffBand(card.pregradeLevel);
  const band = customerBand(card);
  if (!start || !band) return false;
  return BAND_RANK[band] < BAND_RANK[start];
}

export function decisionForBand(band: CustomerBand | null): CustomerDecision {
  return band === 'high' || band === 'upper' ? 'GO' : 'NO-GO';
}

export function bandNeedsAttention(card: BandCard): boolean {
  const band = customerBand(card);
  return band === 'mid' || band === 'lower';
}

export function countBands(cards: BandCard[]): Record<CustomerBand, number> {
  const counts: Record<CustomerBand, number> = { high: 0, upper: 0, mid: 0, lower: 0 };
  for (const card of cards) {
    const band = customerBand(card);
    if (band) counts[band] += 1;
  }
  return counts;
}

export function bandLabel(band: CustomerBand, zh: boolean): string {
  if (zh) {
    switch (band) {
      case 'high':
        return '預計高分';
      case 'upper':
        return '預計偏高';
      case 'mid':
        return '預計中等';
      case 'lower':
        return '預計偏低';
      default: {
        const _exhaustive: never = band;
        return _exhaustive;
      }
    }
  }
  switch (band) {
    case 'high':
      return 'Expected high';
    case 'upper':
      return 'Expected upper';
    case 'mid':
      return 'Expected mid';
    case 'lower':
      return 'Expected lower';
    default: {
      const _exhaustive: never = band;
      return _exhaustive;
    }
  }
}

export { pinEvidence };
