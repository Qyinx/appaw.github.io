export type PregradeStatus =
  | 'received'
  | 'in_grading'
  | 'awaiting_customer'
  | 'confirmed'
  | 'converted'
  | 'cancelled';

export type PregradeLevel =
  | 'high_potential'
  | 'good_condition'
  | 'noticeable_flaw'
  | 'not_recommended';

export type PregradePin = {
  id: string;
  side: 'front' | 'back';
  x: number;
  y: number;
  label: string;
};

export type PregradeCard = {
  id: string;
  index: number;
  frontFile: string | null;
  backFile: string | null;
  frontUrl: string | null;
  backUrl: string | null;
  pregradeLevel: PregradeLevel | null;
  overallIssues: string[];
  optionalNote: string;
  decision: 'GO' | 'NO-GO' | null;
  submissionItemId: string | null;
  customerOrderId: number | null;
  pickedUp: boolean;
  pickedUpAt: string | null;
  pins: PregradePin[];
};

export type PregradeRecord = {
  id: string;
  publicCode: string;
  partnerId: string;
  customerId: string | null;
  phoneNumber?: string;
  customerName?: string;
  dropoffCount: number;
  photoCardCount: number;
  custody: 'at_shop' | 'handed_to_appaw';
  status: PregradeStatus;
  driveUrl?: string | null;
  publishedAt: string | null;
  confirmedAt: string | null;
  convertedOrderId: number | null;
  convertedAt: string | null;
  expiresAt: string;
  tcVersion: string | null;
  evidenceHash: string | null;
  pendingPickupCount: number;
  createdAt: string;
  updatedAt: string;
  cards: PregradeCard[];
};

export const PREGRADE_LEVELS: Array<{ id: PregradeLevel; label: string; desc: string }> = [
  {
    id: 'high_potential',
    label: 'Strong condition · high-score potential',
    desc: 'Visual check looks favourable. Final grade remains PSA’s decision.',
  },
  {
    id: 'good_condition',
    label: 'Generally good · suitable to submit',
    desc: 'Minor traces only. Suitable for collection or encapsulation.',
  },
  {
    id: 'noticeable_flaw',
    label: 'Visible flaws · consider carefully',
    desc: 'Clear defects may affect the final grade.',
  },
  {
    id: 'not_recommended',
    label: 'Not recommended for submission',
    desc: 'Damage is significant. Collect the raw card from the drop-off shop.',
  },
];

export const OVERALL_ISSUES = [
  'Centering off',
  'Slight bend',
  'Aged / yellowed surface',
  'Rough cut',
];

export const LOCALIZED_ISSUES = [
  'White spot / edge',
  'Scratch',
  'Stain / print',
  'Dent',
  'Crease',
  'Print line',
  'Corner wear',
];
