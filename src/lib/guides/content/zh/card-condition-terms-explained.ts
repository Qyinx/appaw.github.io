import type { GuideContent } from '../../types';

const guide: GuideContent = {
  slug: 'card-condition-terms-explained',
  title: '卡況術語解說：NM、LP、MP 是甚麼意思',
  badge: '收藏指南',
  lead:
    'Near mint、lightly played、moderately played——品相術語聽起來精確，但賣家應用方式各異，也沒有單一標準規管所有平台。標籤是提問的起點，不能取代你親自查看邊角、邊緣、表面與置中。本指南說明每個術語通常的意思，以及分歧藏在哪裡。',
  metaDescription:
    '卡況術語 NM、LP、MP、HP 與 damaged 解說：每個術語通常的意思、賣家之間的差異，以及親自檢查邊角、邊緣、表面與置中的方法。',
  published: '2026-12-22',
  updated: '2026-12-22',
  readTime: '6 分鐘',
  heroSpecs: [
    { label: 'NM', value: 'Near mint——最多輕微磨損' },
    { label: 'LP', value: 'Lightly played——可見輕度磨損' },
    { label: 'MP / HP', value: '中度至重度使用磨損' },
    { label: '黃金法則', value: '按相片判斷，不按標籤' },
  ],
  sections: [
    {
      id: 'the-terms',
      title: '每個術語通常的意思',
      paragraphs: [
        'Near mint（NM）通常指卡片乍看如剛拆包，近看最多只有輕微磨損——或許一點邊緣白邊或淡淡表面痕跡。它不代表完美，也不保證送評會得到某個等級；評級同時衡量置中（centering）與印刷質素，這些都是品相標籤忽略的。',
        'Lightly played（LP）承認可見但輕度的磨損：輕微邊緣白邊、少量邊角磨損或不搶眼的小表面刮痕。Moderately played（MP）是明顯磨損——更多白邊、刮痕或輕微彎曲——而 heavily played（HP）與 damaged 則涵蓋摺痕、嚴重磨損、水漬或書寫。確切界線按遊戲、年代與賣家而異。',
      ],
      table: {
        headers: ['術語', '通常意思', '要留意'],
        rows: [
          ['NM——near mint', '近看最多輕微磨損', '置中與印刷線不在涵蓋範圍'],
          ['LP——lightly played', '輕度邊緣／邊角磨損、小刮痕', '賣家容忍多少白邊'],
          ['MP——moderately played', '明顯磨損、刮痕、輕微彎曲', '瑕疵是否影響圖案'],
          ['HP / damaged', '摺痕、嚴重磨損、水漬或書寫', '結構損傷與外觀磨損之別'],
        ],
      },
    },
    {
      id: 'sellers-differ',
      title: '為何同一標籤意思不同',
      paragraphs: [
        '店舖、平台與個別賣家之間，並沒有普遍執行的品相標準。有些嚴格評級、保守描述以避免退貨；有些則寬鬆使用 near mint，泛指任何沒有明顯損傷的卡。舊卡再加一層變數：對數十年卡片的期望，與上月剛拆的卡不同，誠實的賣家會明言。',
        '這正是[網上購買裸卡](/zh/guides/buying-raw-cards-online/)的檢查比標題縮寫更重要的原因。兩個上架都可以寫 NM，而相片顯示的卡片品相明顯不同——而相片才是你真正付錢購買的證據。',
      ],
    },
    {
      id: 'check-yourself',
      title: '親自檢查品相：四個要看的位置',
      paragraphs: [
        '有系統地查看卡片。先看邊角：尖銳還是變軟，有否白邊或凹痕。再看邊緣，尤其背面，白邊在深色邊框上最早顯現。然後在斜光下看表面：刮痕、印刷線、凹痕與閃卡磨損。最後看正反兩面的雙軸置中——置中良好的卡與偏心的卡，可以共用同一品相標籤，而送評潛力相差甚遠。',
        '置中量度方法見[寵物小精靈（寶可夢）卡置中指南](/zh/guides/pokemon-card-centering-guide/)，[卡套與硬卡夾指南](/zh/guides/card-sleeves-and-toploaders-guide/)則說明如何避免好卡在存放中變差。品相不是購買時定死的；處理方式決定它能否保持。',
      ],
    },
    {
      id: 'condition-and-grading',
      title: '品相標籤與評級是兩種判斷',
      paragraphs: [
        '裸卡（raw card）品相標籤描述磨損；鑑定公司判斷整張卡，包括置中、印刷質素與放大鏡下的表面。因此標示 NM 的卡仍可能達不到最高等級，而[PSA 9 與 PSA 10 的價格差距](/zh/guides/psa-9-vs-psa-10-price-gap/)，不應在購買裸卡時預先假設。',
        '按眼前卡片的實際品相，以合理的價格購買。如其後評級理想，那是額外收穫；如你的出價只在假設最高等級時才成立，品相標籤便被要求承載它無法提供的確定性。',
      ],
    },
  ],
  faq: [
    {
      q: '卡片上架的 NM 是甚麼意思？',
      a: 'Near mint：卡片乍看如剛拆包，近看最多輕微磨損。它不代表完美，也不保證任何等級，因為評級同時衡量置中與印刷質素。',
    },
    {
      q: 'LP 與 MP 有甚麼分別？',
      a: 'Lightly played 指可見但輕度的磨損——輕微白邊、少量邊角磨損、小刮痕。Moderately played 是明顯磨損，更多白邊、刮痕或輕微彎曲。確切界線按賣家而異，所以要按相片判斷。',
    },
    {
      q: 'Near mint 的卡仍可能低於最高等級嗎？',
      a: '可以。品相標籤描述磨損，而評級同時判斷置中、印刷質素與放大鏡下的表面。置中弱的 NM 卡，即使邊角邊緣乾淨，也可能錯失最高等級。',
    },
    {
      q: '應如何檢查裸卡品相？',
      a: '邊角看磨損與凹痕，背面邊緣看白邊，斜光下看表面刮痕與印刷線，正反雙軸看置中。把四項與賣家標籤對照，而非信任標籤。',
    },
  ],
  cta: {
    title: '送評前想先檢查卡片？',
    body: 'Appaw Store 提供 PSA 代送評級服務，於銅鑼灣 POKU 面交收卡，包括在批次處理前初步檢視置中、邊角與表面狀況。POKU 負責場地與收款，Appaw 負責提交與後續跟進。',
    primary: { label: 'PSA 代送評級', href: '/zh/business/psa-grading/' },
    secondary: { label: '網上購買裸卡', href: '/zh/guides/buying-raw-cards-online/' },
  },
  relatedSlugs: ['buying-raw-cards-online', 'raw-vs-graded-cards', 'pokemon-card-centering-guide', 'psa-9-vs-psa-10-price-gap'],
};

export default guide;
