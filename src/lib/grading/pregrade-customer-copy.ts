import {
  ZH_OVERALL_ISSUE,
  ZH_PIN_LABEL,
  ZH_SEVERITY,
  zhOverallIssue,
  zhPinLabel,
  zhSeverity,
} from '@/lib/grading/pregrade-display-zh';
import {
  bandLabel,
  bandWasDowngraded,
  customerBand,
  decisionForBand,
  pinEvidence,
  type BandCard,
  type CustomerBand,
} from '@/lib/grading/pregrade-customer-bands';
import {
  pinSeverity,
  type PregradeLevel,
  type PregradePin,
  type PregradePinSeverity,
} from '@/lib/grading/pregrade-types';

export type CustomerDecision = 'GO' | 'NO-GO';

const EN_PIN_LABEL: Record<string, string> = {
  'White spot / edge': 'White spot / edge',
  Scratch: 'Scratch',
  'Stain / print': 'Stain / print',
  Dent: 'Dent',
  Crease: 'Crease',
  'Print line': 'Print line',
  'Corner wear': 'Corner wear',
};

const EN_OVERALL_ISSUE: Record<string, string> = {
  'Centering off': 'Centering is off',
  'Slight bend': 'Slight bend',
  'Aged / yellowed surface': 'Aged or yellowed surface',
  'Rough cut': 'Rough cut',
};

const ZH_OVERALL_HINT: Record<string, string> = {
  'Centering off': '圖案位置偏離中心，評級時或會被一併考慮。',
  'Slight bend': '卡身略有彎曲，或會影響表面評分。',
  'Aged / yellowed surface': '表面顏色轉黃或老化，或會影響觀感評分。',
  'Rough cut': '切邊不夠平整，評級時或會被留意。',
};

const EN_OVERALL_HINT: Record<string, string> = {
  'Centering off': 'The image sits off-centre, which a grader may take into account.',
  'Slight bend': 'A slight bend can affect the surface assessment.',
  'Aged / yellowed surface': 'Yellowing or ageing can affect how the surface is read.',
  'Rough cut': 'An uneven cut can be noted when the card is graded.',
};

const ZH_PIN_SHORT: Record<string, string> = {
  'White spot / edge': '白邊',
  Scratch: '刮痕',
  'Stain / print': '污漬',
  Dent: '凹痕',
  Crease: '摺痕',
  'Print line': '印刷線',
  'Corner wear': '角位磨損',
};

const EN_PIN_SHORT: Record<string, string> = {
  'White spot / edge': 'white spot',
  Scratch: 'scratch',
  'Stain / print': 'stain',
  Dent: 'dent',
  Crease: 'crease',
  'Print line': 'print line',
  'Corner wear': 'corner wear',
};

/** Staff-level preselect kept for payload tests; customer preselect uses the evidence band. */
export function recommendedDecision(level: PregradeLevel | null): CustomerDecision {
  return decisionForBand(
    level === 'high_potential' ? 'high' : level === 'good_condition' ? 'upper' : level === 'noticeable_flaw' ? 'mid' : 'lower',
  );
}

export function recommendedDecisionForCard(card: BandCard): CustomerDecision {
  return decisionForBand(customerBand(card));
}

function pinCounts(pins: Array<Pick<PregradePin, 'severity' | 'label'>>) {
  return pinEvidence(pins);
}

export function customerHeadlineLevel(card: BandCard): PregradeLevel | null {
  const band = customerBand(card);
  if (!band) return null;
  switch (band) {
    case 'high':
      return 'high_potential';
    case 'upper':
      return 'good_condition';
    case 'mid':
      return 'noticeable_flaw';
    case 'lower':
      return 'not_recommended';
    default: {
      const _exhaustive: never = band;
      return _exhaustive;
    }
  }
}

export function customerLevelLabel(level: PregradeLevel, zh: boolean): string {
  const band = customerBand({ pregradeLevel: level, pins: [], overallIssues: [] });
  return band ? bandLabel(band, zh) : '';
}

export function customerHeadline(card: BandCard, zh: boolean): string {
  const band = customerBand(card);
  return band ? bandLabel(band, zh) : '';
}

function namedBand(band: CustomerBand, zh: boolean): string {
  return zh ? `${bandLabel(band, true)}。` : `${bandLabel(band, false)}.`;
}

export function firstSentence(text: string): string {
  const trimmed = text.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';
  const match = trimmed.match(/^(.+?[。．.!?！？])/);
  const sentence = (match ? match[1] : trimmed).trim();
  if (sentence.length <= 80) return sentence;
  return `${sentence.slice(0, 78).trim()}…`;
}

function maisonNote(text: string): string {
  const sentence = firstSentence(text);
  if (!sentence) return '';
  const lowered = sentence.toLowerCase();
  if (
    sentence.includes('不建議送評') ||
    sentence.includes('建議送評') ||
    sentence.includes('值得送評') ||
    lowered.includes('recommend')
  ) {
    return '';
  }
  return sentence;
}

function dominantFlawType(pins: BandCard['pins'], zh: boolean): string {
  const groups = new Map<string, number>();
  for (const pin of pins) {
    const key = pin.label || '';
    groups.set(key, (groups.get(key) || 0) + 1);
  }
  let best = '';
  let bestCount = 0;
  for (const [label, count] of groups) {
    if (count > bestCount) {
      best = label;
      bestCount = count;
    }
  }
  if (zh) return ZH_PIN_SHORT[best] || zhPinLabel(best) || '痕跡';
  return EN_PIN_SHORT[best] || best || 'mark';
}

function overallClause(card: BandCard, zh: boolean): string {
  if (!card.overallIssues.length) return '';
  if (card.overallIssues.includes('Centering off')) {
    return zh ? '置中略有偏差。' : 'Centering is slightly off.';
  }
  return zh ? '另有整體觀察。' : 'An overall observation is also noted.';
}

function joinReason(base: string, extra: string, zh: boolean): string {
  if (!extra) return base;
  const stem = base.replace(/[。.]$/, '');
  return zh ? `${stem}，${extra}` : `${stem}. ${extra}`;
}

export function customerBandReason(card: BandCard, zh: boolean): string {
  const note = maisonNote(card.optionalNote || '');
  if (note) return note;

  const band = customerBand(card);
  if (!band) return '';
  const counts = pinCounts(card.pins);
  const type = dominantFlawType(card.pins, zh);
  const extra = overallClause(card, zh);

  let reason = '';
  switch (band) {
    case 'high':
      reason = zh ? '未見標示痕跡，品相理想。' : 'No marks noted; condition is ideal.';
      break;
    case 'upper':
      reason = zh ? '僅見輕微痕跡，整體品相良好。' : 'Only faint marks; overall condition remains fine.';
      break;
    case 'mid':
      reason = zh
        ? `痕跡清晰可見，主要為${type}，預計分數受影響。`
        : `Marks are clearly visible, mainly ${type}, and may affect the grade.`;
      break;
    case 'lower':
      reason = zh ? `${type}較為明顯，預計分數將受影響。` : `Pronounced ${type} is present and is likely to affect the grade.`;
      break;
    default: {
      const _exhaustive: never = band;
      return _exhaustive;
    }
  }

  if (counts.total === 0 && band !== 'high' && !extra) {
    return zh ? '預計分數受影響。' : 'The grade may be affected.';
  }
  return joinReason(reason, extra, zh);
}

export function customerPinNumber(pins: Array<{ id: string }>, id: string): number {
  return pins.findIndex((pin) => pin.id === id) + 1;
}

export function customerSeverityCounts(pins: Array<Pick<PregradePin, 'severity'>>) {
  return pinCounts(pins.map((pin) => ({ severity: pin.severity, label: '' })));
}

export function customerFlawTypeChips(
  pins: Array<Pick<PregradePin, 'label'> & { id: string }>,
  zh: boolean,
): Array<{ label: string; name: string; count: number; firstPinId: string }> {
  const groups = new Map<string, { count: number; firstPinId: string }>();
  for (const pin of pins) {
    const key = pin.label || '';
    const current = groups.get(key);
    if (current) current.count += 1;
    else groups.set(key, { count: 1, firstPinId: pin.id });
  }
  const ordered = [...groups.keys()];
  return ordered.map((label) => {
    const group = groups.get(label)!;
    return {
      label,
      name: zh ? ZH_PIN_SHORT[label] || zhPinLabel(label) : EN_PIN_SHORT[label] || label || 'mark',
      count: group.count,
      firstPinId: group.firstPinId,
    };
  });
}

export function customerFaceSplit(pins: Array<{ side?: 'front' | 'back' }>) {
  let front = 0;
  let back = 0;
  for (const pin of pins) {
    if (pin.side === 'back') back += 1;
    else front += 1;
  }
  return { front, back };
}

export function customerCardMeaning(card: BandCard, zh: boolean): string {
  const band = customerBand(card);
  if (!band) return '';
  const counts = pinCounts(card.pins);
  const issues = card.overallIssues.length;
  if (counts.total === 0 && issues === 0) {
    return zh ? '未見標示痕跡。' : 'No marks noted.';
  }

  const parts: string[] = [];
  if (counts.major) {
    parts.push(zh ? `${counts.major} 處嚴重痕跡` : `${counts.major} pronounced mark${counts.major === 1 ? '' : 's'}`);
  }
  if (counts.noticeable) {
    parts.push(zh ? `${counts.noticeable} 處明顯痕跡` : `${counts.noticeable} visible mark${counts.noticeable === 1 ? '' : 's'}`);
  }
  if (counts.minor) {
    parts.push(zh ? `${counts.minor} 處輕微痕跡` : `${counts.minor} faint mark${counts.minor === 1 ? '' : 's'}`);
  }
  if (counts.crease) {
    parts.push(zh ? '包括摺痕' : 'including a crease');
  }
  if (issues) {
    parts.push(zh ? `${issues} 項整體觀察` : `${issues} overall observation${issues === 1 ? '' : 's'}`);
  }
  const evidence = parts.join(zh ? '，' : ', ');
  if (bandWasDowngraded(card)) {
    return zh ? `${evidence}，${namedBand(band, true)}` : `${evidence}. ${namedBand(band, false)}`;
  }
  return zh ? `${evidence}。` : `${evidence}.`;
}

export function customerFlawSummary(card: BandCard & { pins: Array<Pick<PregradePin, 'severity' | 'label'>> }, zh: boolean): string {
  const counts = pinCounts(card.pins);
  if (counts.total === 0 && card.overallIssues.length === 0) {
    return zh ? '未見標示痕跡' : 'No marks noted';
  }
  if (counts.total === 0) {
    return zh ? `整體觀察 ${card.overallIssues.length} 項` : `${card.overallIssues.length} overall observation${card.overallIssues.length === 1 ? '' : 's'}`;
  }
  const groups = new Map<string, number>();
  for (const pin of card.pins) {
    const key = pin.label || '';
    groups.set(key, (groups.get(key) || 0) + 1);
  }
  const bits = [...groups.entries()].map(([label, count]) => {
    const name = zh ? ZH_PIN_SHORT[label] || zhPinLabel(label) : EN_PIN_SHORT[label] || label || 'mark';
    return zh ? `${name} ${count}` : `${name} ${count}`;
  });
  const severity = counts.major ? (zh ? '嚴重' : 'pronounced') : counts.noticeable || counts.crease ? (zh ? '明顯' : 'visible') : zh ? '輕微' : 'faint';
  return zh ? `${counts.total} 處${severity}：${bits.join('、')}` : `${counts.total} ${severity}: ${bits.join(', ')}`;
}

export function customerPinDetail(
  pin: Pick<PregradePin, 'label' | 'severity' | 'x' | 'y'> & { number: number },
  zh: boolean,
): string {
  const label = zh ? ZH_PIN_SHORT[pin.label] || customerPinLabel(pin.label, true) : EN_PIN_SHORT[pin.label] || customerPinLabel(pin.label, false);
  return `${pin.number} ${label}・${pinPositionWord(pin.x, pin.y, zh)}・${customerSeverity(pin, zh)}`;
}

export function pinPositionWord(x: number, y: number, zh: boolean): string {
  const col = x < 33 ? 'left' : x > 67 ? 'right' : 'mid';
  const row = y < 33 ? 'top' : y > 67 ? 'bottom' : 'mid';
  if (zh) {
    if (row === 'top' && col === 'left') return '左上';
    if (row === 'top' && col === 'right') return '右上';
    if (row === 'bottom' && col === 'left') return '左下';
    if (row === 'bottom' && col === 'right') return '右下';
    if (row === 'top') return '上邊';
    if (row === 'bottom') return '下邊';
    if (col === 'left') return '左邊';
    if (col === 'right') return '右邊';
    return '中間';
  }
  if (row === 'top' && col === 'left') return 'top left';
  if (row === 'top' && col === 'right') return 'top right';
  if (row === 'bottom' && col === 'left') return 'bottom left';
  if (row === 'bottom' && col === 'right') return 'bottom right';
  if (row === 'top') return 'top edge';
  if (row === 'bottom') return 'bottom edge';
  if (col === 'left') return 'left edge';
  if (col === 'right') return 'right edge';
  return 'centre';
}

export function customerPinLabel(label: string, zh: boolean): string {
  if (!label) return zh ? '未標籤' : 'Unlabelled';
  if (zh) return zhPinLabel(label);
  return EN_PIN_LABEL[label] || label;
}

export function customerSeverity(pin: Pick<PregradePin, 'severity'>, zh: boolean): string {
  const id = pinSeverity(pin);
  if (zh) return zhSeverity(id);
  if (id === 'minor') return 'faint';
  if (id === 'major') return 'pronounced';
  return 'visible';
}

export function customerOverallIssue(issue: string, zh: boolean): string {
  if (zh) return zhOverallIssue(issue);
  return EN_OVERALL_ISSUE[issue] || issue;
}

export function customerOverallIssueHint(issue: string, zh: boolean): string {
  if (zh) return ZH_OVERALL_HINT[issue] || '';
  return EN_OVERALL_HINT[issue] || '';
}

export function customerDecisionLabel(decision: CustomerDecision, zh: boolean): string {
  void zh;
  return decision === 'GO' ? 'GO' : 'NO GO';
}

export function customerPinSheetDetail(
  pin: Pick<PregradePin, 'label' | 'severity'> & { side?: 'front' | 'back' },
  number: number,
  zh: boolean,
): string {
  const label = zh ? ZH_PIN_SHORT[pin.label] || customerPinLabel(pin.label, true) : EN_PIN_SHORT[pin.label] || customerPinLabel(pin.label, false);
  return `${number}・${label}・${customerFaceLabel(pin.side === 'back' ? 'back' : 'front', zh)}`;
}

export function customerFaceLabel(side: 'front' | 'back', zh: boolean): string {
  if (side === 'back') return zh ? '背面' : 'Back';
  return zh ? '正面' : 'Front';
}

export function customerBandSummary(
  total: number,
  counts: Record<CustomerBand, number>,
  zh: boolean,
): string {
  if (zh) {
    return `${total} 張：預計高分 ${counts.high}・預計偏高 ${counts.upper}・預計中等 ${counts.mid}・預計偏低 ${counts.lower}`;
  }
  return `${total} cards: Expected high ${counts.high} · Expected upper ${counts.upper} · Expected mid ${counts.mid} · Expected lower ${counts.lower}`;
}

export function customerAttentionNumbers(indexes: number[], zh: boolean): string {
  if (!indexes.length) return '';
  const list = indexes.join(zh ? '、' : ', ');
  return zh ? `預計中等／預計偏低：第 ${list} 張` : `Expected mid / Expected lower: card ${list}`;
}

export const CUSTOMER_COPY = {
  zh: {
    invalidLink: '此連結無效。',
    loading: '載入中…',
    brand: 'Appaw Store',
    cardCount: (n: number) => `${n} 張`,
    cardsUnit: '張',
    title: '初步評估',
    gateHint: '登記電話尾四位',
    continue: '繼續',
    disclaimer: '初步評估只供參考，實際評級以 PSA 為準。',
    startReview: '開始查看',
    stepOverview: '一覽',
    stepReview: '逐張檢視',
    stepConfirm: '確認',
    stepSign: '簽署',
    stepDone: '完成',
    bandSpread: '級別分佈',
    prevCard: '上一張',
    nextCard: '下一張',
    nextPending: '下一張待定 →',
    allDecided: '全部已定',
    allDecidedToast: (n: number) => `${n} 張已全部定下。`,
    progress: (n: number, total: number) => `第 ${n} / ${total} 張`,
    card: (n: number) => `第 ${n} 張`,
    decidedOf: (done: number, total: number, pend = 0) => `已定 ${done}/${total}・待定 ${pend}`,
    remaining: (n: number) => `尚有 ${n} 張待定`,
    goConfirm: '前往確認',
    goConfirmArrow: '前往確認 →',
    filterOnly: (name: string) => `只顯示${name}`,
    filterCleared: '已清除篩選',
    filterAll: '全部',
    filterPend: '待定',
    pending: '待定',
    clear: '清除',
    emptyDone: '全部已定',
    emptyNone: '未有符合',
    listMeta: (shown: number, total: number) => `${shown} / ${total} 張`,
    moreCards: (n: number) => `尚有 ${n} 張`,
    bulk: '預計高分及偏高，一併送評',
    bulkConfirm: '確定一併送評？預計中等及預計偏低將逐張檢視。',
    bulkDone: (n: number) => `已一併送評・尚餘 ${n} 張`,
    close: '關閉',
    enlarge: '放大',
    zoomIn: '放大',
    zoomOut: '縮小',
    resetView: '重設',
    front: '正面',
    back: '背面',
    faceFront: (n: number) => `正面 ${n}`,
    faceBack: (n: number) => `背面 ${n}`,
    noPins: '未見標示痕跡',
    pinCount: (n: number, front: number, back: number) => `${n} 處・正 ${front}・背 ${back}`,
    confirmTitle: '確認您的決定',
    goSubmit: 'GO・送評',
    nogoReturn: 'NO GO・取回',
    byBand: '依級別',
    bandCol: '級別',
    totalCards: (n: number) => `合共 ${n} 張`,
    confirmEach: '逐項確認後繼續',
    proceedSign: '前往簽署',
    revise: '修訂決定',
    ownership: '卡牌屬本人所有，並同意按上述決定安排。',
    pickup: 'GO 將安排送評；NO GO 可於三十日內到店取回。',
    pdpo: '同意按私隱政策處理個人資料。',
    signTitle: '簽署確認',
    signHint: '於欄內簽署。',
    confirmLock: '確認提交',
    backToConfirm: '確認',
    confirmed: '確認完成',
    receiptBody: (go: number, nogo: number) => `GO ${go} 張送評，NO GO ${nogo} 張取回。`,
    copyReceipt: '複製訊息',
    openWhatsapp: '以 WhatsApp 通知門市',
    goList: 'GO',
    nogoList: 'NO GO',
    privacy: '私隱政策',
    terms: '服務條款',
    legendMinor: '輕微',
    legendNoticeable: '明顯',
    legendMajor: '嚴重',
    pinLegend: '標記顏色：嚴重程度',
    sheetCounts: (go: number, not: number, pend: number) => `GO ${go}・NO GO ${not}・待定 ${pend}`,
    decidedCount: (done: number, total: number) => `已定 ${done}/${total}`,
    reviseThis: '修訂此張',
    backToList: '返回清單',
    showAll: (n: number) => `顯示全部 ${n} 張`,
    detail: '逐張明細',
    payTitle: '付款',
    payUpload: '上載收據',
    payChoose: '選擇圖片',
    payAlbum: '自相簿選擇',
    payReplace: '更換',
    payRemove: '移除',
    payNeedReceipt: '上載收據後提交',
    paySubmit: '提交收據',
    payPending: '待門市核實',
    payNone: '無需付款',
    payNote: '備註',
    payCopied: '已複製',
    payNeedImage: '請選擇圖片後再試。',
    payUploaded: '已上載',
    payCopy: '複製',
    paySteps: '付款步驟',
    payStepBank: '於銀行應用程式完成轉帳。',
    payStepNote: (code: string) => `備註填寫 ${code}。`,
    payStepUpload: '請保存截圖，並於下方上載。',
    receipt: (_code: string, _go: number, _nogo: number, goCards: number[] = [], nogoCards: number[] = []) =>
      `您好，我已確認初步評估。GO：第 ${goCards.join('、') || '—'} 張；NO GO：第 ${nogoCards.join('、') || '—'} 張。多謝。`,
    errors: {
      generic: '未能完成，請稍後再試。',
      verify: '驗證失敗，請再試一次。',
      submitted: '此評估已提交。',
      reload: '評估已更新，重新載入此頁。',
    },
  },
  en: {
    invalidLink: 'This link is invalid.',
    loading: 'Loading…',
    brand: 'Appaw Store',
    cardCount: (n: number) => `${n} card${n === 1 ? '' : 's'}`,
    cardsUnit: 'cards',
    title: 'Preliminary assessment',
    gateHint: 'Last four digits of the registered phone',
    continue: 'Continue',
    disclaimer: 'This assessment is for reference only; the final grade is decided by PSA.',
    startReview: 'Begin review',
    stepOverview: 'Overview',
    stepReview: 'Review',
    stepConfirm: 'Confirm',
    stepSign: 'Sign',
    stepDone: 'Done',
    bandSpread: 'Grade spread',
    prevCard: 'Previous',
    nextCard: 'Next',
    nextPending: 'Next pending →',
    allDecided: 'All decided',
    allDecidedToast: (n: number) => `All ${n} cards are decided.`,
    progress: (n: number, total: number) => `Card ${n} of ${total}`,
    card: (n: number) => `Card ${n}`,
    decidedOf: (done: number, total: number, pend = 0) => `Decided ${done}/${total} · Pending ${pend}`,
    remaining: (n: number) => `${n} pending`,
    goConfirm: 'Continue to confirm',
    goConfirmArrow: 'Continue to confirm →',
    filterOnly: (name: string) => `Showing ${name}`,
    filterCleared: 'Filter cleared',
    filterAll: 'All',
    filterPend: 'Pending',
    pending: 'Pending',
    clear: 'Clear',
    emptyDone: 'All decided',
    emptyNone: 'No matching cards',
    listMeta: (shown: number, total: number) => `${shown} / ${total}`,
    moreCards: (n: number) => `${n} more`,
    bulk: 'Submit expected high and upper',
    bulkConfirm: 'Confirm bulk GO? Expected mid and Expected lower stay for individual review.',
    bulkDone: (n: number) => `Bulk GO applied · ${n} remaining`,
    close: 'Close',
    enlarge: 'Enlarge',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    resetView: 'Reset',
    front: 'Front',
    back: 'Back',
    faceFront: (n: number) => `Front ${n}`,
    faceBack: (n: number) => `Back ${n}`,
    noPins: 'No marks noted',
    pinCount: (n: number, front: number, back: number) => `${n} marks · Front ${front} · Back ${back}`,
    confirmTitle: 'Confirm your decisions',
    goSubmit: 'GO · Submit',
    nogoReturn: 'NO GO · Collect',
    byBand: 'By grade',
    bandCol: 'Grade',
    totalCards: (n: number) => `${n} cards in total`,
    confirmEach: 'Confirm each item to continue',
    proceedSign: 'Continue to sign',
    revise: 'Revise decisions',
    ownership: 'I own these cards and agree to proceed as decided.',
    pickup: 'GO cards will be submitted; NO GO cards may be collected in store within thirty days.',
    pdpo: 'I agree to the handling of personal data under the privacy policy.',
    signTitle: 'Signature',
    signHint: 'Sign inside the box.',
    confirmLock: 'Confirm and submit',
    backToConfirm: 'Confirm',
    confirmed: 'Confirmation complete',
    receiptBody: (go: number, nogo: number) => `${go} GO cards will be submitted; ${nogo} NO GO cards may be collected.`,
    copyReceipt: 'Copy message',
    openWhatsapp: 'Notify the store via WhatsApp',
    goList: 'GO',
    nogoList: 'NO GO',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    legendMinor: 'Faint',
    legendNoticeable: 'Visible',
    legendMajor: 'Pronounced',
    pinLegend: 'Mark colour indicates severity',
    sheetCounts: (go: number, not: number, pend: number) => `GO ${go} · NO GO ${not} · Pending ${pend}`,
    decidedCount: (done: number, total: number) => `Decided ${done}/${total}`,
    reviseThis: 'Revise this card',
    backToList: 'Return to list',
    showAll: (n: number) => `Show all ${n}`,
    detail: 'Card list',
    payTitle: 'Payment',
    payUpload: 'Upload receipt',
    payChoose: 'Choose image',
    payAlbum: 'From album',
    payReplace: 'Replace',
    payRemove: 'Remove',
    payNeedReceipt: 'Upload a receipt to submit',
    paySubmit: 'Submit receipt',
    payPending: 'Awaiting store review',
    payNone: 'No payment required',
    payNote: 'Reference',
    payCopied: 'Copied',
    payNeedImage: 'Choose an image to continue.',
    payUploaded: 'Uploaded',
    payCopy: 'Copy',
    paySteps: 'Payment steps',
    payStepBank: 'Complete the transfer in your banking app.',
    payStepNote: (code: string) => `Use ${code} as the payment reference.`,
    payStepUpload: 'Save a screenshot and upload it below.',
    receipt: (_code: string, _go: number, _nogo: number, goCards: number[] = [], nogoCards: number[] = []) =>
      `Hello, I have confirmed my preliminary assessment. GO: cards ${goCards.join(', ') || '—'}; NO GO: cards ${nogoCards.join(', ') || '—'}. Thank you.`,
    errors: {
      generic: 'This could not be completed. Try again.',
      verify: 'Verification failed. Try again.',
      submitted: 'This assessment has already been submitted.',
      reload: 'This assessment was updated. Reload the page.',
    },
  },
} as const;

export function customerCopy(zh: boolean) {
  return zh ? CUSTOMER_COPY.zh : CUSTOMER_COPY.en;
}

export function customerErrorMessage(raw: string, zh: boolean): string {
  const copy = customerCopy(zh).errors;
  const text = raw.toLowerCase();
  if (text.includes('already submitted')) return copy.submitted;
  if (text.includes('updated') || text.includes('reload')) return copy.reload;
  if (text.includes('verif') || text.includes('unauthorized') || text.includes('human')) return copy.verify;
  return zh ? copy.generic : raw || copy.generic;
}

export { ZH_OVERALL_ISSUE, ZH_PIN_LABEL, ZH_SEVERITY };
export type { PregradePinSeverity, CustomerBand };
export { customerBand, bandLabel, decisionForBand };
