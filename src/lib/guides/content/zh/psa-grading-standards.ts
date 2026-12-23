import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'psa-grading-standards',
  title: 'PSA 10 評級標準拆解：置中 55/45 門檻與現場初步評估',
  badge: '鑑定規格',
  lead:
    'PSA 10 的官方置中門檻為正面 55/45、背面 75/25。只要正面超出該比例，即使四角銳利，通常亦會降至 PSA 9。本文說明 1 至 10 分評分標準、Qualifier（OC、ST、PD）扣分代碼，以及 PSA 10 相對 PSA 9 的價格溢價。香港藏家如欲送評，可於營業時間內直接前往銅鑼灣 POKU 當面辦理。',
  metaDescription:
    'PSA 評級標準拆解：1 至 10 分各級要求、Gem Mint 置中門檻正面 55/45 背面 75/25、Qualifier 扣分代碼（OC、ST、PD）詳解、PSA 10 與 PSA 9 的溢價差距，送評前必讀。香港藏家可直接到銅鑼灣 POKU 當面提交，附官方來源連結。',
  published: '2026-06-18',
  updated: '2026-10-20',
  readTime: '14 分鐘',
  heroImage: '/images/background/psa-10-centering-requirements.png',
  heroSpecs: [
    { label: 'PSA 10 正面', value: '55/45 或更佳' },
    { label: 'PSA 10 背面', value: '75/25 或更佳' },
    { label: 'Qualifier', value: 'OC · ST · PD · OF · MK · MC' },
    { label: '累計認證', value: '6500 萬件以上（PSA 官網）' },
  ],
  sections: [
    {
      id: 'what-is-psa',
      title: 'PSA 評級是什麼',
      paragraphs: [
        'PSA（Professional Sports Authenticator）為全球主要第三方卡牌鑑定機構之一。據 [PSA 官網 About 頁](https://www.psacard.com/info/about-psa) 所示，自 1991 年成立以來累計認證逾 6500 萬件藏品。此為官方案件宣傳數字，非即時統計。',
        '對收藏家與投資者而言，PSA 評級是買賣雙方共用的品相語言：數字越高，代表四角、邊緣、表面與置中越接近出廠狀態。',
      ],
      bulletGroups: [
        {
          label: '延伸閱讀',
          items: [
            {
              label: 'PSA 公司簡介（6500 萬件認證數字出處）',
              text: '[psacard.com/info/about-psa](https://www.psacard.com/info/about-psa)',
            },
            {
              label: 'PSA 官方評級標準',
              text: '[psacard.com/gradingstandards](https://www.psacard.com/gradingstandards)',
            },
            {
              label: 'PSA 10 置中門檻',
              text: '本站 [PSA 10 置中標準](/zh/guides/psa-10-centering-requirements/)',
            },
          ],
        },
      ],
    },
    {
      id: 'grade-scale',
      title: 'PSA 官方 1–10 評分標準',
      paragraphs: [
        'PSA 以以下五項綜合評分，1 分為品相極差，10 分 Gem Mint 為量表最高一級。下表為各等級官方狀態與核心外觀要求。',
      ],
      bulletGroups: [
        {
          label: '評分維度',
          items: [
            { label: '四角（Corners）', text: '尖銳度與磨損程度。' },
            { label: '邊緣（Edges）', text: '泛白、缺口與磨損。' },
            { label: '表面（Surface）', text: '刮痕、污漬、印刷瑕疵。' },
            { label: '置中（Centering）', text: '正背面影像對稱比例。' },
            { label: '印刷（Print）', text: '清晰度、色準與出廠缺陷。' },
          ],
        },
      ],
      table: {
        headers: ['分數 / 代碼', '鑑定狀態', '核心外觀要求'],
        rows: [
          [
            'PSA 10 (GM-MT)',
            'Gem Mint',
            '四角銳利、無污漬、印刷光澤佳；放大鏡下僅極微小瑕疵。正面置中 ≤55/45，背面 ≤75/25。',
          ],
          [
            'PSA 9 (MINT)',
            'Mint',
            '品相極佳，僅有非常微小且不明顯的出廠瑕疵或輕微對稱偏差。',
          ],
          [
            'PSA 8 (NM-MT)',
            'Near Mint-Mint',
            '視覺優異；仔細檢查可見微小角落磨損或輕微印刷瑕疵。',
          ],
          [
            'PSA 7 (NM)',
            'Near Mint',
            '表面可能有輕微磨損、邊緣泛白或微弱蠟痕，主體仍完好。',
          ],
          [
            'PSA 6 (EX-MT)',
            'Excellent-Mint',
            '瑕疵較明顯，如輕微表面刮痕或邊緣磨損。',
          ],
          [
            'PSA 5 (EX)',
            'Excellent',
            '角落略圓、光澤減退，或帶輕微印刷線。',
          ],
          [
            'PSA 4 (VG-EX)',
            'Very Good-Excellent',
            '磨損更明顯，可能有輕度折痕或表面污漬。',
          ],
          [
            'PSA 3 (VG)',
            'Very Good',
            '明顯折痕或擦傷，四角顯著磨損與變圓。',
          ],
          [
            'PSA 2 (GOOD)',
            'Good',
            '邊緣與表面嚴重磨損，光澤消失，帶較深折痕。',
          ],
          [
            'PSA 1.5 / 1 (FR/PR)',
            'Fair / Poor',
            '嚴重髒污、撕裂、塗鴉、人為破壞或受潮折損。',
          ],
        ],
      },
    },
    {
      id: 'qualifiers',
      title: 'PSA Qualifier 扣分標籤',
      paragraphs: [
        '部分卡片整體品相達到特定分數，但若存在單一重大瑕疵，評級員會加上 Qualifier（修飾標籤），例如標示為「PSA 8 OC」。在二手市場中，收藏家普遍偏好 NQ（No Qualifier，無限定標籤）評級，因為單一分數能更直觀地反映整體品相。',
      ],
      bulletGroups: [
        {
          label: '常見 Qualifier',
          items: [
            {
              label: 'OC（Off-Center）',
              text: '影像嚴重偏離中心，未達該分數應有的對稱比例。',
            },
            {
              label: 'ST（Staining）',
              text: '表面或背面有明顯污垢、液體殘留或包裝蠟油污染。',
            },
            {
              label: 'PD（Print Defect）',
              text: '原廠印刷瑕疵，如嚴重油墨污點、印刷線或暈染。',
            },
            {
              label: 'OF（Out of Focus）',
              text: '圖案印刷模糊、重影或焦距不準。',
            },
            {
              label: 'MK（Marks）',
              text: '人為標記：簽名、塗字，或以彩筆塗黑掩蓋白邊。',
            },
            {
              label: 'MC（Miscut）',
              text: '裁切嚴重失誤，邊緣不平或殘留相鄰卡片圖案。',
            },
            {
              label: 'NQ（No Qualifier）',
              text: '無上述標記，分數即最終品相解讀。',
            },
          ],
        },
      ],
      bridge: '熟悉量表等級與扣分標籤後，以下透過國際公開拍賣的指標紀錄，呈現最高等級品相在二手市場的溢價。',
    },
    {
      id: 'record-sales',
      title: 'PSA 10 高價成交紀錄',
      paragraphs: [
        'PSA 10 Gem Mint 在拍賣市場偶見極高成交。以下僅摘要說明高稀缺標本的溢價現象，細節見文末來源。',
      ],
      bulletGroups: [
        {
          label: '公開成交紀錄（摘要）',
          items: [
            {
              label: '高稀缺 PSA 10 指標成交',
              text: '公開紀錄中，極稀缺的 PSA 10（例如插畫家皮卡超、Alpha 黑蓮花、早期錦標賽銀卡皮卡超等）曾見數十萬至數百萬美元成交；一般熱門卡 PSA 10 相對 PSA 9 亦可有明顯溢價，惟個案差異極大，不宜直接外推。詳見文末來源連結。',
            },
          ],
        },
      ],
      callout:
        '高價案例多為全球僅數張的 PSA 10。一般熱門卡 PSA 10 與 PSA 9 的溢價差距仍可能達數倍，送評前建議先用量度工具篩選，見 [裸卡（raw card）到受保護鑑定卡：送評後加裝保護殼](/zh/guides/grade-or-protect-first/)。',
    },
    {
      id: 'bottom-line',
      title: '結語：分數與鑑定費用',
      paragraphs: [
        'PSA 1–10 評分標準與 Qualifier 修飾標籤是全球 TCG 交易市場的共通語言。在正式送評前，對照官方等級表與置中門檻進行預先篩選，有助減少不必要的鑑定開支。購入高價鑑定卡時，亦建議於官方資料庫查驗編號，核對紀錄與實物是否一致。',
      ],
      bulletGroups: [
        {
          label: '下一步',
          items: [
            {
              label: '指南索引',
              text: '參閱更多 [收藏指南索引](/zh/guides/)，了解鑑定卡保護與送評的相關步驟。',
            },
            {
              label: '香港代送評級',
              text: '可親臨銅鑼灣合作場地 POKU 當面辦理送評。POKU 負責場務及收費；Appaw Store 負責點收、初步檢視及代送評級跟進。詳見 [PSA 代送評級](/zh/business/psa-grading/)。',
            },
            {
              label: '置中篩選',
              text: '送評前歡迎使用 [免費置中計算器](/zh/tools/card-centering/) 比對正背面邊距。到達 POKU 後，Appaw 亦會作現場目視初步檢視；該檢視僅供參考，並不預測或保證 PSA 給予的分數。',
            },
          ],
        },
      ],
    },
  ],
  faq: [
    {
      q: '拍賣前應該先送 PSA 評級嗎？',
      a: '視品相與經濟性而定。若預期買家重視第三方品相證明，送評或有助成交；若裸卡明顯不足 PSA 8，或市值接近甚至低於鑑定費用，宜先核算再決定。',
    },
    {
      q: '低分稀有卡還有市場價值嗎？',
      a: '有。在部分稀缺卡款上，稀有度可重於品相；低分標本仍可能有買家，惟成交價通常遠低於高分。',
    },
    {
      q: 'PSA 鑑定費用如何計算？',
      a: '香港 PSA 代送評級的公布方案為 Value Bulk、Value、Standard、Priority、Express、Super Express、Premier 及 Reholder，收費及最高申報價值以交卡當時價目表為準，詳見 PSA 代送評級頁面。費用由 POKU 收取；若有調整，由 Appaw Store 確認最終金額。PSA 官方價目與週期亦可查 psacard.com/services。',
    },
    {
      q: '收到評級後如何驗證鑑定公司封裝真偽？',
      a: '每張 PSA 卡標籤印有認證編號。至 psacard.com/cert 輸入編號，核對照片、等級與卡片資訊是否與實物一致。亦可配合 UV 黑光燈、標籤世代與外殼觸感一併核對。',
    },
    {
      q: '覺得分數被評低，可以重新鑑定嗎？',
      a: '可以提交 Regrade（重新評級），卡片再次進入評級流程。請留意結果可能升分、維持或降分。',
    },
  ],
  midCta: {
    afterSectionId: 'qualifiers',
    title: '支付鑑定費用前：先測量置中，再查驗封裝',
    body: '歡迎上傳裸卡或賣家照片，比對 PSA 10 門檻；購入鑑定卡時，亦可核對證書與外殼。',
    primary: { label: '免費置中計算器', href: '/zh/tools/card-centering/' },
    secondary: { label: 'PSA 鑑定公司封裝真偽驗證指南', href: '/zh/guides/identify-fake-psa-slabs/' },
  },
  cta: {
    title: '送評前先測量邊距',
    body: '歡迎上傳照片，比對正背面置中是否符合 PSA 10 的 55/45 門檻，再決定是否支付鑑定費用。香港藏家如欲送評，可於營業時間內直接前往銅鑼灣 POKU 當面辦理。POKU 負責場務及收費；Appaw Store 負責 PSA 代送評級及跟進。現場初步檢視僅供參考，最終分數由 PSA 決定。',
    primary: { label: '免費置中計算器', href: '/zh/tools/card-centering/' },
    secondary: { label: 'PSA 代送評級', href: '/zh/business/psa-grading/' },
  },
  relatedSlugs: [
    'which-cards-worth-psa-grading',
    'psa-10-centering-requirements',
    'grade-or-protect-first',
    'identify-fake-psa-slabs',
    'psa-review-vs-crack',
  ],
  sources: [
    {
      label: 'PSA, About PSA（1991 年起累計認證逾 6500 萬件）',
      href: 'https://www.psacard.com/info/about-psa',
    },
    {
      label: 'PSA, 評級標準',
      href: 'https://www.psacard.com/gradingstandards',
    },
    {
      label: 'Cullen of Surrey, PSA Grading Standards（參考）',
      href: 'https://cullensofsurrey.co.uk/blog/psa-grading-standards',
    },
    {
      label: 'Guinness World Records, Logan Paul Pikachu Illustrator 交易',
      href: 'https://www.guinnessworldrecords.com/news/2022/4/logan-paul-owns-5-275-million-pokemon-card-after-record-breaking-trade-697189',
    },
    {
      label: 'Polygon, Alpha Black Lotus PSA 10 拍賣',
      href: 'https://www.polygon.com/23644519/magic-the-gathering-black-lotus-auction-price-2023/',
    },
    {
      label: 'The Gamer, 銀卡皮卡超 44.4 萬美元成交',
      href: 'https://www.thegamer.com/pikachu-silver-trophy-card-444000-dollars-trading-card-game-second-highest-sale/',
    },
  ],
};

export default guide;
