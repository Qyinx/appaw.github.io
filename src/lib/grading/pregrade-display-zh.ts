import type {
  PregradeLevel,
  PregradePinSeverity,
  PregradeStatus,
} from '@/lib/grading/pregrade-types';

export const ZH_PIN_LABEL: Record<string, string> = {
  'White spot / edge': '白邊／白點',
  Scratch: '刮痕',
  'Stain / print': '污漬／印刷污點',
  Dent: '凹痕',
  Crease: '摺痕',
  'Print line': '印刷線',
  'Corner wear': '角位磨損',
};

export const ZH_SEVERITY: Record<PregradePinSeverity, string> = {
  minor: '輕微',
  noticeable: '明顯',
  major: '嚴重',
};

export const ZH_SEVERITY_HINT: Record<PregradePinSeverity, string> = {
  minor: '輕微 · M',
  noticeable: '明顯 · N',
  major: '嚴重 · J',
};

export const ZH_LEVEL: Record<PregradeLevel, string> = {
  high_potential: '品相極佳・高分潛力',
  good_condition: '品相良好・適合送評',
  noticeable_flaw: '有明顯瑕疵・謹慎考慮',
  not_recommended: '不建議送評',
};

export const ZH_LEVEL_SHORT: Record<PregradeLevel, string> = {
  high_potential: '品相極佳',
  good_condition: '品相良好',
  noticeable_flaw: '有明顯瑕疵',
  not_recommended: '不建議送評',
};

export const ZH_OVERALL_ISSUE: Record<string, string> = {
  'Centering off': '置中偏差',
  'Slight bend': '輕微彎曲',
  'Aged / yellowed surface': '泛黃老化',
  'Rough cut': '切邊粗糙',
};

export const ZH_STATUS: Record<PregradeStatus, string> = {
  received: '已收卡',
  in_grading: '評級中',
  awaiting_customer: '等待客人確認',
  confirmed: '已確認・待轉單',
  converted: '已轉正式送評',
  cancelled: '已取消',
};

export const ZH = {
  back: '← 返回',
  graded: (n: number, total: number) => `已評級 ${n}/${total}`,
  card: (n: number) => `第 ${n} 張`,
  ungraded: '未評級',
  convert: '轉正式送評',
  convertInIntake: '喺 New Intake 揀批次、入卡名同費用，再轉正式送評',
  publish: '發佈客人連結',
  publishRemain: (n: number) => `發佈客人連結 · 尚餘 ${n} 張`,
  customerLink: '客人連結',
  more: '⋯',
  intake: '收卡資料',
  photos: '相片',
  handedAppaw: '標記已交 Appaw',
  stillAtShop: '標記仍在店',
  cancelReturn: '取消並退回',
  cancelReturnConfirm: '取消並退回後，全部卡改為待取回，客人連結會失效。之後仍可還原上一階段。確定繼續？',
  restoreStage: '還原上一階段',
  restoreStageConfirm: '還原會回到取消前的階段，並清除取消後的取卡標記。若客人已取卡，請先確認卡已交回。確定繼續？',
  confirmContinue: '確定繼續',
  confirmBack: '返回',
  restoredNeedReissue: '已還原。客人連結已失效，請重新發出連結。',
  restored: '已還原上一階段。',
  pickupBadge: (n: number) => `待取 ${n}`,
  jumpUngraded: (n: number) => `跳到第 ${n} 張：尚未評級`,
  convertNeedPublish: '請先發佈',
  convertWaitCustomer: '等待客人確認',
  convertDone: '已轉正式送評',
  convertNoGo: '沒有客人確認送評的卡牌',
  convertCancelled: '已取消',
  convertConfirm: '轉正式送評會建立訂單，無法復原。確定繼續？',
  reissueConfirm: '重新發出連結後，舊連結會失效。確定繼續？',
  unpublishConfirm: '取消發佈後即可修改評級，但現有客人連結將會失效。改完後須重新發佈，並傳送新連結予客人。確定繼續？',
  editGrades: '修改評級',
  lockedAwaiting: '已發佈予客人，評級已鎖定。如需修改，請先取消發佈；改完後須重新發佈並傳送新連結。',
  lockedConfirmed: '客人已確認送評決定，評級已鎖定，不能再修改，以免與客人簽署的決定不符。',
  lockedConverted: '已轉正式送評並建立訂單，評級已鎖定，不能再修改。',
  lockedCancelled: '此單已取消，評級已鎖定。如需修改，請先在「⋯」選單還原上一階段。',
  unpublishedEdit: '已取消發佈，現可修改評級。改完後請重新發佈客人連結。',
  copyLink: '複製',
  reissue: '重新發出連結',
  unpublish: '取消發佈',
  publishedAt: '發佈時間',
  close: '關閉',
  messagePreview: '訊息預覽',
  whatsappSend: 'WhatsApp 傳送',
  whatsappNoPhone: '未有客人電話',
  whatsappLangZh: '中文',
  whatsappLangEn: 'English',
  whatsappSent: (time: string, langLabel: string) => `已於 ${time} 以 WhatsApp 傳送（${langLabel}）`,
  front: '正面',
  backSide: '背面',
  prev: '上一張',
  next: '下一張',
  zoom: '縮放',
  resetView: '重設視圖',
  locatedFlaws: '定位瑕疵',
  clickHint: '撳相落點，再揀標籤。Shift+撳重複上一標籤。',
  repeatLast: '重複上一標籤',
  grade: '送評建議',
  wholeIssues: '整卡問題',
  note: '備註',
  optionalNote: '備註（可選）',
  pinsOnCard: '本卡標記',
  noPins: '本卡尚未有標記。',
  unlabelled: '未標籤',
  done: '完成',
  delete: '刪除',
  saved: '已儲存',
  saving: '儲存中…',
  unsaved: '未儲存',
  name: '姓名',
  phone: '電話',
  dropoffCount: '交卡數量',
  saveIntake: '儲存收卡資料',
  uploadPhotos: '上載相片',
  importDrive: '由 Drive 匯入',
  resumeDrive: '繼續 Drive 匯入',
  driveFolder: 'Drive 資料夾',
  savePhotos: '儲存相片',
  working: '處理中…',
  empty: '空白',
  noPhoto: '沒有相片',
  noPhotosYet: '尚未有相片。',
  needPhotos: '請上載每張卡的正面及背面相片，先可開始評級。張數會喺儲存相片後計算。',
  markPicked: '標記已取',
  undoPickup: '取消已取',
  pickedUp: '已取',
  waitingPickup: '待取',
  missingId: '缺少預評級編號。',
  loading: '載入中…',
  publishedCopy: '已發佈。請即複製客人連結。',
  reissued: '已重新發出連結。舊連結已失效。',
  convertedOrder: (orderId: number, batch: string) => `已轉正式送評，訂單 ${orderId}，批次 ${batch}。`,
  phoneInvalid: '請輸入 8 位香港手提電話，或連國家區號的國際號碼，例如 +86 138 0013 8000。',
  pasteDrive: '請貼上公開的 Google Drive 資料夾連結。',
  driveCount: (listed: number, expected: number) =>
    `Drive 資料夾有 ${listed} 張相片。此交卡需要 ${expected} 張（先正面後背面）。`,
  driveEvenCount: (listed: number) =>
    `Drive 資料夾有 ${listed} 張相片。需要雙數，先正面後背面，最多 160 張。`,
  needPhotoPairs: '請上載每張卡的正面及背面相片。',
  tooManyCards: '一次最多 80 張卡。',
  cardNeedsPhotos: (n: number) => `第 ${n} 張仍欠正面及背面相片。`,
  addedPhotos: (n: number) => `已加入 ${n} 張相片。`,
  listingDrive: '正在列出 Drive 資料夾…',
  skippingSaved: (i: number, total: number) => `略過已儲存相片 ${i} / ${total}…`,
  cachedDrive: (i: number, total: number) => `使用本機 Drive 相片 ${i} / ${total}…`,
  downloadingDrive: (i: number, total: number) => `下載 Drive 相片 ${i} / ${total}…`,
  driveReady: (downloaded: number, cached: number, skipped: number) =>
    `Drive 就緒：下載 ${downloaded}、本機 ${cached}、略過 ${skipped}。`,
  driveResumeHint: '請按「繼續 Drive 匯入」。已下載相片仍留在此裝置。',
  skippingSavedCard: (i: number, total: number) => `略過已儲存第 ${i} 張 / ${total}…`,
  uploadingCard: (i: number, total: number) => `正在上載第 ${i} 張 / ${total}…`,
  savedCards: (uploaded: number, skipped: number) =>
    `已儲存 ${uploaded} 張，略過 ${skipped} 張已匯入。`,
  savePhotosResume: '已儲存的卡仍在伺服器。請再次儲存相片以繼續。',
  photosHeading: (n: number) => `相片 · ${n} 張卡，先正面後背面`,
  photosHeadingUnknown: '相片 · 上載後計數，先正面後背面',
  photoOrderHint: '次序為正面、背面、正面、背面。只接受公開 Drive 資料夾。下載失敗會重試，續傳會略過已快取或已儲存相片。',
  dropHint: '把相片拖放到此、匯入 Drive 資料夾，或上載相片。第一張是第 1 張正面。',
  alreadySaved: (n: number) => `已儲存 ${n} 張。`,
  savedPending: (saved: number, total: number, pending: number, expected: number) =>
    `已儲存 ${saved} / ${total} · 待上載 ${pending} / ${expected}`,
  savedPendingUnknown: (saved: number, pending: number) =>
    `已儲存 ${saved} 張 · 待上載 ${pending} 張相片。儲存後以相片對數計張數。`,
  changeStatus: '更改狀態',
  changeStatusConfirm: (from: string, to: string) =>
    `將狀態由「${from}」改為「${to}」。評級鎖定同客人連結可能改變。轉正式送評唔會建立訂單。確定繼續？`,
  statusChanged: '已更改狀態。',
  cardName: (n: number) => `第 ${n} 張名稱`,
  totalCost: '總費用（港幣）',
  batch: '批次',
  convertGo: '轉正式送評',
  custodyAppaw: 'Appaw',
  custodyShop: '店舖',
  returnCard: '退回',
  noReturnWaiting: '暫無待取卡牌',
} as const;

export function zhPinLabel(label: string): string {
  if (!label) return ZH.unlabelled;
  return ZH_PIN_LABEL[label] || label;
}

export function zhSeverity(id: PregradePinSeverity): string {
  return ZH_SEVERITY[id];
}

export function zhLevel(id: PregradeLevel): string {
  return ZH_LEVEL[id];
}

export function zhLevelShort(id: PregradeLevel): string {
  return ZH_LEVEL_SHORT[id];
}

export function zhOverallIssue(issue: string): string {
  return ZH_OVERALL_ISSUE[issue] || issue;
}

export function zhStatus(status: PregradeStatus): string {
  return ZH_STATUS[status];
}

export function photosDrawerClosedKey(recordId: string): string {
  return `pregrade-photos-drawer-closed:${recordId}`;
}
