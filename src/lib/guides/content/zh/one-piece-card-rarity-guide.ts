import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'one-piece-card-rarity-guide',
  title: 'One Piece 卡稀有度指南：C、UC、R、SR、SEC 同異圖版點分',
  badge: '收藏指南',
  lead:
    'One Piece 卡的稀有度表面簡單，但一遇上異圖版、SP 或漫畫稀有卡，卡角的代碼便不足以講清整件事。基礎代碼由 C 到 SEC，異圖版本則疊加在這條階梯之上。這篇會講清如何閱讀代碼、辨認不同版本，並避免把稀有度當作價錢牌的常見錯誤。',
  metaDescription:
    'One Piece 卡稀有度解說：C、UC、R、SR、SEC 代碼、Leader 與 promo 卡、異圖版、漫畫稀有卡、SP 與 TR，以及為何稀有度本身不決定價值。',
  published: '2026-12-18',
  updated: '2026-12-18',
  readTime: '7 分鐘',
  heroSpecs: [
    { label: '基礎階梯', value: 'C、UC、R、SR、SEC' },
    { label: '查看位置', value: '右下角，卡號旁邊' },
    { label: '異圖版', value: '同卡號同代碼，不同圖案' },
    { label: '價值規則', value: '稀有度不是價錢；查成交價' },
  ],
  sections: [
    {
      id: 'base-rarity-codes',
      title: '基礎稀有度代碼：由 C 到 SEC',
      paragraphs: [
        '每張 One Piece 卡的稀有度代碼都印在右下角，位於卡號旁邊。主階梯有五級：C 是 Common、UC 是 Uncommon、R 是 Rare、SR 是 Super Rare、SEC 是 Secret Rare。主系列通常有兩款 SEC，編號排在系列最後，所以即使未見到實卡，單看清單也容易辨認。開包或翻閱卡簿時，先看右下角代碼，是最快的初步分類方法。',
        '不過，這條階梯不會告訴你抽中機率。Bandai 沒有公佈這些稀有度的官方機率，所以坊間流傳的 SEC 或異圖版出現率數字，都只是社群估算，並非官方數據，最多只能作粗略參考。代碼說明一張卡在系列中的分類，卻不說明實際存世數量，更不說明它能賣多少錢。',
      ],
      table: {
        headers: ['代碼', '意思', '備註'],
        rows: [
          ['C', 'Common', '每個系列的基礎稀有度'],
          ['UC', 'Uncommon', '高 Common 一級'],
          ['R', 'Rare', '中階稀有度'],
          ['SR', 'Super Rare', '較高稀有度，多為重要角色'],
          ['SEC', 'Secret Rare', '主系列通常兩款，編號排最後'],
          ['L', 'Leader', '卡牌類型，不是稀有度階梯'],
          ['P', 'Promo', '宣傳卡，不在主階梯之內'],
          ['SP', 'Special Card', '舊卡以新圖案再版'],
          ['TR', 'Treasure Rare', 'OP-06 起每主系列一款特殊異圖版'],
        ],
      },
    },
    {
      id: 'leader-and-promo',
      title: 'Leader 與 promo 不是稀有度階梯',
      paragraphs: [
        '有兩個代碼經常令新手混淆，因為它們出現在稀有度代碼的位置。L 代表 Leader 卡，說明的是開局放在桌上的卡牌類型，而不是 C 至 SEC 階梯上的一級。Leader 也有不同圖案的異圖版本，所以一張 L 卡可以是普通抽到的版本，也可以是備受追捧的版本，視乎您手上的是哪一款。只看字母判斷，兩個方向都可能出錯。',
        'P 代表 promo 宣傳卡，透過活動、產品或企劃派發，而非從補充包抽出。Promo 不等於稀少或值錢：有些派發量很大，有些則嚴格限量，單看代碼分辨不出來。無論 L 還是 P，真正重要的是具體哪張卡、哪個圖案版本，以及它的發行背景。由此亦引出疊加在基礎稀有度之上的異圖版本系統。',
      ],
    },
    {
      id: 'parallels-and-manga',
      title: '異圖版與漫畫稀有卡',
      paragraphs: [
        '異圖版（parallel）是同一張卡的另一圖案版本：卡號相同、稀有度代碼相同，但圖案不同，閃面或紋理工藝通常也有分別。由於代碼不變，異圖版 SR 與普通 SR 在文字刊登中看起來一模一樣，除非賣家有說明是哪個版本，因此建議核對照片中的圖案。OP-04 起，多數異圖版的稀有度框上會有星號，容易辨認；早期 OP-01 至 OP-03 沒有星號，只能靠圖案認卡。',
        '這套版本系統的頂端，是收藏家稱為漫畫稀有卡（manga rare）的卡：採用漫畫風格圖案的 super parallel，是遊戲中最具代表性、備受追捧的卡牌之一。「漫畫稀有卡」是社群叫法，並非印在卡上的稀有度代碼，所以卡角不會見到這個字眼。刊登用上這個稱呼時，付款之前建議先按系列清單核對確切卡號與圖案。',
      ],
    },
    {
      id: 'sp-and-tr',
      title: 'SP 與 TR 卡',
      paragraphs: [
        'SP 是 Special Card，即舊卡以新圖案再版。由於原卡本身已經存在，SP 最好理解為一張已知卡牌的全新收藏版本，其吸引力通常來自角色與新插圖，而非玩法上的新意。和異圖版一樣，確切版本最重要，建議核對卡號與圖案，不宜只憑刊登標題所寫的 SP。',
        'TR 是 Treasure Rare。OP-06 起，每個主系列都有一款 TR，即給予單一卡牌的特殊異圖版處理。每系列一款，令 TR 在清單中容易追蹤，但不代表每款 TR 都同樣受歡迎。角色人氣與圖案是否受收藏家喜愛，仍然決定一張 TR 是持續受關注，還是慢慢被遺忘。分類與需求之間的落差，正是最後一節的主題。',
      ],
    },
    {
      id: 'rarity-vs-value',
      title: '稀有度不等於價值：定價與送評',
      paragraphs: [
        '稀有度是分類，不是定價。價值來自角色人氣、圖案、比賽玩家需求、語言版本——日版與英版是分開的市場，應分開研究，正如[日版與英版寵物小精靈（寶可夢）卡送評比較](/zh/guides/japanese-vs-english-pokemon-cards-grading/)所講——以及最重要的一點：實際成交紀錄。一張受歡迎角色的 SR 可以賣得比冷門 SEC 貴，人氣角色的異圖版價格亦可明顯高於普通版。買賣之前，建議查看確切卡牌、版本與語言的近期成交價，不宜以掛牌價作準，因為掛牌只反映賣家的期望。',
        '送評之前，同樣道理適用。稀有度代碼高，本身不足以證明值得付評級費；卡況、可能取得的等級，以及鑑定卡的成交價，才是決定因素，這正是[裸卡（raw card）與鑑定卡](/zh/guides/raw-vs-graded-cards/)背後的邏輯。如果您正考慮送評 One Piece 卡，建議逐張按[One Piece PSA 送評檢查清單](/zh/guides/one-piece-psa-grading-checklist/)檢查。卡角代碼可說明您持有甚麼，成交證據則可反映其價值。',
      ],
    },
  ],
  faq: [
    {
      q: 'One Piece 卡的稀有度印在哪裏？',
      a: '印在右下角，卡號旁邊。基礎代碼是 C（Common）、UC（Uncommon）、R（Rare）、SR（Super Rare）與 SEC（Secret Rare），另外 L 代表 Leader 卡，P 代表 promo 宣傳卡。',
    },
    {
      q: '如何分辨異圖版與普通版？',
      a: '異圖版與普通版卡號和稀有度代碼相同，但圖案與工藝不同。OP-04 起多數異圖版稀有度框上有星號；OP-01 至 OP-03 沒有星號，要直接比較圖案。',
    },
    {
      q: 'SP 與 TR 卡是甚麼？',
      a: 'SP（Special Card）是舊卡以新圖案再版；TR（Treasure Rare）是 OP-06 起每主系列一款的特殊異圖版。兩個標籤本身都不保證高價。',
    },
    {
      q: '稀有度越高，價錢一定越高嗎？',
      a: '不一定。角色人氣、圖案、比賽需求、語言版本與近期成交價決定價值。受歡迎的 SR 可以賣得比冷門 SEC 貴，因此建議查看確切卡牌與版本的成交價。',
    },
  ],
  cta: {
    title: '在香港需要 PSA 代送評級？',
    body: 'Appaw Store 提供 PSA 代送評級服務，於銅鑼灣 POKU 面交評估卡況及提交，包括在批次處理前初步檢視置中、邊角與表面狀況。POKU 負責場地與收款支援，Appaw 負責提交與後續跟進。',
    primary: { label: 'PSA 代送評級', href: '/zh/business/psa-grading/' },
    secondary: { label: '香港 TCG 鑑定指南', href: '/zh/guides/hong-kong-tcg-grading-guide/' },
  },
  relatedSlugs: ['one-piece-psa-grading-checklist', 'japanese-vs-english-pokemon-cards-grading', 'raw-vs-graded-cards', 'mega-hyper-rare-gold-card-deterioration'],
};

export default guide;
