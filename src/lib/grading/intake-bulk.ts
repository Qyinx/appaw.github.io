/** One raw photo or blank placeholder in pick order. Odd/even index decides front/back. */
export type IntakePhotoSlot = {
  id: string;
  file: File | null;
  previewUrl: string | null;
};

export type IntakePairedCard = {
  cardNumber: number;
  front: IntakePhotoSlot | null;
  back: IntakePhotoSlot | null;
};

export type IntakeNameMap = Record<number, string>;

export type IntakePageBounds = {
  totalCards: number;
  pageSize: number;
  totalPages: number;
  page: number;
  startCard: number;
  endCard: number;
};

export const INTAKE_BULK_DEFAULT_PAGE_SIZE = 16;
export const INTAKE_BULK_DEFAULT_COLS = 4;
export const INTAKE_BULK_MAX_PAGE_SIZE = 100;
export const INTAKE_BULK_MAX_COLS = 12;

export const INTAKE_GEMINI_PROMPT =
  "Please help me to convert listed card's PSA Standard Name ([Year] [Set/Brand/Game] #[Card Number] [Card Name] [Variant/Qualifier]). Just return the PSA card name instead with ordering, each name on each line, and no line number.";

export function cardCountFromSlots(slots: IntakePhotoSlot[]): number {
  return Math.ceil(slots.length / 2);
}

export function hasOddLeftover(slots: IntakePhotoSlot[]): boolean {
  return slots.length % 2 === 1;
}

export function pairSlots(slots: IntakePhotoSlot[]): IntakePairedCard[] {
  const cards: IntakePairedCard[] = [];
  const total = cardCountFromSlots(slots);
  for (let cardNumber = 1; cardNumber <= total; cardNumber += 1) {
    const front = slots[(cardNumber - 1) * 2] ?? null;
    const back = slots[(cardNumber - 1) * 2 + 1] ?? null;
    cards.push({ cardNumber, front, back });
  }
  return cards;
}

export function clampPageSize(value: number): number {
  if (!Number.isFinite(value)) return INTAKE_BULK_DEFAULT_PAGE_SIZE;
  return Math.min(INTAKE_BULK_MAX_PAGE_SIZE, Math.max(1, Math.floor(value)));
}

export function clampCols(value: number): number {
  if (!Number.isFinite(value)) return INTAKE_BULK_DEFAULT_COLS;
  return Math.min(INTAKE_BULK_MAX_COLS, Math.max(1, Math.floor(value)));
}

export function pageBounds(
  totalCards: number,
  page: number,
  pageSize: number,
): IntakePageBounds {
  const size = clampPageSize(pageSize);
  const cards = Math.max(0, totalCards);
  const totalPages = Math.max(1, Math.ceil(cards / size) || 1);
  const safePage = Math.min(Math.max(0, Math.floor(page) || 0), totalPages - 1);
  const startCard = cards === 0 ? 1 : safePage * size + 1;
  const endCard = cards === 0 ? 0 : Math.min(cards, (safePage + 1) * size);
  return {
    totalCards: cards,
    pageSize: size,
    totalPages,
    page: safePage,
    startCard,
    endCard,
  };
}

/** Strip markdown, bullets, and 1–3 digit line numbers. Keep 4-digit years. */
export function cleanPsaLine(raw: string): string {
  let s = raw.replace(/\*\*/g, '').replace(/`/g, '').trim();
  if (!s) return '';
  if (/^(sure|here\s+(are|is)|certainly|below\s+(are|is))/i.test(s) && s.endsWith(':')) {
    return '';
  }
  s = s.replace(/^[*•\-]\s+/, '');
  s = s.replace(/^\d{1,3}\s*[:：.)]\s*/, '');
  s = s.replace(/^#\d{1,3}[FB]?\s*[:：.)\-—]?\s+(?=(?:19|20)\d{2}\b|[A-Z]{2,})/i, '');
  return s.trim();
}

export function parsePsaPaste(text: string): string[] {
  return text
    .split('\n')
    .filter((line) => !line.trim().startsWith('```'))
    .map(cleanPsaLine)
    .filter(Boolean);
}

export function applyPasteNames(
  names: IntakeNameMap,
  lines: string[],
  rangeStart: number,
  rangeEnd: number,
): IntakeNameMap {
  const next: IntakeNameMap = { ...names };
  for (let card = rangeStart; card <= rangeEnd; card += 1) {
    delete next[card];
  }
  let seq = rangeStart;
  for (const line of lines) {
    if (seq > rangeEnd) break;
    next[seq] = line;
    seq += 1;
  }
  return next;
}

export function setCardName(
  names: IntakeNameMap,
  cardNumber: number,
  value: string,
): IntakeNameMap {
  const next = { ...names };
  if (value.trim()) next[cardNumber] = value;
  else delete next[cardNumber];
  return next;
}

export function clearNamesInRange(
  names: IntakeNameMap,
  rangeStart: number,
  rangeEnd: number,
): IntakeNameMap {
  const next = { ...names };
  for (let card = rangeStart; card <= rangeEnd; card += 1) {
    delete next[card];
  }
  return next;
}

export function filledNameCount(names: IntakeNameMap, totalCards: number): number {
  let ok = 0;
  for (let card = 1; card <= totalCards; card += 1) {
    if (names[card]?.trim()) ok += 1;
  }
  return ok;
}

export function namesToLines(
  names: IntakeNameMap,
  rangeStart: number,
  rangeEnd: number,
): string[] {
  const lines: string[] = [];
  for (let card = rangeStart; card <= rangeEnd; card += 1) {
    lines.push(names[card] || '');
  }
  return lines;
}

function remapNamesAfterDelete(names: IntakeNameMap, cardNumber: number, totalCards: number): IntakeNameMap {
  const next: IntakeNameMap = {};
  for (let card = 1; card <= totalCards; card += 1) {
    if (card < cardNumber && names[card]) next[card] = names[card];
    else if (card > cardNumber && names[card]) next[card - 1] = names[card];
  }
  return next;
}

export function reorderSlotsOnPage(
  slots: IntakePhotoSlot[],
  startIdx: number,
  endIdx: number,
  orderedIds: string[],
): IntakePhotoSlot[] {
  const slice = slots.slice(startIdx, endIdx);
  const byId = new Map(slice.map((slot) => [slot.id, slot]));
  const reordered = orderedIds
    .map((id) => byId.get(id))
    .filter((slot): slot is IntakePhotoSlot => Boolean(slot));
  if (reordered.length !== slice.length) return slots;
  const next = slots.slice();
  next.splice(startIdx, endIdx - startIdx, ...reordered);
  return next;
}

export function reorderPairsOnPage(
  slots: IntakePhotoSlot[],
  names: IntakeNameMap,
  startCard: number,
  endCard: number,
  orderedCardNumbers: number[],
): { slots: IntakePhotoSlot[]; names: IntakeNameMap } {
  const pairs = pairSlots(slots).map((card) => ({
    front: card.front,
    back: card.back,
    name: names[card.cardNumber] || '',
  }));
  const pagePairs = orderedCardNumbers
    .map((cardNumber) => pairs[cardNumber - 1])
    .filter((pair): pair is (typeof pairs)[number] => Boolean(pair));
  if (pagePairs.length !== endCard - startCard + 1) {
    return { slots, names };
  }
  pairs.splice(startCard - 1, endCard - startCard + 1, ...pagePairs);

  const nextSlots: IntakePhotoSlot[] = [];
  const nextNames: IntakeNameMap = {};
  pairs.forEach((pair, idx) => {
    if (pair.front) nextSlots.push(pair.front);
    if (pair.back) nextSlots.push(pair.back);
    if (pair.name) nextNames[idx + 1] = pair.name;
  });
  return { slots: nextSlots, names: nextNames };
}

export function deleteSlotById(
  slots: IntakePhotoSlot[],
  names: IntakeNameMap,
  id: string,
  frontOnly: boolean,
): { slots: IntakePhotoSlot[]; names: IntakeNameMap; released: IntakePhotoSlot[] } {
  const index = slots.findIndex((slot) => slot.id === id);
  if (index < 0) return { slots, names, released: [] };

  if (frontOnly) {
    const cardNumber = Math.floor(index / 2) + 1;
    return deleteCard(slots, names, cardNumber);
  }

  const released = [slots[index]];
  const nextSlots = slots.filter((slot) => slot.id !== id);
  const totalBefore = cardCountFromSlots(slots);
  const totalAfter = cardCountFromSlots(nextSlots);
  if (totalAfter === totalBefore) {
    return { slots: nextSlots, names, released };
  }
  const nextNames: IntakeNameMap = {};
  for (let card = 1; card <= totalAfter; card += 1) {
    if (names[card]) nextNames[card] = names[card];
  }
  return { slots: nextSlots, names: nextNames, released };
}

export function deleteCard(
  slots: IntakePhotoSlot[],
  names: IntakeNameMap,
  cardNumber: number,
): { slots: IntakePhotoSlot[]; names: IntakeNameMap; released: IntakePhotoSlot[] } {
  const total = cardCountFromSlots(slots);
  if (cardNumber < 1 || cardNumber > total) {
    return { slots, names, released: [] };
  }
  const start = (cardNumber - 1) * 2;
  const released = slots.slice(start, start + 2);
  const nextSlots = slots.slice();
  nextSlots.splice(start, released.length);
  return {
    slots: nextSlots,
    names: remapNamesAfterDelete(names, cardNumber, total),
    released,
  };
}

export function insertBlankAfter(
  slots: IntakePhotoSlot[],
  id: string,
  blank: IntakePhotoSlot,
): IntakePhotoSlot[] {
  const index = slots.findIndex((slot) => slot.id === id);
  if (index < 0) return slots;
  const next = slots.slice();
  next.splice(index + 1, 0, blank);
  return next;
}

export function bulkSaveIssue(slots: IntakePhotoSlot[], names: IntakeNameMap): string {
  if (slots.length === 0) return 'Upload card photos.';
  if (hasOddLeftover(slots)) return 'Photo count must be even: front then back for each card.';
  const cards = pairSlots(slots);
  if (cards.some((card) => !card.front?.file)) return 'Every card needs a front photo.';
  if (cards.some((card) => !names[card.cardNumber]?.trim())) return 'Every card needs a name.';
  return '';
}

export function cardsReadyForSave(
  slots: IntakePhotoSlot[],
  names: IntakeNameMap,
): Array<{ cardName: string; front: File; back: File | null }> {
  if (bulkSaveIssue(slots, names)) return [];
  return pairSlots(slots).map((card) => ({
    cardName: (names[card.cardNumber] || '').trim(),
    front: card.front!.file!,
    back: card.back?.file ?? null,
  }));
}
