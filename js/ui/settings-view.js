/**
 * Toko Pocket — Tab 4: Settings View
 */

import { APP_VERSION, LEVELS } from '../config.js';
import { store } from '../store.js';
import { showToast } from './toast.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildBackupFilename() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `toko-pocket-backup-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
}

export class SettingsView {
  constructor(rootEl, { onThemeChange } = {}) {
    this.root = rootEl;
    this.onThemeChange = onThemeChange;
    this.showKeyPlain = false;
    this.isUpdatingCache = false;
    this.isAdvancedCollapsed = false;

    this.bindEvents();
    this.render();
  }

  async handleCheckUpdateAndClearCache() {
    if (this.isUpdatingCache) return;
    this.isUpdatingCache = true;
    this.render();

    try {
      // 1. Delete ONLY Cache Storage (never touch localStorage!)
      let clearedCount = 0;
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(
          keys.map((key) => {
            clearedCount += 1;
            return window.caches.delete(key);
          })
        );
      }

      // 2. Refresh Service Worker registration if supported
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const reg of regs) {
          await reg.update().catch(() => {});
          if (reg.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
        }
      }

      showToast(`已清除 ${clearedCount} 個 UI 快取並保留所有學習資料，即將重新載入…`, 'success', 2000);
      window.setTimeout(() => {
        window.location.reload();
      }, 900);
    } catch (err) {
      console.error('[SettingsView] Clear cache error:', err);
      this.isUpdatingCache = false;
      this.render();
      showToast('更新檢查完成，請手動重新整理頁面', 'error');
    }
  }

  handleExportBackup() {
    const json = store.exportBackupJSON();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = buildBackupFilename();
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('已匯出 JSON 學習備份檔 ✓', 'success');
  }

  handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = store.importBackupJSON(String(reader.result || ''));
      if (result.ok) {
        if (this.onThemeChange) this.onThemeChange(store.getState().settings.theme);
        showToast('備份資料已成功還原！', 'success');
      } else {
        showToast(result.error || '還原失敗，請確認檔案格式', 'error', 3400);
      }
    };
    reader.onerror = () => {
      showToast('讀取檔案失敗，請重試', 'error');
    };
    reader.readAsText(file);
  }

  bindEvents() {
    this.root.addEventListener('click', (e) => {
      if (e.target.closest('#settings-advanced-toggle')) {
        this.isAdvancedCollapsed = !this.isAdvancedCollapsed;
        this.render();
        return;
      }

      const lvBtn = e.target.closest('[data-settings-level]');
      if (lvBtn) {
        const lv = Number(lvBtn.dataset.settingsLevel);
        store.setLevel(lv, { autoAdjustRate: true });
        showToast(`難度已切換為 ${LEVELS[lv].fullTitle}`);
        return;
      }

      const themeBtn = e.target.closest('[data-settings-theme]');
      if (themeBtn) {
        const theme = themeBtn.dataset.settingsTheme;
        store.setTheme(theme);
        if (this.onThemeChange) this.onThemeChange(theme);
        const labels = { auto: '跟隨系統', light: '淺色模式', dark: '深色模式' };
        showToast(`外觀已切換為：${labels[theme]}`);
        return;
      }

      if (e.target.closest('#settings-autospeak-switch')) {
        const cur = store.getState().settings.autoSpeak;
        store.setAutoSpeak(!cur);
        showToast(!cur ? '已開啟導師自動朗讀' : '已關閉導師自動朗讀');
        return;
      }

      if (e.target.closest('#settings-toggle-key-vis')) {
        this.showKeyPlain = !this.showKeyPlain;
        this.render();
        return;
      }

      if (e.target.closest('#settings-save-key-btn')) {
        const input = this.root.querySelector('#settings-api-key-input');
        const val = (input?.value || '').trim();
        store.setGeminiApiKey(val);
        showToast(val ? 'Gemini API Key 已安全存於本機 localStorage ✓' : '已切換回離線智慧腳本模擬器', 'success');
        return;
      }

      if (e.target.closest('#settings-clear-key-btn')) {
        store.setGeminiApiKey('');
        showToast('已清除 API Key，改用內建離線模擬器');
        return;
      }

      if (e.target.closest('#settings-export-btn')) {
        this.handleExportBackup();
        return;
      }

      if (e.target.closest('#settings-import-trigger')) {
        this.root.querySelector('#settings-import-file')?.click();
        return;
      }

      if (e.target.closest('#settings-clear-cache-btn')) {
        this.handleCheckUpdateAndClearCache();
      }
    });

    this.root.addEventListener('change', (e) => {
      if (e.target && e.target.id === 'settings-import-file') {
        const file = e.target.files?.[0];
        this.handleImportFile(file);
        e.target.value = '';
      }
    });
  }

  render() {
    const state = store.getState();
    const { level, theme, geminiApiKey, autoSpeak } = state.settings;
    const { totalTurns, completedScenarios, streakDays, shadowingDone } = state.stats;
    const levelInfo = LEVELS[level];

    this.root.innerHTML = `
      <div class="panel-scroll">
        <div class="settings-stack">
          <!-- Level & Stats Card -->
          <section class="card" aria-labelledby="settings-level-heading">
            <div class="section-head">
              <h2 id="settings-level-heading" class="section-title">📈 難度切換與學習統計</h2>
              <span class="tag-chip is-accent">${escapeHtml(levelInfo.toeic)}</span>
            </div>
            <div class="segmented" role="group" aria-label="手動切換難度等級">
              ${[1, 2, 3]
                .map(
                  (lv) => `
                    <button type="button"
                      class="seg-btn${level === lv ? ' is-active' : ''}"
                      data-settings-level="${lv}"
                      aria-pressed="${level === lv}">
                      Lv.${lv} ${LEVELS[lv].title}
                    </button>
                  `
                )
                .join('')}
            </div>
            <p class="field-help">${escapeHtml(levelInfo.detail)}</p>

            <div class="stats-grid">
              <div class="stat-tile">
                <div class="stat-num" id="stat-streak">${streakDays}</div>
                <div class="stat-label">連續天數</div>
              </div>
              <div class="stat-tile">
                <div class="stat-num" id="stat-turns">${totalTurns + shadowingDone}</div>
                <div class="stat-label">累積口說</div>
              </div>
              <div class="stat-tile">
                <div class="stat-num" id="stat-scenarios">${completedScenarios}</div>
                <div class="stat-label">完成情境</div>
              </div>
            </div>
          </section>

          <!-- Appearance & Voice -->
          <section class="card" aria-labelledby="settings-ui-heading">
            <div class="section-head">
              <h2 id="settings-ui-heading" class="section-title">🎨 外觀與語音偏好</h2>
            </div>
            <div class="segmented" role="group" aria-label="深淺色外觀">
              <button type="button" class="seg-btn${theme === 'auto' ? ' is-active' : ''}" data-settings-theme="auto">跟隨系統</button>
              <button type="button" class="seg-btn${theme === 'light' ? ' is-active' : ''}" data-settings-theme="light">淺色</button>
              <button type="button" class="seg-btn${theme === 'dark' ? ' is-active' : ''}" data-settings-theme="dark">深色</button>
            </div>
            <div class="toggle-row">
              <div>
                <div class="field-label" style="margin-bottom: 2px;">自動朗讀 Toko 回覆</div>
                <div class="section-sub">對話產生新回覆時自動以目前語速播放</div>
              </div>
              <button type="button"
                id="settings-autospeak-switch"
                class="switch"
                role="switch"
                aria-checked="${autoSpeak}"
                aria-label="切換自動朗讀"></button>
            </div>
          </section>

          <!-- Collapsible Advanced Settings (API Key, Backup, Cache) -->
          <div class="aux-drawer${this.isAdvancedCollapsed ? ' is-collapsed' : ''}" style="margin-bottom: 0;">
            <button type="button" id="settings-advanced-toggle" class="aux-drawer-toggle" aria-expanded="${!this.isAdvancedCollapsed}">
              <span class="aux-drawer-title">⚙️ 進階設定（金鑰・備份・快取）</span>
              <span class="hint-toggle-pill">${this.isAdvancedCollapsed ? '展開 ▸' : '收起 ▾'}</span>
            </button>

            <div class="aux-drawer-body settings-advanced-stack">
              <!-- Optional Gemini API Key -->
              <section aria-labelledby="settings-api-heading">
                <div class="section-head">
                  <h2 id="settings-api-heading" class="section-title">🤖 Gemini API Key（選填）</h2>
                  <span class="tag-chip${geminiApiKey ? ' is-success' : ''}">
                    ${geminiApiKey ? 'AI 模式' : '離線模擬'}
                  </span>
                </div>
                <label for="settings-api-key-input" class="field-label">免費 Gemini API Key</label>
                <div class="key-input-row">
                  <input type="${this.showKeyPlain ? 'text' : 'password'}"
                    id="settings-api-key-input"
                    class="text-input"
                    placeholder="貼上 Gemini 金鑰（選填）"
                    autocomplete="off"
                    value="${escapeHtml(geminiApiKey)}" />
                  <button type="button" id="settings-toggle-key-vis" class="btn btn-secondary btn-sm">
                    ${this.showKeyPlain ? '隱藏' : '顯示'}
                  </button>
                </div>
                <div class="settings-btn-row">
                  <button type="button" id="settings-save-key-btn" class="btn btn-primary btn-sm">儲存金鑰</button>
                  <button type="button" id="settings-clear-key-btn" class="btn btn-secondary btn-sm">清除金鑰</button>
                </div>
                <p class="field-help">
                  金鑰僅儲存在你手機的 <code>localStorage</code>；未填寫或離線時自動啟用離線智慧模擬器。
                </p>
              </section>

              <!-- Data Backup & Restore -->
              <section style="padding-top: 12px; border-top: 1px solid var(--border);" aria-labelledby="settings-backup-heading">
                <div class="section-head">
                  <h2 id="settings-backup-heading" class="section-title">💾 學習資料備份與還原</h2>
                </div>
                <p class="field-help" style="margin-top: 0;">
                  匯出或還原你的等級進度、連續天數、對話紀錄、單字卡與設定。
                </p>
                <div class="settings-btn-row">
                  <button type="button" id="settings-export-btn" class="btn btn-secondary">匯出 JSON</button>
                  <button type="button" id="settings-import-trigger" class="btn btn-secondary">匯入還原</button>
                </div>
                <input type="file" id="settings-import-file" accept=".json,application/json" hidden />
              </section>

              <!-- Safe Cache Update -->
              <section style="padding-top: 12px; border-top: 1px solid var(--border);" aria-labelledby="settings-cache-heading">
                <div class="section-head">
                  <h2 id="settings-cache-heading" class="section-title">🔄 檢查更新與快取管理</h2>
                </div>
                <p class="field-help" style="margin-top: 0; margin-bottom: 10px;">
                  更新 Service Worker 並清除舊 UI 快取；<strong>所有 <code>localStorage</code> 內的學習紀錄、單字卡與 API Key 皆完整保留</strong>。
                </p>
                <button type="button"
                  id="settings-clear-cache-btn"
                  class="btn btn-secondary btn-block"
                  ${this.isUpdatingCache ? 'disabled' : ''}>
                  ${this.isUpdatingCache ? '正在檢查更新…' : '檢查更新 / 清除 UI 快取'}
                </button>
              </section>
            </div>
          </div>

          <footer class="version-footer">
            Toko 隨身口說 (Toko Pocket) · <strong id="app-version-label">${APP_VERSION}</strong><br />
            Offline-First PWA · Ready for GitHub Pages
          </footer>
        </div>
      </div>
    `;
  }
}
