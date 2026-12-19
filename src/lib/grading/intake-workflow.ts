import { normalizePhone } from './phone';
import {
  bulkSaveIssue,
  cardCountFromSlots,
  filledNameCount,
  hasOddLeftover,
  pairSlots,
  type IntakeNameMap,
  type IntakePhotoSlot,
} from './intake-bulk';
import { isValidBatchReferenceCode } from './batch-reference-code';

export const INTAKE_STEPS = [
  { id: 1, label: 'Customer' },
  { id: 2, label: 'Photos' },
  { id: 3, label: 'Names (Gemini)' },
  { id: 4, label: 'Verify' },
  { id: 5, label: 'Save' },
] as const;

export type IntakeStepId = (typeof INTAKE_STEPS)[number]['id'];

export type IntakeFieldId = 'batch' | 'customerName' | 'phoneNumber' | 'photos' | 'names';

export type IntakeMissing = {
  reason: string;
  field: IntakeFieldId | '';
};

export function phoneFormatIssue(phoneNumber: string): string {
  const trimmed = phoneNumber.trim();
  if (!trimmed) return '';
  return normalizePhone(trimmed) ? '' : 'Enter a valid phone number.';
}

export function intakeMissingReason(input: {
  batchReferenceCode: string;
  customerName: string;
  phoneNumber: string;
  slots: IntakePhotoSlot[];
  names: IntakeNameMap;
}): IntakeMissing {
  if (!input.batchReferenceCode.trim()) {
    return { reason: 'Choose a batch.', field: 'batch' };
  }
  if (!isValidBatchReferenceCode(input.batchReferenceCode)) {
    return { reason: 'Enter a valid batch reference.', field: 'batch' };
  }
  if (!input.customerName.trim()) {
    return { reason: 'Enter the customer name.', field: 'customerName' };
  }
  if (!input.phoneNumber.trim()) {
    return { reason: 'Enter the phone number.', field: 'phoneNumber' };
  }
  const phoneIssue = phoneFormatIssue(input.phoneNumber);
  if (phoneIssue) return { reason: phoneIssue, field: 'phoneNumber' };
  const photoIssue = bulkSaveIssue(input.slots, input.names);
  if (photoIssue) {
    const field: IntakeFieldId =
      photoIssue === 'Every card needs a name.' ? 'names' : 'photos';
    return { reason: photoIssue, field };
  }
  return { reason: '', field: '' };
}

export function customerStepDone(input: {
  batchReferenceCode: string;
  customerName: string;
  phoneNumber: string;
}): boolean {
  return (
    isValidBatchReferenceCode(input.batchReferenceCode) &&
    Boolean(input.customerName.trim()) &&
    Boolean(normalizePhone(input.phoneNumber))
  );
}

export function photosStepDone(slots: IntakePhotoSlot[]): boolean {
  if (slots.length === 0 || hasOddLeftover(slots)) return false;
  return pairSlots(slots).every((card) => Boolean(card.front?.file));
}

export function namesStepDone(names: IntakeNameMap, totalCards: number): boolean {
  return totalCards > 0 && filledNameCount(names, totalCards) > 0;
}

export function verifyStepDone(names: IntakeNameMap, totalCards: number): boolean {
  return totalCards > 0 && filledNameCount(names, totalCards) === totalCards;
}

export function currentIntakeStep(input: {
  batchReferenceCode: string;
  customerName: string;
  phoneNumber: string;
  slots: IntakePhotoSlot[];
  names: IntakeNameMap;
}): IntakeStepId {
  if (!customerStepDone(input)) return 1;
  if (!photosStepDone(input.slots)) return 2;
  const totalCards = cardCountFromSlots(input.slots);
  if (!namesStepDone(input.names, totalCards)) return 3;
  if (!verifyStepDone(input.names, totalCards)) return 4;
  return 5;
}

export function duplicateNameCards(names: IntakeNameMap, totalCards: number): Set<number> {
  const counts = new Map<string, number[]>();
  for (let card = 1; card <= totalCards; card += 1) {
    const key = names[card]?.trim().toLowerCase();
    if (!key) continue;
    const list = counts.get(key) ?? [];
    list.push(card);
    counts.set(key, list);
  }
  const dupes = new Set<number>();
  for (const cards of counts.values()) {
    if (cards.length < 2) continue;
    for (const card of cards) dupes.add(card);
  }
  return dupes;
}

export function formatDraftClock(timestamp: number): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(timestamp));
}
