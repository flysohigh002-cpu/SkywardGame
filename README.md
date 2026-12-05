# 【網站名稱】

【網站簡介】

## 內容只改一個檔案：`articles-data.js`
遊戲攻略、最新消息都寫在這個檔案的 `articles` 清單裡（也可以用 `admin.html` 後台編輯），存檔後全站自動同步：

- 首頁：文章卡片、「最新消息」卡片區（最新 6 則）、黃色消息列（最新 1 則）
- 所有文章（`articles.html`）、最新消息（`announcements.html`）的列表與卡片
- 每一篇的內頁（`article.html?id=…`、`announcement.html?id=…`）：標題、摘要、封面、內文
- 網頁標題、搜尋描述、分享預覽

新增一篇：複製清單中任一個 `{ … }`，改 `id` 與內容。
- `category` 填 `"最新消息"` → 出現在最新消息頁、首頁最新消息卡片區與消息列
- `category` 填其他（遊戲攻略、新手教學、活動、其他）→ 出現在文章區

欄位、新文章範本與內文語法的說明寫在 `articles-data.js` 檔案最上方。
摘要（`summary`）可以不填，會自動取內文開頭。

改完不確定有沒有寫錯？打開 `check.html`（網址後面加 `/check.html`），會列出語法錯誤的行號、重複的 id、找不到的封面圖、日期格式等問題。

## 圖片（同檔名覆蓋即可）
- `logo.png`（橫式 1057×354）、`favicon.png`、`apple-touch-icon.png`
- `promo-01.jpg` ～ `promo-10.jpg`：活動橫幅
- 最新消息封面：建議 1250×500（5:2），例如 `card-01.jpg` ～ `card-06.jpg`
- 文章封面：建議 1000×1000（1:1），例如 `cover-01.webp` ～
- `bg.png`：全站背景
