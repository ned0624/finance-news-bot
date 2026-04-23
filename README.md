# 財經新聞自動彙整系統

一套以 Docker Compose 部署的財經快訊自動化系統，整合多個新聞來源，透過關鍵字過濾後推送至 Discord，並提供 Web 查詢介面與資料匯出功能。

## 系統架構

```
RSS 來源（金十 / CoinDesk）
        ↓
   n8n 自動化工作流
   ├─ 關鍵字過濾
   ├─ Discord Webhook 推播
   └─ MySQL 儲存
        ↓
  Node.js Web 查詢介面（port 3001）
```

## 功能特色

- **多來源整合**：每分鐘自動抓取 金十財經（RSSHub）與 CoinDesk RSS
- **智慧過濾**：CoinDesk 新聞以關鍵字（BTC、Fed、ETF、tariff 等）篩選高相關內容
- **Discord 推播**：即時將快訊推送至指定頻道，附帶來源 emoji 與台北時間
- **Web 查詢介面**：可依日期區間、關鍵字、來源搜尋歷史新聞，支援 CSV 匯出
- **phpMyAdmin**：提供資料庫管理 GUI

## 技術堆疊

| 元件 | 說明 |
|------|------|
| n8n | 低程式碼自動化工作流引擎 |
| RSSHub | 自架 RSS 代理，用於金十財經 |
| MySQL 8.0 | 新聞資料持久化儲存 |
| Node.js + Express | 查詢 API 與靜態網頁伺服器 |
| phpMyAdmin | 資料庫管理介面 |
| Docker Compose | 容器編排 |

## 快速部署

### 前置需求
- Docker & Docker Compose
- 建立外部 Docker volume：`docker volume create n8n_data`

### 啟動服務

```bash
git clone https://github.com/ned0624/finance-news-bot
cd finance-news-bot
docker compose up -d
```

### 服務端口

| 服務 | 網址 |
|------|------|
| n8n 工作流 | http://localhost:5678 |
| 新聞查詢介面 | http://localhost:3001 |
| phpMyAdmin | http://localhost:8080 |
| RSSHub | http://localhost:1200 |

## n8n 工作流匯入

1. 開啟 n8n（http://localhost:5678）
2. 進入 **Workflows → Import**
3. 上傳 `finance_news_sql.json`
4. 找到 discord webhook1 節點，將 url 替換為你自己的 Discord Webhook URL
   或是在finance news sql.json中替換 "url": "YOUR_WEBHOOK_URL" 為你自己的 Discord Webhook URL
   > Webhook URL 可在 Discord 頻道設定 → 整合 → Webhooks 中建立取得
5. 設定 MySQL 連線憑證（host: `mysql`, user: `newsbot`, password: `newsbot123`）
6. 啟動工作流

## 資料庫結構

```sql
CREATE TABLE news (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  source   VARCHAR(50),
  title    TEXT,
  link     TEXT,
  pub_date DATETIME
);
```

## API 端點

| 端點 | 參數 | 說明 |
|------|------|------|
| `GET /api/news` | `startDate`, `endDate`, `keyword`, `source` | 查詢新聞 |
| `GET /api/dates` | — | 取得有資料的日期列表 |
