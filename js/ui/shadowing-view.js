/**
 * Toko Pocket — Tab 2: Shadowing View
 */

import { LEVELS, SPEECH_RATES } from '../config.js';
import { pickRandomShadowing } from '../data/shadowing.js';
import { store } from '../store.js';
import { speak, stopSpeaking, startListening, stopListening, isSTTSupported } from '../speech.js';
import { showToast } from './toast.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeWord(word) {
  return word.toLowerCase().replace(/[^a-z0-9']/g, '').replace(/^'+|'+$/g, '');
}

function compareSpokenToTarget(targetSentence, spokenText) {
  const targetTokens = targetSentence.split(/\s+/).filter(Boolean);
  const spokenSet = new Set(
    spokenText
      .split(/\s+/)
      .map(normalizeWord)
      .filter(Boolean)
  );

  let matched = 0;
  const items = targetTokens.map((rawWord) => {
    const norm = normalizeWord(rawWord);
    const expanded = norm
      .replace(/^i'd$/, 'i')
      .replace(/^i'm$/, 'i')
      .replace(/^it's$/, 'it');
    const isMatch = spokenSet.has(norm) || spokenSet.has(expanded);
    if (isMatch) matched += 1;
    return { word: rawWord, isMatch };
  });

  const accuracy = targetTokens.length ? Math.round((matched / targetTokens.length) * 100) : 0;
  let advice = '很棒的節奏！可以試著把語速再調高一檔挑戰看看。';
  if (accuracy < 60) {
    advice = '建議先再聽一次示範音檔，把紅色底線的關鍵字放慢唸清楚。';
  } else if (accuracy < 88) {
    advice = '已經很流暢了！特別留意紅色標記字的尾音與連音，再唸一次會更自然。';
  }

  return { accuracy, items, spokenText, advice };
}

export class ShadowingView {
  constructor(rootEl) {
    this.root = rootEl;
    this.lastLevel = store.getState().settings.level;
    this.items = pickRandomShadowing(this.lastLevel, 3);
    this.results = {};
    this.speakingId = null;
    this.listeningId = null;
    this.isSpeedCollapsed = false;

    this.bindEvents();
    this.render();
  }

  refreshBatch(level = store.getState().settings.level) {
    this.lastLevel = level;
    this.items = pickRandomShadowing(level, 3);
    this.results = {};
    stopSpeaking();
    stopListening();
    this.speakingId = null;
    this.listeningId = null;
    this.render();
  }

  evaluateSentence(itemId, spokenText) {
    const item = this.items.find((i) => i.id === itemId);
    if (!item || !spokenText.trim()) return;
    this.results[itemId] = compareSpokenToTarget(item.en, spokenText.trim());
    store.recordShadowingPractice();
    this.render();
  }

  bindEvents() {
    this.root.addEventListener('click', (e) => {
      if (e.target.closest('#shadow-speed-toggle')) {
        this.isSpeedCollapsed = !this.isSpeedCollapsed;
        this.render();
        return;
      }

      if (e.target.closest('#shadow-refresh-btn')) {
        this.refreshBatch();
        showToast('已為你抽出 3 句新的跟讀短句');
        return;
      }

      const speedBtn = e.target.closest('[data-shadow-rate]');
      if (speedBtn) {
        const rate = Number(speedBtn.dataset.shadowRate);
        store.setSpeechRate(rate);
        showToast(`示範語速已設為 ${rate === 1 ? '1.0' : rate}x`);
        return;
      }

      const playBtn = e.target.closest('[data-shadow-play]');
      if (playBtn) {
        const id = playBtn.dataset.shadowPlay;
        const item = this.items.find((i) => i.id === id);
        if (!item) return;

        if (this.speakingId === id) {
          stopSpeaking();
          this.speakingId = null;
          this.render();
          return;
        }

        this.speakingId = id;
        this.render();
        speak(item.en, store.getState().settings.speechRate, {
          onEnd: () => {
            if (this.speakingId === id) {
              this.speakingId = null;
              this.render();
            }
          },
          onError: (msg) => {
            this.speakingId = null;
            this.render();
            showToast(msg, 'error');
          },
        });
        return;
      }

      const recBtn = e.target.closest('[data-shadow-record]');
      if (recBtn) {
        const id = recBtn.dataset.shadowRecord;
        if (this.listeningId === id) {
          stopListening();
          this.listeningId = null;
          this.render();
          return;
        }

        if (!isSTTSupported()) {
          showToast('此瀏覽器不支援麥克風跟讀，可在下方輸入框測試比對', 'error', 3200);
          return;
        }

        this.listeningId = id;
        this.render();
        startListening({
          onStart: () => showToast('請跟著示範節奏唸出來…'),
          onResult: (transcript) => {
            this.listeningId = null;
            this.evaluateSentence(id, transcript);
          },
          onEnd: () => {
            this.listeningId = null;
            this.render();
          },
          onError: (msg) => {
            this.listeningId = null;
            this.render();
            showToast(msg, 'error', 3000);
          },
        });
        return;
      }

      const checkBtn = e.target.closest('[data-shadow-check]');
      if (checkBtn) {
        const id = checkBtn.dataset.shadowCheck;
        const input = this.root.querySelector(`[data-shadow-input="${id}"]`);
        if (input && input.value.trim()) {
          this.evaluateSentence(id, input.value);
        } else {
          showToast('請先輸入你唸出的英文句子再比對');
        }
      }
    });
  }

  render() {
    const state = store.getState();
    const level = state.settings.level;
    const rate = state.settings.speechRate;

    if (level !== this.lastLevel) {
      this.lastLevel = level;
      this.items = pickRandomShadowing(level, 3);
      this.results = {};
    }

    const levelInfo = LEVELS[level];
    const rateText = `${Number(rate) === 1 ? '1.0' : rate}x`;

    this.root.innerHTML = `
      <div class="panel-scroll">
        <div class="card shadow-header-card">
          <div>
            <h2 class="section-title">🎧 今日跟讀 3 句・${escapeHtml(levelInfo.shortLabel)} ${escapeHtml(levelInfo.title)}</h2>
            <p class="section-sub">先聽示範，再模仿重音與連音節奏開口跟讀</p>
          </div>
          <button type="button" id="shadow-refresh-btn" class="btn btn-secondary btn-sm">換一批</button>
        </div>

        <div class="aux-drawer${this.isSpeedCollapsed ? ' is-collapsed' : ''}">
          <button type="button" id="shadow-speed-toggle" class="aux-drawer-toggle" aria-expanded="${!this.isSpeedCollapsed}">
            <span class="aux-drawer-title">🎛️ 示範語速（目前 ${rateText}）</span>
            <span class="hint-toggle-pill">${this.isSpeedCollapsed ? '展開 ▸' : '收起 ▾'}</span>
          </button>
          <div class="aux-drawer-body">
            <div class="speed-group">
              ${SPEECH_RATES.map(
                (r) => `
                  <button type="button"
                    class="speed-btn${Number(rate) === r ? ' is-active' : ''}"
                    data-shadow-rate="${r}">${r === 1 ? '1.0' : r}x</button>
                `
              ).join('')}
            </div>
          </div>
        </div>

        <div class="shadow-list">
          ${this.items
            .map((item, idx) => {
              const res = this.results[item.id];
              const isPlaying = this.speakingId === item.id;
              const isRec = this.listeningId === item.id;

              return `
                <article class="shadow-card">
                  <div class="shadow-card-top">
                    <span class="tag-chip is-accent">第 ${idx + 1} 句 · ${escapeHtml(item.category)}</span>
                    ${
                      res
                        ? `<span class="tag-chip is-success">準確率 ${res.accuracy}%</span>`
                        : `<span class="tag-chip">${escapeHtml(levelInfo.toeic)}</span>`
                    }
                  </div>
                  <p class="shadow-en">${escapeHtml(item.en)}</p>
                  <p class="shadow-zh">${escapeHtml(item.zh)}</p>

                  <div class="rhythm-box">
                    <div class="rhythm-pattern">🎵 節奏重音：${escapeHtml(item.rhythm)}</div>
                    <div class="rhythm-tip">💡 ${escapeHtml(item.tip)}</div>
                  </div>

                  <div class="shadow-controls">
                    <button type="button"
                      class="btn btn-secondary"
                      data-shadow-play="${item.id}">
                      ${isPlaying ? '⏹ 停止播放' : '🔊 播放示範'}
                    </button>
                    <button type="button"
                      class="btn ${isRec ? 'btn-danger-soft' : 'btn-primary'}"
                      data-shadow-record="${item.id}">
                      ${isRec ? '🔴 聆聽中…' : '🎙️ 麥克風跟讀'}
                    </button>
                  </div>

                  <div class="shadow-manual-row">
                    <input type="text"
                      class="text-input"
                      data-shadow-input="${item.id}"
                      placeholder="輸入跟讀英文比對..."
                      value="${res ? escapeHtml(res.spokenText) : ''}" />
                    <button type="button" class="btn btn-secondary btn-sm" data-shadow-check="${item.id}">比對</button>
                  </div>

                  ${
                    res
                      ? `
                        <div class="shadow-result">
                          <div class="shadow-score-row">
                            <span>文字比對結果</span>
                            <span>${res.accuracy}% 吻合</span>
                          </div>
                          <div class="diff-tokens">
                            ${res.items
                              .map(
                                (tok) =>
                                  `<span class="diff-word ${tok.isMatch ? 'is-match' : 'is-miss'}">${escapeHtml(tok.word)}</span>`
                              )
                              .join('')}
                          </div>
                          <p class="field-help" style="margin-top: 8px;">${escapeHtml(res.advice)}</p>
                        </div>
                      `
                      : ''
                  }
                </article>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }
}
