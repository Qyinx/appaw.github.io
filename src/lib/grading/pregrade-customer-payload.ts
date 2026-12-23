import { recommendedDecisionForCard, type CustomerDecision } from '@/lib/grading/pregrade-customer-copy';
import {
  pinSeverity,
  type PregradeLevel,
  type PregradePinSeverity,
} from '@/lib/grading/pregrade-types';

export type PublicPregradePin = {
  id: string;
  side: 'front' | 'back';
  x: number;
  y: number;
  label: string;
  severity: PregradePinSeverity;
};

export type PublicPregradeCard = {
  id: string;
  index: number;
  frontUrl: string | null;
  backUrl: string | null;
  pregradeLevel: PregradeLevel | null;
  overallIssues: string[];
  optionalNote: string;
  decision: CustomerDecision | null;
  pickedUp: boolean;
  pins: PublicPregradePin[];
};

const LEVELS: PregradeLevel[] = ['high_potential', 'good_condition', 'noticeable_flaw', 'not_recommended'];

function asLevel(value: unknown): PregradeLevel | null {
  return LEVELS.includes(value as PregradeLevel) ? (value as PregradeLevel) : null;
}

function asDecision(value: unknown): CustomerDecision | null {
  return value === 'GO' || value === 'NO-GO' ? value : null;
}

function asSide(pin: { side?: unknown; face?: unknown }): 'front' | 'back' {
  const raw = pin.side ?? pin.face;
  return raw === 'back' ? 'back' : 'front';
}

function asPercent(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function normalizePublicPin(raw: unknown, index: number): PublicPregradePin | null {
  if (!raw || typeof raw !== 'object') return null;
  const pin = raw as Record<string, unknown>;
  return {
    id: typeof pin.id === 'string' && pin.id ? pin.id : `pin-${index}`,
    side: asSide(pin),
    x: asPercent(pin.x),
    y: asPercent(pin.y),
    label: typeof pin.label === 'string' ? pin.label : '',
    severity: pinSeverity({ severity: pin.severity as PregradePinSeverity | undefined }),
  };
}

export function normalizePublicCard(raw: unknown): PublicPregradeCard | null {
  if (!raw || typeof raw !== 'object') return null;
  const card = raw as Record<string, unknown>;
  if (typeof card.id !== 'string' || !card.id) return null;
  const pins = Array.isArray(card.pins)
    ? card.pins.map((pin, index) => normalizePublicPin(pin, index)).filter((pin): pin is PublicPregradePin => Boolean(pin))
    : [];
  return {
    id: card.id,
    index: Number.isFinite(Number(card.index)) ? Number(card.index) : 0,
    frontUrl: typeof card.frontUrl === 'string' ? card.frontUrl : null,
    backUrl: typeof card.backUrl === 'string' ? card.backUrl : null,
    pregradeLevel: asLevel(card.pregradeLevel),
    overallIssues: Array.isArray(card.overallIssues) ? card.overallIssues.map(String) : [],
    optionalNote: typeof card.optionalNote === 'string' ? card.optionalNote : '',
    decision: asDecision(card.decision),
    pickedUp: card.pickedUp === true,
    pins,
  };
}

export function initialDecision(card: PublicPregradeCard): CustomerDecision {
  return card.decision || recommendedDecisionForCard(card);
}
