import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'hong-kong-tcg-grading-guide',
  title: '香港 TCG 卡牌送評：POKU PSA 代送評級流程',
  badge: '香港',
  lead:
    '香港 TCG 收藏家如欲將寵物小精靈（寶可夢）、One Piece、Magic: The Gathering 或運動卡交 PSA 鑑定，可於營業時間內直接前往銅鑼灣 POKU 當面辦理，無須預約。卡片收妥後會作預評。服務費由 HKD 350 起（Value Bulk），於 POKU 現場支付；若有調整，由 Appaw Store 確認最終金額。憑登記的電話號碼及參考編號，可於網上查看批次現有進度。',
  metaDescription:
    '香港 TCG 送交 PSA 評級指南：銅鑼灣 POKU 當面辦理，服務費 HKD 350 起，接受寵物小精靈（寶可夢）、One Piece、MTG 及運動卡裸卡或套袋卡。附面交流程、批次進度查詢、十四日取件期限與加價處理說明。不接受郵寄，須當面交收；各方案收費以交卡當時價目表為準。',
  published: '2026-07-13',
  updated: '2026-12-24',
  readTime: '9 分鐘',
  heroImage: '/images/background/psa-grading-standards.png',
  heroSpecs: [
    {
      label: '交收地點',
      value:
        '銅鑼灣謝斐道 522 號 1/F（POKU，前稱 138 Arena）。POKU 為合作場地，負責場務；送評及取件均須當面辦理，不接受郵寄',
    },
    {
      label: '服務費',
      value:
        '服務費由 HKD 350 起（Value Bulk），由 POKU 現場收取；若有調整，由 Appaw Store 確認最終金額。完整價目見 PSA 代送評級頁面',
    },
    {
      label: '進度查詢',
      value:
        '於 Appaw PSA 代送評級進度查詢頁面輸入登記的電話號碼及參考編號，方可查看批次現有進度',
    },
    {
      label: '接受卡牌',
      value: '寵物小精靈（寶可夢） TCG、One Piece、MTG 及運動卡之裸卡（raw card）或套袋卡',
    },
  ],
  sections: [
    {
      id: 'who-this-is-for',
      title: '誰適合香港 TCG 送評',
      paragraphs: [
        '本流程專為欲將寵物小精靈（寶可夢） TCG、One Piece、Magic: The Gathering 或運動卡送交 PSA 評級的香港收藏家而設。顧客無須自行處理跨境郵寄，亦無須直接與 PSA 協調批次。可於營業時間內直接親臨 POKU 當面辦理，無須預約，即由 Appaw Store 整理批次並轉送 PSA。',
        '服務接受裸卡或已套袋卡牌。前往 POKU 前，藏家可先運用免費 [卡牌置中工具](/zh/tools/card-centering/) 核對邊距，作為自行篩選。卡片收妥後，Appaw 會作預評，並協助確認 PSA 服務方案、申報價值、套袋整理與開立書面清單。其後每批進度均可於 Appaw 網站查看，無須依賴口頭查詢。',
        '若尚未決定應自行前往尖沙咀 PSA 香港收件中心，或交由本地面交代送，可先參閱 [香港 PSA 送評：官方收件中心還是本地代送？](/zh/guides/psa-hk-submission-center-vs-proxy/)。本頁則說明選擇面交後的具體步驟。',
      ],
      bridge:
        '確立送評的需要後，下一步是釐清合作場地 POKU 與 Appaw Store 的職責分工。',
    },
    {
      id: 'service-roles',
      title: 'POKU 與 Appaw 各自負責什麼',
      paragraphs: [
        'Appaw Store Limited 以 Appaw Store 名義，提供 PSA 代送評級及與顧客的後續跟進。具體工作包括現場點收、收妥後預評、基本表面清潔、核對清單、分配參考編號、按方案合併批次轉送 PSA、維護線上進度時間軸，以及發出取件通知與處理加價聯絡。收妥後的預評及任何分數討論，僅供參考，並不構成對 PSA 10 或其他結果的承諾。最終評級由 PSA 決定。',
        'POKU 為指定合作場地，負責場務及收費。送評及最終取回鑑定卡，均須親臨 POKU 當面辦理，不設郵寄收發。顧客可於營業時間內直接前往該場地，無須預約；Appaw 完成點收後再作預評。服務費用由 POKU 收取。基於雙方的服務安排，Appaw Store 可調整最終應付金額；若有調整，由 Appaw Store 確認金額，再由 POKU 收取。鑑定卡由 PSA 交還後，由 Appaw Store 保管，並於發出取件通知後，安排於 POKU 交還。',
      ],
      bridge:
        '釐清權責劃分後，以下為顧客前往 POKU 辦理 PSA 代送評級的具體步驟。',
    },
    {
      id: 'drop-off-flow',
      title: '面交提交流程',
      paragraphs: [
        '辦理送評的第一步，是於營業時間內直接前往銅鑼灣 POKU 交卡，無須預約，並攜帶待送評的卡牌。運送途中請使用卡套或硬卡夾保護，以免途中刮傷。卡片收妥後，Appaw 會作預評，核對置中、邊角及表面狀況，並可作基本表面清潔。該預評僅供參考，最終分數仍由 PSA 決定。',
        '完成預評後，Appaw 會協助確認 PSA 服務方案與申報價值，整理套袋與書面清單，並依服務方案分配參考編號及開立收據。服務方案僅以 PSA 代送評級頁面公布的價目表為準，包括 Value Bulk、Value、Standard、Priority、Express、Super Express、Premier 及 Reholder。費用由 POKU 現場收取；若有調整，由 Appaw Store 確認最終金額。收費及最高申報價值限制，以交卡當時價目表所列為準，詳見 [PSA 代送評級](/zh/business/psa-grading/) 頁面。',
        '收件封批後，Appaw 會將卡牌合併轉送至 PSA，由 PSA 進行研究、評分、封裝與品質控制。各階段動態會同步至 Appaw [PSA 代送評級進度查詢](/zh/business/psa-grading/track/) 頁面。顧客須同時輸入登記的電話號碼及參考編號，方可查看批次現有進度。',
      ],
      bridge:
        '掌握面交步驟後，顧客在前往 POKU 前亦可自行先做預先檢視，以減少不必要的送評開支。',
    },
    {
      id: 'before-you-submit',
      title: '送評前，可自行檢查以提高分數機會',
      paragraphs: [
        'PSA 評級的評分維度包括置中、邊角、邊緣及表面。前往 POKU 前，藏家可先利用免費 [卡牌置中工具](/zh/tools/card-centering/)，對照 [PSA 10 置中要求](/zh/guides/psa-10-centering-requirements/)：正面 55/45 或更佳、背面 75/25 或更佳。自 2025 年起，PSA 將 Gem Mint 正面置中標準由 60/40 收緊至 55/45；現代 TCG 邊框較窄，預先核對邊距，有助判斷該卡是否值得支付送評費用。',
        '除置中外，藏家亦可於強光下檢查卡面有無壓痕、印刷線或邊角泛白。若想判斷這張卡本身是否值得送評，可參閱 [哪些卡值得送交 PSA 評級](/zh/guides/which-cards-worth-psa-grading/) 的判斷原則；送評與加裝保護殼的先後步驟，則見 [裸卡到受保護鑑定卡](/zh/guides/grade-or-protect-first/)。卡片在 POKU 收妥後，Appaw 仍會完成點收與預評；該檢視並不保證 PSA 給予的分數。',
      ],
      specs: [
        { label: 'PSA 10 正面（2025 年起）', value: '55/45 或更佳' },
        { label: 'PSA 10 背面', value: '75/25 或更佳' },
      ],
      bridge:
        '批次送交 PSA 後，顧客可憑專屬參考編號查看批次現有進度。',
    },
    {
      id: 'tracking-and-pickup',
      title: '查看批次現有進度與返港取件',
      paragraphs: [
        '在 PSA 評級期間，顧客可隨時於 Appaw [PSA 代送評級進度查詢](/zh/business/psa-grading/track/) 頁面輸入電話號碼與參考編號，查看最新動態。進度時間軸中，「卡牌已於 POKU 登記」代表本地收件完成；「已提交至 PSA」代表 Appaw 已轉送批次；其後評級階段由 PSA 官方數據同步；顯示「可於 POKU 取件」則代表鑑定卡已交還。',
        'PSA 交還的鑑定卡由 Appaw Store 保管。十四日取件期限，由 Appaw Store 開始以 WhatsApp 或電郵通知顧客可以取件當日起計，並非單純以 PSA 交還日期起算。',
        '顧客請於發出通知日起十四日內，前往 POKU 當面取回。取件時，Appaw 會核對參考編號、卡牌清單及評級結果，確認無誤後完成交接。若顧客於上述十四日內仍未取回，該批卡片將視作已被放棄：Appaw Store 會發出放棄取回通知，已繳費用不予退還。',
        '若卡片評級後的市值或分數超出所選方案的最高申報價值，PSA 可能發出加價。顧客有兩項選擇。其一，於取件時向 POKU 補繳原方案與較高方案之間的差額；若涉及調整，則由 Appaw Store 確認最終金額。其二，在取件期限內聲明放棄該卡。詳細說明可參閱 [PSA 代送評級](/zh/business/psa-grading/) 頁面及服務條款。',
      ],
      bridge:
        '順利取回鑑定卡後，核對證書並加裝外層保護殼，是保存鑑定卡狀態的最後一步。',
    },
    {
      id: 'after-grading',
      title: '取回鑑定卡後的核對與保護',
      paragraphs: [
        '接獲鑑定卡後，建議先前往 [PSA 證書查詢](https://www.psacard.com/cert) 網頁，核對實物標籤上的證書編號與官方資料庫是否完全吻合。確認無誤後，若計劃用於展示、交易轉售或外出攜帶，可考慮加裝 [磁吸防紫外線鑑定卡保護殼](/zh/products/psa-protectors/)。鑑定公司封裝的壓克力材質在日常接觸中容易刮花，外層保護殼可減少磨損，並延長標籤可讀性。',
        '香港室內相對濕度經常高達 70–80%，鑑定卡長期未加保護殼而開架展示，容易導致標籤起霧或鑑定公司封裝老化。使用具備紫外線阻隔功能的鑑定卡保護殼，配合穩定的防潮收納環境，方能在展示與保存之間取得平衡。詳細保養指引可參考 [鑑定卡防紫外線指南](/zh/guides/uv-protection-graded-cards/) 與 [如何選擇 35PT 鑑定卡保護殼](/zh/guides/choose-35pt-slab-protector/)。',
        '若手上的高分鑑定卡外殼受損，或想評估爭取更高分數是否合適，可進一步了解 [PSA 升分策略](/zh/guides/psa-review-vs-crack/) 的可行性與風險。對多數藏家而言，取件後完成官方證書核對並加裝外層保護殼，已足以應付日常展示與轉售需要。',
      ],
    },
  ],
  faq: [
    {
      q: 'POKU 與 Appaw 分別負責什麼？',
      a: 'Appaw Store 提供 PSA 代送評級及後續跟進，包括點收、收妥後預評、基本表面清潔、核對清單、分配參考編號、轉送 PSA、進度查詢及取件通知。POKU 為合作場地，負責場務及收費。送評及取件均須親臨 POKU 當面辦理，不接受郵寄。',
    },
    {
      q: 'PSA 代送評級服務費由多少起？',
      a: '服務費由 HKD 350 起（Value Bulk），由 POKU 現場收取；若有調整，由 Appaw Store 確認最終金額。公布方案為 Value Bulk、Value、Standard、Priority、Express、Super Express、Premier 及 Reholder，各方案服務費與最高申報價值不同，收費以交卡當時價目表為準。',
    },
    {
      q: '如何查看批次現有進度？',
      a: '於 Appaw PSA 代送評級進度查詢頁面輸入登記的電話號碼及參考編號，兩者缺一不可。若一次提交多個 PSA 服務方案，每個方案有獨立的參考編號，可用相同電話號碼分別查看各批現有進度。',
    },
    {
      q: '送評前是否要先量度置中？',
      a: '建議但非必須。PSA 10 要求正面 55/45、背面 75/25 或更佳；有時間可先以免費卡牌置中工具自行核對。卡片收妥後 Appaw 會完成點收與預評，並可作基本表面清潔。該檢視僅供參考，並不構成對 PSA 分數的承諾。',
    },
    {
      q: '鑑定卡返港後如何取件？遇加價又如何處理？',
      a: 'PSA 交還的鑑定卡由 Appaw Store 保管，十四日取件期限由 WhatsApp 或電郵通知發出當日起計；逾期未取視作放棄，已繳費用不予退還。若 PSA 發出加價，可於取件時向 POKU 補繳方案差額，或於取件期限內聲明放棄該卡。',
    },
  ],
  midCta: {
    afterSectionId: 'before-you-submit',
    title: '有時間？可先核對置中',
    body: '免費置中工具可對照 PSA 10 邊距門檻。自行檢查有助判斷該卡是否值得支付送評費用。若已取回鑑定卡，歡迎選購外層鑑定卡保護殼。',
    primary: { label: '免費置中工具', href: '/zh/tools/card-centering/' },
    secondary: { label: 'PSA 代送評級', href: '/zh/business/psa-grading/' },
  },
  cta: {
    title: '香港 PSA 代送評級',
    body: '可於營業時間內直接前往 POKU 當面辦理送評，無須預約。卡片收妥後會作預評。POKU 負責場務及收費；Appaw Store 負責 PSA 代送評級及跟進，並可調整最終應付金額。憑登記的電話號碼及參考編號，可於 Appaw 查看每批現有進度。鑑定卡由 PSA 交還後，由 Appaw Store 保管；十四日取件期限由發出 WhatsApp 或電郵通知當日起計，於 POKU 取回。',
    primary: { label: 'PSA 代送評級', href: '/zh/business/psa-grading/' },
    secondary: { label: '免費置中工具', href: '/zh/tools/card-centering/' },
  },
  relatedSlugs: [
    'which-cards-worth-psa-grading',
    'psa-hk-submission-center-vs-proxy',
    'psa-grading-standards',
    'psa-10-centering-requirements',
    'grade-or-protect-first',
    'choose-35pt-slab-protector',
  ],
  sources: [
    {
      label: 'PSA 鑑定服務',
      href: 'https://www.psacard.com/services',
    },
    {
      label: 'PSA 鑑定標準（Gem Mint 置中與品相）',
      href: 'https://www.psacard.com/gradingstandards',
    },
    {
      label: 'Appaw PSA 代送評級',
      href: 'https://appaw.store/zh/business/psa-grading/',
    },
  ],
};

export default guide;
