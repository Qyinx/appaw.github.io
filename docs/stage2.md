# 鑑定卡工作系統升級規格書 (PRD & Technical Spec)

> **給 AI 開發助手的執行指令**：
> 請完整閱讀本規格書，並嚴格依照「第 7 節：分階段開發執行計畫」逐步實作。**每次僅執行一個 Phase**，完成後列出修改檔案清單與驗證方式，等待人工確認通過後再進入下一個 Phase。

---

## 1. 專案背景與技術環境（使用前請先填寫）

### 1.1 現有系統核心功能（升級期間必須維持運作）
1. 建立每月的 Batch Submission（批次送評）。
2. 錄入卡片與管理卡片順序（Card Sequence）。
3. 客戶可透過系統追蹤卡片進度。

### 1.2 技術棧與專案資訊
* **前端框架**：Next.js 16（本 repo `appaw-store`）
* **後端 / API**：Cloudflare Worker（`appaw.store.backend`）— grading ops 路由 `/grading/*`
* **資料庫 / ORM**：Cloudflare D1（SQLite）— 手寫 SQL，無 Prisma
* **現有認證機制**：鑑定後台 = 單密碼 SHA-256 + `X-Ops-Key` JWT（`POST /grading/auth`）；收藏市集 = Auth0（與鑑定 RBAC 分離）
* **現有核心資料表（鑑定）**：`grading_partners`（店鋪）、`grading_submissions`（批次）、`grading_customers`、`grading_customer_order`、`grading_submission_items`（卡片價錢 = `total_cost` HKD 整數）
* **現有客戶追蹤路由**：`/business/psa-grading/track`、`/zh/business/psa-grading/track`（API：`POST /grading/lookup*`）
* **規格表名對照（Phase 1）**：`stores`→`grading_partners`；`users`→`grading_ops_users`（勿用 Auth0 `users`）；`user_store_assignments`→`grading_ops_user_partners`；`batches`→`grading_submissions`；`cards.price`→`grading_submission_items.total_cost`；`batch_customer_payments`→由 order 下卡片加總（不另建金額表）；`audit_logs`→`grading_audit_logs`

---

## 2. 系統升級目標與開發紅線 (Guardrails)

本次升級目標是導入**多角色權限控制（RBAC）**與**多店鋪／據點資料隔離（Store Scoping）**，並補齊**鑑定記價**與**客戶繳費追蹤**流程。

### 開發紅線（不可違反）
1. **後端強制驗證權限**：所有角色檢查與店鋪資料隔離必須在 API Middleware、Server Action 或資料庫 RLS 層強制執行，不可僅靠前端隱藏按鈕。
2. **向後相容與資料無損**：資料庫 Migration 必須保留現有 Batch、卡片順序與客戶追蹤資料；既有資料應自動歸屬至一個預設的「總店／歷史資料據點（Default Store）」。
3. **財務與狀態異動留痕**：凡涉及「卡片價錢修改」、「繳費狀態變更」與「帳號權限異動」，必須寫入操作日誌（Audit Log）記錄操作者與時間。
4. **最小權限與敏感資料保護**：客戶端進度查詢 API 必須明確過濾回傳欄位（Whitelist），避免意外洩漏內部備註、其他客戶資料或未授權公開的成本／價錢欄位。

---

## 3. 商業邏輯預設與待確認選項（請依實際營運勾選）

以下預設值為常見實務做法，送交 AI 開發前可依實際流程調整 `[x]`：

* **鑑定者（Grader）的店鋪範圍**：
  * [x] 預設：僅能存取全權管理者指派給他的店鋪之 Batch（支援指派多間店鋪，或由管理者勾選「全域權限」）。
  * [ ] 替代：所有鑑定者預設皆可存取全部店鋪的 Batch。
* **客戶繳費狀態顆粒度**：
  * [x] 預設：三段式（`unpaid` 未繳費 / `partial` 部分繳費 / `paid` 已繳費），支援紀錄已付金額與備註。
  * [ ] 替代：兩段式（`unpaid` 未繳費 / `paid` 已繳費）。
* **價錢的修改權限**：
  * [x] 預設：由鑑定者（與全權管理者）填寫與修改；店鋪管理者僅可檢視金額與核對收款，不可任意改價。
  * [ ] 替代：店鋪管理者亦可修改所屬店鋪的卡片價錢。
* **客戶端追蹤頁是否顯示金額與繳費狀態**：
  * [x] 預設：僅顯示卡片進度，不顯示價錢（或僅顯示「已繳費／待繳費」狀態提示）。
  * [ ] 替代：顯示該客戶本人的卡片金額與繳費狀態。

---

## 4. 角色權限矩陣 (RBAC & 資料隔離)

| 功能模組 / 操作 | 全權管理者 (`super_admin`) | 鑑定者 (`grader`) | 店鋪管理者 (`store_manager`) | 客戶 (`customer`) |
| :--- | :---: | :---: | :---: | :---: |
| **店鋪／據點管理**（新增、編輯、停用） | ✅ 全部 | ❌ | ❌ | ❌ |
| **用戶帳號管理**（建立、停用、改角色、指派店鋪） | ✅ 全部 | ❌ | ❌ | ❌ |
| **建立每月 Batch Submission** | ✅ 任意店鋪 | ❌ | ✅ 僅限所屬店鋪 | ❌ |
| **檢視 Batch 列表與詳情** | ✅ 全部 | ✅ 授權範圍內 | ✅ 僅限所屬店鋪 | ❌ |
| **入卡與調整卡片順序** | ✅ 全部 | ✅ 授權範圍內 | 👁️ 唯讀（視需求開放） | ❌ |
| **錄入／修改卡片價錢** | ✅ 全部 | ✅ 授權範圍內 | 👁️ 唯讀（依第 3 節設定） | ❌ |
| **檢視與更新客戶繳費狀態** | ✅ 全部 | ✅ 授權範圍內（卡 paid／received；儀表板仍以未繳清單為主） | ✅ 僅限所屬店鋪 | 依第 3 節設定 |
| **追蹤卡片鑑定進度** | ✅ 全部 | ✅ 授權範圍內 | ✅ 僅限所屬店鋪 | ✅ 僅限本人單號 |
| **檢視操作日誌 (Audit Log)** | ✅ 全部 | ❌ | 👁️ 僅限所屬店鋪繳費紀錄 | ❌ |

---

## 5. 資料庫結構設計 (Schema Blueprint)

> 註：實際欄位型別（如 UUID vs Auto-increment ID、Decimal 精度）請依專案現有資料庫與 ORM 規範調整；金額建議統一使用 `DECIMAL(10, 2)` 或整數最小幣別單位，避免浮點數誤差。

### 5.1 新增資料表

#### 1. `stores`（店鋪／管理據點）
| 欄位 | 型別 | 說明 |
| :--- | :--- | :--- |
| `id` | PK | 店鋪唯一識別碼 |
| `name` | VARCHAR | 店鋪名稱（例如：旺角店、銅鑼灣店、線上收件部） |
| `code` | VARCHAR (Unique) | 店鋪代號（例如：`MK`, `CWB`，可用於 Batch 編號前綴） |
| `is_active` | BOOLEAN | 是否啟用（預設 `true`） |
| `created_at` / `updated_at` | TIMESTAMP | 建立與更新時間 |

#### 2. `users`（後台用戶帳號）
| 欄位 | 型別 | 說明 |
| :--- | :--- | :--- |
| `id` | PK | 用戶唯一識別碼 |
| `email` / `username` | VARCHAR (Unique) | 登入帳號 |
| `password_hash` | VARCHAR | 加密後的密碼（bcrypt / argon2 或交由既有 Auth 處理） |
| `display_name` | VARCHAR | 顯示名稱 |
| `role` | ENUM | `super_admin` \| `grader` \| `store_manager` |
| `is_active` | BOOLEAN | 帳號狀態（停用後立即失效，禁止登入與 API 存取） |
| `created_by` | FK (`users.id`, Nullable) | 建立此帳號的管理者 |
| `created_at` / `updated_at` | TIMESTAMP | 建立與更新時間 |

#### 3. `user_store_assignments`（用戶與店鋪多對多關聯）
* 允許一位店鋪管理者或鑑定者同時負責多間店鋪；`super_admin` 預設擁有所有店鋪權限，不強制寫入此表。

| 欄位 | 型別 | 說明 |
| :--- | :--- | :--- |
| `user_id` | FK (`users.id`) | 複合主鍵 / 索引 |
| `store_id` | FK (`stores.id`) | 複合主鍵 / 索引 |
| `assigned_at` | TIMESTAMP | 指派時間 |

#### 4. `batch_customer_payments`（Batch 內各客戶的繳費紀錄）
* 若現有系統已有 `orders` / `submissions`（代表某客戶在某 Batch 中的送評單），可直接將以下欄位擴充至該表；若現有系統為 `batch -> cards` 扁平結構，則建立此表以「Batch + 客戶」為單位進行對帳。

| 欄位 | 型別 | 說明 |
| :--- | :--- | :--- |
| `id` | PK | 紀錄 ID |
| `batch_id` | FK (`batches.id`) | 所屬 Batch |
| `customer_id` | FK (`customers.id`) | 所屬客戶（與 `batch_id` 設為複合唯一鍵） |
| `total_amount` | DECIMAL(10, 2) | 應繳總金額（由該客戶在此 Batch 所有卡片之 `price` 自動彙算） |
| `paid_amount` | DECIMAL(10, 2) | 已繳金額（預設 `0`） |
| `payment_status` | ENUM | `unpaid` \| `partial` \| `paid` |
| `payment_method` | VARCHAR (Nullable) | 付款方式（例如：FPS / Cash / PayMe / Card） |
| `paid_at` | TIMESTAMP (Nullable) | 確認收款時間 |
| `payment_note` | TEXT (Nullable) | 收款備註或單據參考號 |
| `updated_by` | FK (`users.id`) | 最後更新繳費狀態的用戶 |
| `updated_at` | TIMESTAMP | 最後更新時間 |

#### 5. `audit_logs`（關鍵操作日誌）
| 欄位 | 型別 | 說明 |
| :--- | :--- | :--- |
| `id` | PK | 日誌 ID |
| `actor_id` | FK (`users.id`) | 執行操作者 |
| `action` | VARCHAR | 動作代號（例如：`CARD_PRICE_UPDATED`, `PAYMENT_STATUS_CHANGED`, `USER_ROLE_CHANGED`） |
| `target_type` | VARCHAR | 異動實體（`user`, `batch`, `card`, `payment`） |
| `target_id` | VARCHAR | 異動實體 ID |
| `before_data` | JSONB (Nullable) | 修改前關鍵欄位快照 |
| `after_data` | JSONB (Nullable) | 修改後關鍵欄位快照 |
| `created_at` | TIMESTAMP | 操作時間 |

### 5.2 現有資料表擴充（Migration 需求）

1. **`batches` 表新增欄位**：
   * `store_id` (FK -> `stores.id`)：標記該 Batch 屬於哪間店鋪。
   * `created_by` (FK -> `users.id`)：標記建立者。
   * *舊資料相容策略*：Migration 時自動建立一筆 `Default Store`，將既有 `batches` 的 `store_id` 全部回填後，再套用 `NOT NULL` 約束。
2. **`cards` 表新增欄位**：
   * `price` (DECIMAL(10, 2), Default `0` 或 Nullable)：該張卡片的鑑定收費／價錢。
   * `currency` (VARCHAR, Default `'HKD'`，可依實際幣別調整)。
   * `graded_by` / `updated_by` (FK -> `users.id`, Nullable)：最後錄入或修改此卡資料的鑑定者。
   * `updated_at` (TIMESTAMP)。

---

## 6. 核心功能規格與驗收標準 (Functional Requirements)

### 6.1 認證與權限控制層 (Auth & RBAC)
* **功能要求**：
  * 提供登入、登出、取得當前用戶資訊（含 `role` 與 `assigned_store_ids`）API。
  * 實作統一的權限檢查輔助函式：`requireRole([...])` 與 `assertStoreAccess(user, storeId)`。
  * 被停用（`is_active = false`）的帳號在下次請求時立即回傳 `403 Forbidden`。
* **驗收標準**：
  * 未登入用戶呼叫任何後台 API 回傳 `401`。
  * `grader` 呼叫「建立 Batch」API 時，後端必須回傳 `403`（繳費欄位 `isPaid`／`receivedCost` 允許 grader）。
  * `store_manager` 嘗試存取非自己所屬店鋪的 Batch 或客戶繳費資料時，後端必須回傳 `403` 或 `404`。

### 6.2 全權管理者模組 (`super_admin`)
* **全域儀表板**：
  * 可檢視所有店鋪的 Batch 進度、卡片總數、應收總額與未繳費客戶清單，並可按「店鋪」、「月份」、「繳費狀態」篩選。
* **店鋪管理**：
  * 新增、編輯、啟用／停用店鋪資料。
* **用戶與權限指派**：
  * 建立新後台帳號（指定角色與初始密碼／邀請連結）。
  * 修改現有用戶的角色（`super_admin` / `grader` / `store_manager`）。
  * 多選指派該用戶可管理的店鋪（`user_store_assignments`）。
  * 停用帳號（防呆規則：禁止停用或降級系統中最後一位活躍的 `super_admin`）。

### 6.3 鑑定者模組 (`grader`)
* **跨 Batch 入卡作業**：
  * 在工作台檢視授權範圍內的所有開放中 Batch（顯示店鋪名稱、月份、目前卡數）。
  * 選擇目標 Batch 後，維持現有的卡片錄入與卡片順序（Sequence）管理體驗，支援快速連續入卡與拖曳／輸入調整順序。
* **價錢記錄與彙算**：
  * 在每張卡片錄入表單與列表中新增「價錢（Price）」欄位，支援單張輸入及批次設定同一收費等級（Tier）價錢。
  * 每次新增、修改或刪除卡片價錢時，系統應自動重算對應客戶在該 Batch 的 `total_amount`（並同步檢核若 `paid_amount < total_amount`，是否需要提醒或更新繳費狀態）。
  * 價錢變更時自動寫入 `audit_logs`。

### 6.4 店鋪管理者模組 (`store_manager`)
* **建立所屬店鋪 Batch**：
  * 建立每月 Batch Submission 時，若該管理者僅負責單一店鋪則自動鎖定該 `store_id`；若負責多間店鋪則提供下拉選單（僅列出其被指派的店鋪）。
* **客戶繳費管理列表**：
  * 在 Batch 詳情頁提供「客戶繳費總覽」分頁，按客戶分組顯示：客戶名稱／聯絡方式、送評卡數、應繳總額（由卡片價錢加總）、已繳金額、繳費狀態、最後更新時間。
  * 提供快速篩選器（全部 / 未繳費 / 部分繳費 / 已繳費）與關鍵字搜尋。
  * 點擊客戶可更新繳費狀態、填寫實收金額、付款方式與備註，送出後記錄 `updated_by` 與寫入 `audit_logs`。

### 6.5 客戶追蹤端相容性 (`customer`)
* 原有的客戶進度查詢流程、URL 與查詢碼維持完全相容。
* 回傳給客戶端的 DTO（Data Transfer Object）必須明確挑選公開欄位，確保不會意外回傳內部 `audit_logs`、其他客戶資料或後台管理者備註。

---

## 7. 分階段開發執行計畫 (Cursor 逐步實作清單)

請按以下順序執行，每個 Phase 結束後停下來讓我測試與確認：

### Phase 1：現況盤點與資料庫 Migration
- [ ] 掃描現有程式碼結構與資料庫 Schema，輸出受影響的檔案清單。
- [ ] 建立資料庫 Migration：新增 `stores`、`users`、`user_store_assignments`、`batch_customer_payments`、`audit_logs`，並擴充 `batches` 與 `cards`。
- [ ] 建立 Seed Script：初始化一間 `Default Store`（承接既有 Batch 資料）與一組初始 `super_admin` 帳號。
- [ ] 驗證現有客戶追蹤頁與既有資料在 Migration 後完全正常。

### Phase 2：認證系統與後端 RBAC / 店鋪隔離層
- [x] 實作後台登入／登出與 Session/Token 驗證機制。
- [x] 實作後端權限中介層（`requireRole`、`assertStoreAccess`）與 Audit Log 寫入工具函式。
- [x] 將現有 Batch 與卡片 API 補上權限與 `store_id` 過濾邏輯。
- [x] 確認客戶追蹤端 API 僅暴露允許公開的欄位。

### Phase 3：全權管理者後台 (`super_admin`)
- [x] 實作店鋪 CRUD API 與管理介面。
- [x] 實作用戶帳號管理 API 與介面（建立帳號、指派角色、多選指派店鋪、停用帳號）。
- [x] 實作依角色動態顯示的後台側邊欄導覽（Navigation）。
- [x] 實作全域總覽與關鍵 Audit Log 檢視頁面。

### Phase 4：鑑定者作業介面 (`grader`)
- [x] 實作授權範圍內的 Batch 切換與卡片列表 API。
- [x] 在現有入卡與卡片順序功能中整合 `price` 欄位與價錢驗證邏輯。
- [x] 實作「卡片價錢異動 -> 自動重算 `batch_customer_payments.total_amount`」的交易式更新（Database Transaction），並寫入 Audit Log。
  - 註：無獨立 `batch_customer_payments` 表；應繳／已收由 order 下 `grading_submission_items` 加總推導；價錢異動寫入 `grading_audit_logs`。前端僅隱藏／唯讀非授權欄位，權限由後端 `PRICE_WRITE_ROLES` 強制。

### Phase 5：店鋪管理者作業介面 (`store_manager`)
- [x] 更新建立 Batch 表單與 API，強制校驗並綁定所屬 `store_id`。
- [x] 實作 Batch 內的「客戶繳費管理列表」API 與前端頁面（含狀態篩選、搜尋、彙總統計：總應收／已收／未收）。
- [x] 實作標記繳費狀態、實收金額、付款方式與備註功能，並寫入 Audit Log。
  - 註：繳費狀態由卡片 rollup 推導（`unpaid|partial|paid`）；order 層可寫 `payment_method` / `payment_note` / `paid_at`（`PAYMENT_WRITE_ROLES`）。單店 manager 建立 Batch 時鎖定 partner。

### Phase 6：安全性與回歸測試 (Regression & Security Checklist)
- [x] **權限越權測試**：驗證 `grader` 無法呼叫建立 Batch / 改繳費 API；驗證 `store_manager` 無法讀取或修改其他店鋪資料。
- [x] **對帳一致性測試**：驗證鑑定者新增／修改／刪除卡片價錢後，店鋪管理者看到的客戶應繳總金額即時一致；且若客戶原本「已繳費」但鑑定者事後加價，介面能標示差額提醒補款。
- [ ] **回歸測試**：驗證原有「每月建立 Batch」、「卡片順序錄入」與「客戶追蹤進度」三大核心流程無任何破壞。
  - 自動化：`appaw.store.backend` → `tests/unit/gradingRbac.test.mjs`；前端 UI flags → `src/lib/grading/ops-capabilities.test.ts`。手動回歸仍建議跑一次。


  ---

## 8. 進階維護規格：Audit Log 180 天保留機制

### Phase 7：Audit Log 自動清理與保留政策 (Retention Policy)

#### 7.1 保留規則與設定
* **保留天數**：最長保留 **180 天**（建議抽成環境變數 `AUDIT_LOG_RETENTION_DAYS`，預設值 `180`，方便日後調整）。
* **清理基準**：以 `audit_logs.created_at` 為準，每日自動刪除早於「當前時間減去 180 天」的紀錄。
* **資料影響範圍**：僅清理 `audit_logs` 操作歷史表，**嚴禁連動刪除** `batches`、`cards` 或 `batch_customer_payments` 等業務與財務紀錄。

#### 7.2 資料庫效能優化
- [x] 檢查 `audit_logs` 資料表，確保 `created_at` 欄位已建立索引（`idx_audit_logs_created_at`），避免資料量成長後每日刪除造成全表掃描與鎖表。
  - 實作：`grading_audit_logs` + `idx_grading_audit_logs_created_at`（已存在於 schema／RBAC migration）。
- [x] 若單次過期資料量較大，刪除邏輯應採**分批刪除**（例如每次刪除 1,000 筆直至清完），避免長時間佔用資料庫連線。

#### 7.3 排程實作（請依專案目前架構擇一最適方案）
- [x] 採 **方案 C 對應**：Cloudflare Workers Cron（`0 19 * * *` UTC = 03:00 HKT）+ `POST /grading/ops/cleanup-audit-logs`（`Authorization: Bearer <CRON_SECRET>`）。
  - 不採 A（非 Postgres）／B（API 不在 Next／Vercel）。
  - 變數：`AUDIT_LOG_RETENTION_DAYS`（預設 180）、`CRON_SECRET`（手動觸發）。
  - 另擴 audit 寫入：`BATCH_CREATED`／`BATCH_UPDATED`／`BATCH_DELETED`／`CARD_CREATED`／`CARD_DELETED`。

#### 7.4 後台介面與監控提示
- [x] 在全權管理者（`super_admin`）的 Audit Log 檢視頁面頂部加上提示文案：「系統僅保留最近 180 天內的操作日誌，逾期紀錄將於每日自動清理。」
- [x] 清理任務執行完成後，於伺服器日誌（Server Log）輸出執行時間、刪除筆數與執行耗時，方便追蹤排程是否正常運作。

#### 7.5 驗收測試清單
- [x] **邊界測試**：手動插入兩筆測試日誌（一筆 `created_at` 為 181 天前，一筆為 179 天前），觸發清理邏輯後，確認 181 天前的紀錄已被刪除，179 天前的紀錄完整保留。
  - 自動化：`tests/unit/cleanupAuditLogs.test.mjs`
- [x] **安全性測試**：不帶 `CRON_SECRET` 或帶錯誤密鑰呼叫清理 API，必須回傳 `401`。
- [x] **冪等性測試**：連續觸發兩次清理任務，系統應正常回傳刪除 `0` 筆而不報錯。