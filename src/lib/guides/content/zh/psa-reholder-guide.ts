import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'psa-reholder-guide',
  title: 'PSA 換殼費用與流程｜會否影響分數',
  badge: '鑑定卡流程',
  lead:
    'PSA Standard Reholder 換殼服務費用為每張 $12.99 美元（截至 2026-10-05，依 PSA 官方網站；較高投保價值級別費用更高），會將刮花或霧化的舊殼更換為全新壓克力外殼與標籤，同時保留原有分數與認證編號。換殼並非絕對零風險：若 PSA 在轉移過程中發現卡片出現新損傷或退色，有權將分數調低。',
  metaDescription:
    'PSA Reholder 換殼費用 $12.99 美元起，保留原分數與證書編號。附換殼與重新評級的費用、作業時間、降分風險比較表，期望值（EV）1.5 至 2 倍法則、免費 CRC 標籤修正教學，以及香港經銅鑼灣 POKU 送評的方法，由 Appaw Store 併入批次轉送，無須自行跨境寄件。',
  published: '2026-08-09',
  updated: '2026-10-20',
  readTime: '7 分鐘',
  heroImage: '/images/background/psa-10-centering-requirements.png',
  heroSpecs: [
    { label: '標準服務費用', value: '每張 $12.99 美元，不含來回運費（截至 2026-10-05）' },
    { label: '等級與編號', value: '多數情況下完全保留原有分數與認證編號' },
    { label: '重新評估風險', value: '若發現卡片在舊殼內退色或有新損傷，PSA 有權調低分數' },
    { label: '標籤錯誤修正', value: 'PSA 官方登錄錯誤可經 CRC 免費換殼修正' },
  ],
  sections: [
    {
      id: 'what-is-reholder',
      title: 'PSA 換殼服務涵蓋什麼？',
      paragraphs: [
        'PSA 換殼（Reholder）是一項以外觀更新為核心的基礎維護服務。鑑定人員會將卡片從舊外殼取出，重新封裝於最新的原廠壓克力外殼與標籤耗材中，卡片的原有分數、認證編號及歷史紀錄均會完全保留。',
        '適合申請換殼的情境相當單純：外殼只有日常物理磨損，例如表面刮痕、起霧、邊角輕微擦傷，或舊版標籤略為退色，而您完全滿意目前的分數。若希望統一舊版鑑定卡的外殼樣式以提升展示一致性，換殼亦是較穩妥的做法。',
        '敬請留意，$12.99 美元的 Standard 費用並不包含國際來回運費與寄運投保，對香港藏家而言，實際每張成本會隨物流費用上升。將多張需要換殼的卡牌集中於同一批次提交，能有效分攤固定運費。香港藏家亦可於營業時間內直接前往銅鑼灣 [POKU](/zh/business/psa-grading/) 當面辦理：POKU 負責場務及收費，Appaw Store 則將換殼卡牌併入 PSA 代送評級批次轉送，顧客無須自行跨境寄件。經 Appaw 辦理，Reholder 每張 HKD 550 起，現行收費以價目表為準。另請留意，PSA 的 Standard Reholder 級別與 Appaw 的 Standard 送評方案並不相同。另請留意，PSA 香港收件中心現時暫不接受換殼（Reholder）；若要比較官方收件與本地面交，可參閱 [香港 PSA 送評：官方收件中心還是本地代送？](/zh/guides/psa-hk-submission-center-vs-proxy/)。',
      ],
      bridge: '換殼看似單純的外觀修復，但轉移檢查這一關存在邊界條件與風險，付款前值得先了解。',
    },
    {
      id: 'hidden-risks',
      title: '換殼需留意的風險',
      paragraphs: [
        '在換殼過程中，PSA 雖然不會常規性地重新評分，但仍會進行基本檢查：確認外殼與標籤的真偽，以及核實卡片目前狀態與標籤登錄的分數相符。潛在風險正正來自這道檢查。',
        '根據 PSA 服務條款，若鑑定人員發現卡片出現原先未記錄的新損傷，例如長期在殼內晃動導致邊角缺損，或因日照與濕度影響而退色，PSA 有權拒絕單純換殼。在此情況下，PSA 可能直接給定較低分數，甚至將卡片以裸卡（raw card）狀態退回。',
        '嚴重破裂的鑑定公司封裝風險相近，特別是裂痕延伸至卡片本體的情況。PSA 很可能判定該案件不適用於換殼，而轉入全面重新評級流程。在二手市場購入嚴重裂殼的藏家，建議特別留意殼內卡片表面是否已有壓痕損傷。',
      ],
      bridge: '除了物理磨損外，有時申請換殼是為了解決標籤本身的資訊錯誤。',
    },
    {
      id: 'label-corrections',
      title: '標籤登錄錯誤與免費換殼（CRC）',
      paragraphs: [
        '若鑑定卡標籤上的資訊有誤，例如年份錯誤、拼寫錯誤，或遺漏特定變體版本（如漏印「Japanese」或未標示「Tiffany」），您無須支付常規換殼費用。',
        '對於此類官方登錄疏失，藏家可透過 PSA 官網的客戶需求中心（Customer Request Center, CRC）提交 Label Correction 申請。審核通過後，PSA 會提供免費物流標籤，全數承擔來回運費與換殼手續費。',
        '惟需注意一點：若修正過程揭示卡片實為價值較低的版本，例如原先被誤標為 Tiffany 版本而實際僅為 Base 版，PSA 會將標籤向下修正。此類修正往往不受 PSA 分數保證條款（Financial Guarantee of Grade & Authenticity）覆蓋；該保證屬 PSA 官方條款，並非 Appaw Store 提供的保險或賠償。',
      ],
      bridge: '釐清換殼的適用範圍後，接下來的關鍵決策是：您只想修復外殼，還是希望爭取更高分數。',
    },
    {
      id: 'regrade-teaser',
      title: '修復外觀，還是爭取更高分數？',
      paragraphs: [
        '若您滿意目前分數，只希望改善封裝外觀，換殼是成本較低、亦較穩妥的選擇。純粹因為外殼刮花而支付全額費用重新評級，不但沒有額外回報，更會平白引入降分風險。',
        '若目標是爭取更高分數，認為先前分數被低估，換殼便無法滿足需求。此時需要權衡原殼重評（Review）與破殼重送的利弊，詳細分析見 [原殼重評與破殼重送的期望值分析](/zh/guides/psa-review-vs-crack/)。',
        '下表與期望值算式歸納兩條路徑的分野。經驗法則是：只有當升分後的期望值達到現時鑑定卡市值的 1.5 至 2 倍，才值得申請重新評級；否則換殼或保留原殼才是理性選擇。',
        '對於高價值的 PSA 9 藏品，建議先用 [免費置中計算器](/zh/tools/card-centering/) 檢視邊距，再代入上述算式。香港藏家亦可於營業時間內直接前往 POKU，由 Appaw Store 現場初步評估置中比例、表面壓痕與邊角完整度，協助判斷應選擇換殼、原殼重評還是破殼重送，避免付出不必要的鑑定成本。',
      ],
      table: {
        headers: ['評估維度', '換殼（Reholder）', '重新評級（Regrade）'],
        rows: [
          ['服務費用', '$12.99 美元（Standard）', '按申報價值級別收取鑑定費'],
          ['作業時間', '數星期，隨鑑定批次處理', '數星期至數月，視服務級別'],
          ['評級結果', '多數情況下保留原分數', '可能升分、降分或維持'],
          ['證書編號', '保留原有編號', '發放全新編號'],
          ['適用情境', '外殼刮花或破裂，滿意現有分數', '懷疑高分潛力被低估的高價卡'],
        ],
      },
      formula: {
        eyebrow: '是否值得爭取更高分數',
        result: '期望值（EV）',
        terms: [
          { text: 'PSA 10 市值 × 升分機率', hint: '參考近期成交紀錄' },
          { op: '+', text: '現時市值 ×（1 − 機率）', hint: '已包含降分風險' },
          { op: '−', text: '鑑定費用與運費', hint: '無論結果如何均需支付' },
        ],
      },
    },
  ],
  faq: [
    {
      q: 'PSA 換殼（Reholder）的費用是多少？',
      a: 'PSA Standard Reholder 服務基礎費用為每張 $12.99 美元（截至 2026-10-05，依 PSA 官方網站），較高投保價值級別費用更高。此費用並不包含來回國際運費與寄運投保，實際總成本會更高。如經 Appaw 於香港辦理，Reholder 每張 HKD 550 起。',
    },
    {
      q: '換殼會改變我的鑑定分數嗎？',
      a: '在絕大多數情況下，換殼會保留原有分數與認證編號。但若 PSA 檢查時發現卡片在舊殼內已產生新損傷或退色，則有權調低分數。',
    },
    {
      q: '鑑定公司封裝破裂還可以申請換殼嗎？',
      a: '若是輕微邊緣裂痕且未影響卡片，通常可以申請換殼。若裂痕延伸至卡片本體，或外殼已嚴重碎裂，案件很可能被轉為重新評級流程。',
    },
    {
      q: 'PSA 標籤資訊印錯，換殼需要付費嗎？',
      a: '因 PSA 官方疏失導致的標籤錯誤（如打錯年份或漏標變體），可透過線上 CRC 系統申請標籤修正（Label Correction），審核通過後可獲免手續費與免運費的換殼服務。',
    },
    {
      q: '香港可以透過 PSA 代送評級辦理換殼嗎？',
      a: '可以。香港藏家可於營業時間內直接前往銅鑼灣 POKU 當面辦理。POKU 負責場務及收費；Appaw Store 將換殼卡牌併入 PSA 代送評級批次，並於現場檢視外殼破損程度，判斷是否適合單純換殼。詳情見 PSA 代送評級服務頁。',
    },
  ],
  cta: {
    title: '外殼完好便不必換殼',
    body: '如果外殼仍然完好，只是希望爭取更高分數，換殼並非合適工具。重新送評可於營業時間內直接前往銅鑼灣 POKU 面交評估卡況及提交，Appaw Store 會先按卡況說明適合的做法，最終分數仍由 PSA 決定。',
    primary: { label: '前往 POKU 交卡', href: '/zh/business/psa-grading/' },
    secondary: { label: '查看 PSA 鑑定卡保護殼', href: '/zh/products/psa-protectors/' },
  },
  relatedSlugs: ['psa-hk-submission-center-vs-proxy', 'psa-review-vs-crack', 'grade-or-protect-first'],
  sources: [
    {
      label: 'PSA Trading Card Reholder',
      href: 'https://www.psacard.com/services/tradingcardgrading/reholder',
    },
    {
      label: 'PSA Terms and Conditions',
      href: 'https://www.psacard.com/termsandconditions',
    },
  ],
};

export default guide;
