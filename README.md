# Toko 隨身口說 (Toko Pocket)

一款為手機主畫面打造的**離線優先、循序進階型 AI 英文口說 PWA**。從 **TOEIC 600（CEFR B1）** 暖身起步，支援情境對話、跟讀比對、翻牌單字卡與本機資料備份，無須建置工具即可直接部署到 GitHub Pages。

---

## 核心特色

- **三階循序進階系統**：
  - **Lv.1 暖身（TOEIC 600 / B1）**：6–12 字高頻短句、預設 `0.85x` 語速、提供中文提示與參考句型。
  - **Lv.2 進階（TOEIC 750 / B1+–B2）**：10–16 字自然連音句、預設 `0.95x` 語速、僅關鍵字提示。
  - **Lv.3 挑戰（TOEIC 860+ / B2–C1）**：地道慣用語與轉折詞、預設 `1.0x` 原速、無提示自由對答。
- **四大核心分頁**：
  1. **對話（Roleplay）**：內建日常聊天、機場海關、飯店入住、餐廳點餐（海鮮／豬肉／雞肉）、購物退稅 5 大情境；支援語音輸入、TTS 調速朗讀與「單點精準回饋」摺疊卡。
  2. **跟讀（Shadowing）**：依等級隨機抽出 3 句短句，附重音連音節奏提醒與逐字比對評分。
  3. **複習（Review）**：自動收錄對話重點句型與單字，以 3D 翻牌單字卡標記「已記住 / 再練一次」。
  4. **設定（Settings）**：難度切換、Streak 連續天數、深淺色外觀切換、選填 Gemini API Key（未填寫時自動啟用離線智慧模擬器）、JSON 備份還原，以及「清除 UI 快取（保留資料）」。

---

## 部署到 GitHub Pages（帳號：`xin-77777`）

本專案所有資源皆採用相對路徑 `./`，可直接部署至任意 GitHub Pages 子路徑（例如 `https://xin-77777.github.io/toko-pocket/`）：

1. 在 GitHub（`xin-77777`）建立一個新的 Public Repository（例如命名為 `toko-pocket`）。
2. 將本專案推送至該 Repository 的 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "feat: initial Toko Pocket PWA v1.0.0"
   git branch -M main
   git remote add origin https://github.com/xin-77777/toko-pocket.git
   git push -u origin main
   ```
3. 前往 GitHub Repository 的 **Settings → Pages**：
   - **Source**：選擇 `Deploy from a branch`
   - **Branch**：選擇 `main` 與 `/ (root)`，點擊 **Save**。
4. 等待 1–2 分鐘，開啟 `https://xin-77777.github.io/toko-pocket/` 即可使用！

### 手機加入主畫面（離線使用）
- **iPhone (Safari)**：開啟網址 → 點底部「分享」圖示 → 選擇「加入主畫面」。
- **Android (Chrome)**：開啟網址 → 點右上角選單 → 選擇「安裝應用程式」或「加到主畫面」。

---

## 後續更新版本步驟

當你修改程式碼並準備發布新版本（例如 `v1.1.0`）時：

1. 同步更新兩處版本號：
   - `js/config.js` 中的 `APP_VERSION = 'v1.1.0'`
   - `sw.js` 中的 `CACHE_VERSION = 'v1.1.0'`（若有新增檔案，也一併加入 `STATIC_ASSETS` 清單）
2. 推送更新到 GitHub `main` 分支：
   ```bash
   git add .
   git commit -m "chore: release v1.1.0"
   git push
   ```
3. 在手機開啟 App → 進入「**設定**」分頁 → 點擊「**檢查更新 / 清除 UI 快取（保留資料）**」，即可載入最新版介面，同時**完整保留 `localStorage` 內的所有學習紀錄、單字卡與 API Key**。
