export type SavedPhotoCard = {
  index: number;
  frontUrl: string | null;
  backUrl: string | null;
  frontFile: string | null;
  backFile: string | null;
};

export function driveSkipIdsForSavedCards(
  listed: Array<{ id: string; name: string }>,
  cards: SavedPhotoCard[],
): Set<string> {
  const skip = new Set<string>();
  for (const card of cards) {
    if (!card.frontUrl || !card.backUrl) continue;
    const front = listed[(card.index - 1) * 2];
    const back = listed[(card.index - 1) * 2 + 1];
    if (front && (!card.frontFile || card.frontFile === front.name)) skip.add(front.id);
    if (back && (!card.backFile || card.backFile === back.name)) skip.add(back.id);
  }
  return skip;
}

export function cardIndexesReadyToSkip(
  cards: SavedPhotoCard[],
  localPairs: Array<{ frontName?: string; backName?: string } | null>,
): Set<number> {
  const skip = new Set<number>();
  for (const card of cards) {
    if (!card.frontUrl || !card.backUrl) continue;
    const local = localPairs[card.index - 1];
    if (!local) {
      skip.add(card.index);
      continue;
    }
    const sameFront = !local.frontName || !card.frontFile || card.frontFile === local.frontName;
    const sameBack = !local.backName || !card.backFile || card.backFile === local.backName;
    if (sameFront && sameBack) skip.add(card.index);
  }
  return skip;
}
