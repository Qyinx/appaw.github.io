export type FlatCatsLocale = 'en' | 'zh';
export type FlatCatsMode = 'tracking' | 'peeking' | 'sleep' | 'error' | 'lookaway';

export function flatCatsStatusLabel(
  locale: FlatCatsLocale,
  mode: FlatCatsMode,
  opts: { toyEnabled: boolean; inStage: boolean },
): string {
  if (locale === 'zh') {
    switch (mode) {
      case 'tracking':
        return opts.toyEnabled && opts.inStage
          ? '🧶 Play Time：純色貓貓鎖定毛線球中！'
          : '🐾 狀態：日常觀察中（靜止 8 秒會進入打瞌睡）';
      case 'peeking':
        return '👀 狀態：伸長頸偷睇打字＆伸爪拍字！';
      case 'sleep':
        return '💤 Idle Sleep Mode：打瞌睡吹鼻涕泡中（郁動即驚醒）';
      case 'error':
        return '😾 狀態：密碼錯誤！飛機耳＋哈氣炸毛';
      case 'lookaway':
        return '🙈 狀態：前排雙爪遮眼，後排黑貓＆緬因貓望天吹口哨';
      default: {
        const _exhaustive: never = mode;
        return _exhaustive;
      }
    }
  }

  switch (mode) {
    case 'tracking':
      return opts.toyEnabled && opts.inStage
        ? '🧶 Play Time — cats locked on yarn!'
        : '🐾 Watching (idle 8s → nap)';
    case 'peeking':
      return '👀 Peeking at typing + paw taps';
    case 'sleep':
      return '💤 Idle sleep — move to wake';
    case 'error':
      return '😾 Wrong password — airplane ears + hiss';
    case 'lookaway':
      return '🙈 Front paws cover eyes; back cats look away';
    default: {
      const _exhaustive: never = mode;
      return _exhaustive;
    }
  }
}

export function flatCatsToyChipLabel(locale: FlatCatsLocale, enabled: boolean): string {
  if (locale === 'zh') {
    return enabled ? '🧶 逗貓毛球：開' : '🧶 逗貓毛球：關';
  }
  return enabled ? '🧶 Yarn toy: on' : '🧶 Yarn toy: off';
}
