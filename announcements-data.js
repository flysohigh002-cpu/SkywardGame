/* 【網站名稱】｜公告資料庫（所有公告都在這個檔案，改完存檔、上傳即可）
   ─────────────────────────────────────────────
   公告列表頁：announcements.html　　單則公告頁：announcement.html?id=公告代號
   首頁「卡片設計欄」的 6 張卡片，依序連到 notice-01 ～ notice-06。

   每則公告的欄位：
     id        公告代號（英數字與 -，不可重複；會出現在網址）
     title     標題
     category  分類（要出現在下方 categories 才會排序在前面）
     date      日期 "YYYY-MM-DD"（越新越前面；首頁公告列顯示最新那則）
     summary   摘要（列表卡片與搜尋摘要）
     cover     封面圖檔名（建議 1250×500，比例 5:2）
     coverAlt  封面圖說明（可省略）
     body      內文（用反引號 ` 包起來，段落之間空一行）
     draft     true 則不公開（可省略）
   內文語法：## 大標題　### 小標題　- 清單　1. 編號　> 引言　!! 提示框　--- 分隔線
            **粗體**　[連結文字](https://網址)　![圖說](圖檔.jpg)
*/
window.ANNOUNCEMENTS_DATA = {

  site: {
    "name": "【網站名稱】",
    "categories": ["最新公告", "活動公告", "維護公告"],
    "perPage": 12
  },

  announcements: [
    {
      id: "notice-01",
      title: "【公告標題 1】",
      category: "最新公告",
      date: "2026-12-05",
      summary: "【公告摘要 40～60 字】",
      cover: "card-01.jpg",
      coverAlt: "【公告封面說明 1】",
      body: `【公告內容：段落之間空一行。可用 ## 大標題、### 小標題、- 清單、!! 提示框】`
    },
    {
      id: "notice-02",
      title: "【公告標題 2】",
      category: "最新公告",
      date: "2026-12-05",
      summary: "【公告摘要 40～60 字】",
      cover: "card-02.jpg",
      coverAlt: "【公告封面說明 2】",
      body: `【公告內容：段落之間空一行。可用 ## 大標題、### 小標題、- 清單、!! 提示框】`
    },
    {
      id: "notice-03",
      title: "【公告標題 3】",
      category: "最新公告",
      date: "2026-12-05",
      summary: "【公告摘要 40～60 字】",
      cover: "card-03.jpg",
      coverAlt: "【公告封面說明 3】",
      body: `【公告內容：段落之間空一行。可用 ## 大標題、### 小標題、- 清單、!! 提示框】`
    },
    {
      id: "notice-04",
      title: "【公告標題 4】",
      category: "最新公告",
      date: "2026-12-05",
      summary: "【公告摘要 40～60 字】",
      cover: "card-04.jpg",
      coverAlt: "【公告封面說明 4】",
      body: `【公告內容：段落之間空一行。可用 ## 大標題、### 小標題、- 清單、!! 提示框】`
    },
    {
      id: "notice-05",
      title: "【公告標題 5】",
      category: "最新公告",
      date: "2026-12-05",
      summary: "【公告摘要 40～60 字】",
      cover: "card-05.jpg",
      coverAlt: "【公告封面說明 5】",
      body: `【公告內容：段落之間空一行。可用 ## 大標題、### 小標題、- 清單、!! 提示框】`
    },
    {
      id: "notice-06",
      title: "【公告標題 6】",
      category: "最新公告",
      date: "2026-12-05",
      summary: "【公告摘要 40～60 字】",
      cover: "card-06.jpg",
      coverAlt: "【公告封面說明 6】",
      body: `【公告內容：段落之間空一行。可用 ## 大標題、### 小標題、- 清單、!! 提示框】`
    },
  ]
};
