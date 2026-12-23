/**
 * Toko Pocket — Tab 1: Roleplay View
 */

import { LEVELS, SPEECH_RATES } from '../config.js';
import { SCENARIOS, getScenarioById } from '../data/scenarios.js';
import { store } from '../store.js';
import { speak, stopSpeaking, startListening, stopListening, isSTTSupported } from '../speech.js';
import { generateTutorTurn } from '../tutor-engine.js';
import { showToast } from './toast.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class RoleplayView {
  constructor(rootEl) {
    this.root = rootEl;
    this.isSending = false;
    this.isListening = false;
    this.speakingId = null;
    this.openFeedbackIds = new Set();
    this.revealedZhIds = new Set();
    this.isHintCollapsed = false;

    this.ensureActiveSession();
    this.bindEvents();
    this.render();
  }

  ensureActiveSession() {
    const state = store.getState();
    const scenarioId = state.roleplay.activeScenarioId || 'daily';
    const existing = store.getSession(scenarioId);
    if (!existing || !Array.isArray(existing.messages) || existing.messages.length === 0) {
      this.resetScenario(scenarioId, { silent: true });
    }
  }

  resetScenario(scenarioId, { silent = false } = {}) {
    const state = store.getState();
    const level = state.settings.level;
    const scenario = getScenarioById(scenarioId);
    const firstTurn = scenario.turns[0];
    const line = firstTurn.tutor[level] || firstTurn.tutor[1];

    const openingMsg = {
      id: `msg_${Date.now()}_0`,
      role: 'tutor',
      text: line.en,
      zh: line.zh,
      timestamp: Date.now(),
      feedback: null,
    };

    store.saveSession(scenarioId, {
      step: 0,
      level,
      completed: false,
      messages: [openingMsg],
    });

    if (!silent) {
      showToast(`已重新開始「${scenario.name}」對話`);
      if (state.settings.autoSpeak) {
        this.playText(openingMsg.id, openingMsg.text);
      }
    }
  }

  playText(btnId, text) {
    const rate = store.getState().settings.speechRate;
    if (this.speakingId === btnId) {
      stopSpeaking();
      this.speakingId = null;
      this.updateSpeakingButtons();
      return;
    }

    this.speakingId = btnId;
    this.updateSpeakingButtons();

    speak(text, rate, {
      onEnd: () => {
        if (this.speakingId === btnId) {
          this.speakingId = null;
          this.updateSpeakingButtons();
        }
      },
      onError: (msg) => {
        this.speakingId = null;
        this.updateSpeakingButtons();
        showToast(msg, 'error');
      },
    });
  }

  updateSpeakingButtons() {
    this.root.querySelectorAll('[data-speak-id]').forEach((btn) => {
      const active = btn.dataset.speakId === this.speakingId;
      btn.classList.toggle('is-speaking', active);
      const label = btn.querySelector('.speak-btn-text');
      if (label) {
        label.textContent = active ? '停止' : (btn.dataset.defaultLabel || '朗讀');
      }
    });
  }

  async handleSend(rawText) {
    const text = (rawText || '').trim();
    if (!text || this.isSending) return;

    const state = store.getState();
    const scenarioId = state.roleplay.activeScenarioId;
    const scenario = getScenarioById(scenarioId);
    const level = state.settings.level;
    const session = store.getSession(scenarioId) || { step: 0, completed: false, messages: [] };

    if (session.completed) {
      showToast('本情境已完成，可點下方按鈕重新練習或切換情境');
      return;
    }

    this.isSending = true;
    const userMsgId = `msg_${Date.now()}_u`;
    const userMsg = {
      id: userMsgId,
      role: 'user',
      text,
      timestamp: Date.now(),
      feedback: null,
    };

    const nextMessages = [...session.messages, userMsg];
    store.saveSession(scenarioId, { ...session, messages: nextMessages });
    this.render({ preserveFocus: true, scrollBottom: true });

    try {
      const result = await generateTutorTurn({
        scenarioId,
        level,
        stepIndex: session.step,
        messages: nextMessages,
        userText: text,
        apiKey: state.settings.geminiApiKey,
      });

      userMsg.feedback = result.feedback;
      this.openFeedbackIds.add(userMsgId);

      // Auto-collect single-point feedback card or turn vocab card into Review deck
      if (result.feedback?.card?.front) {
        store.addFlashcard({
          front: result.feedback.card.front,
          back: result.feedback.card.back,
          note: result.feedback.card.note,
          source: scenario.name,
          level,
        });
      }
      if (result.vocabCard?.front) {
        store.addFlashcard({
          front: result.vocabCard.front,
          back: result.vocabCard.back,
          note: result.vocabCard.note,
          source: scenario.name,
          level,
        });
      }

      const tutorMsgId = `msg_${Date.now()}_t`;
      const tutorMsg = {
        id: tutorMsgId,
        role: 'tutor',
        text: result.reply,
        zh: result.replyZh,
        timestamp: Date.now(),
        feedback: null,
      };

      const nextStep = Math.min(session.step + 1, scenario.turns.length - 1);
      const isNowComplete = Boolean(result.completed || nextStep >= scenario.turns.length - 1);

      const updatedSession = {
        step: nextStep,
        level,
        completed: isNowComplete,
        messages: [...nextMessages, tutorMsg],
      };

      store.saveSession(scenarioId, updatedSession);
      store.recordTurn();

      if (result.mode === 'offline-fallback') {
        showToast('Gemini 暫時無法連線，已自動切換為離線智慧模擬器');
      }

      if (isNowComplete) {
        const progress = store.recordScenarioComplete();
        if (progress.leveledUp) {
          showToast(`🎉 恭喜升級至 ${LEVELS[progress.newLevel].fullTitle}！`, 'success', 3600);
        } else {
          showToast(`完成「${scenario.name}」情境練習！單字句型已收錄至複習`, 'success');
        }
      }

      this.render({ scrollBottom: true });

      if (store.getState().settings.autoSpeak) {
        this.playText(tutorMsgId, tutorMsg.text);
      }
    } catch (err) {
      console.error('[RoleplayView] Send failed:', err);
      showToast('回覆產生失敗，請稍後再試', 'error');
    } finally {
      this.isSending = false;
      this.render({ scrollBottom: true });
    }
  }

  toggleMic() {
    if (this.isListening) {
      stopListening();
      this.isListening = false;
      this.updateMicButton();
      return;
    }

    if (!isSTTSupported()) {
      showToast('此瀏覽器不支援麥克風辨識，請使用文字框輸入', 'error', 3200);
      return;
    }

    const inputEl = this.root.querySelector('#roleplay-input');
    startListening({
      onStart: () => {
        this.isListening = true;
        this.updateMicButton();
        showToast('請開口說英文…');
      },
      onInterim: (interimText) => {
        if (inputEl) inputEl.value = interimText;
      },
      onResult: (finalText) => {
        if (inputEl) inputEl.value = finalText;
        this.handleSend(finalText);
      },
      onEnd: () => {
        this.isListening = false;
        this.updateMicButton();
      },
      onError: (msg) => {
        this.isListening = false;
        this.updateMicButton();
        showToast(msg, 'error', 3000);
      },
    });
  }

  updateMicButton() {
    const micBtn = this.root.querySelector('#roleplay-mic-btn');
    if (micBtn) {
      micBtn.classList.toggle('is-listening', this.isListening);
      micBtn.setAttribute('aria-pressed', String(this.isListening));
      micBtn.title = this.isListening ? '停止錄音' : '點擊開始語音輸入';
    }
  }

  bindEvents() {
    this.root.addEventListener('click', (e) => {
      const levelBtn = e.target.closest('[data-select-level]');
      if (levelBtn) {
        const targetLevel = Number(levelBtn.dataset.selectLevel);
        store.setLevel(targetLevel, { autoAdjustRate: true });
        const activeId = store.getState().roleplay.activeScenarioId;
        this.resetScenario(activeId, { silent: true });
        showToast(`已切換至 ${LEVELS[targetLevel].fullTitle}（語速 ${LEVELS[targetLevel].defaultRate}x）`);
        return;
      }

      const scenarioBtn = e.target.closest('[data-scenario-id]');
      if (scenarioBtn) {
        const id = scenarioBtn.dataset.scenarioId;
        stopSpeaking();
        store.setActiveScenario(id);
        this.ensureActiveSession();
        return;
      }

      const speedBtn = e.target.closest('[data-speed-rate]');
      if (speedBtn) {
        const rate = Number(speedBtn.dataset.speedRate);
        store.setSpeechRate(rate);
        showToast(`朗讀語速已調整為 ${rate}x`);
        return;
      }

      const speakBtn = e.target.closest('[data-speak-id]');
      if (speakBtn) {
        this.playText(speakBtn.dataset.speakId, speakBtn.dataset.speakText);
        return;
      }

      const toggleZhBtn = e.target.closest('[data-toggle-zh]');
      if (toggleZhBtn) {
        const msgId = toggleZhBtn.dataset.toggleZh;
        if (this.revealedZhIds.has(msgId)) {
          this.revealedZhIds.delete(msgId);
        } else {
          this.revealedZhIds.add(msgId);
        }
        this.render();
        return;
      }

      const fbToggle = e.target.closest('[data-toggle-feedback]');
      if (fbToggle) {
        const msgId = fbToggle.dataset.toggleFeedback;
        if (this.openFeedbackIds.has(msgId)) {
          this.openFeedbackIds.delete(msgId);
        } else {
          this.openFeedbackIds.add(msgId);
        }
        const card = fbToggle.closest('.feedback-card');
        if (card) {
          const isOpen = this.openFeedbackIds.has(msgId);
          card.classList.toggle('is-open', isOpen);
          fbToggle.setAttribute('aria-expanded', String(isOpen));
        }
        return;
      }

      if (e.target.closest('#roleplay-hint-toggle')) {
        this.isHintCollapsed = !this.isHintCollapsed;
        const strip = this.root.querySelector('#roleplay-hint-strip');
        const toggleBtn = this.root.querySelector('#roleplay-hint-toggle');
        const pill = toggleBtn?.querySelector('.hint-toggle-pill');
        if (strip) strip.classList.toggle('is-collapsed', this.isHintCollapsed);
        if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(!this.isHintCollapsed));
        if (pill) pill.textContent = this.isHintCollapsed ? '展開 ▸' : '收起 ▾';
        return;
      }

      const templateBtn = e.target.closest('[data-fill-template]');
      if (templateBtn) {
        const inputEl = this.root.querySelector('#roleplay-input');
        if (inputEl) {
          inputEl.value = templateBtn.dataset.fillTemplate;
          inputEl.focus();
        }
        return;
      }

      if (e.target.closest('#roleplay-reset-btn') || e.target.closest('#roleplay-retry-btn')) {
        const activeId = store.getState().roleplay.activeScenarioId;
        this.resetScenario(activeId);
        return;
      }

      if (e.target.closest('#roleplay-next-scenario-btn')) {
        const currentId = store.getState().roleplay.activeScenarioId;
        const idx = SCENARIOS.findIndex((s) => s.id === currentId);
        const nextScenario = SCENARIOS[(idx + 1) % SCENARIOS.length];
        store.setActiveScenario(nextScenario.id);
        this.resetScenario(nextScenario.id, { silent: true });
        showToast(`開始新情境：${nextScenario.name}`);
        return;
      }

      if (e.target.closest('#roleplay-mic-btn')) {
        this.toggleMic();
        return;
      }

      if (e.target.closest('#roleplay-send-btn')) {
        const inputEl = this.root.querySelector('#roleplay-input');
        if (inputEl && inputEl.value.trim()) {
          const val = inputEl.value;
          inputEl.value = '';
          this.handleSend(val);
        }
      }
    });

    this.root.addEventListener('keydown', (e) => {
      if (e.target && e.target.id === 'roleplay-input' && e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const val = e.target.value;
        if (val.trim()) {
          e.target.value = '';
          this.handleSend(val);
        }
      }
    });
  }

  renderLevelBanner(state) {
    const curLevel = state.settings.level;
    const completedAtLevel = state.stats.completedByLevel?.[curLevel] || 0;
    const goal = LEVELS[curLevel].unlockGoal;
    const progressPct =
      curLevel === 3
        ? 100
        : Math.min(100, Math.round(((curLevel - 1) * 50) + (Math.min(completedAtLevel, goal) / goal) * 50));

    const metaText =
      curLevel < 3
        ? `再完成 ${Math.max(0, goal - completedAtLevel)} 場解鎖 Lv.${curLevel + 1}`
        : '最高挑戰階段・可自由切換';

    return `
      <div class="level-banner">
        <div class="level-stepper" role="group" aria-label="循序難度階梯">
          ${[1, 2, 3]
            .map((lv) => {
              const info = LEVELS[lv];
              const isCurrent = lv === curLevel;
              const isUnlocked = lv <= state.settings.unlockedLevel;
              return `
                <button type="button"
                  class="level-step-btn${isCurrent ? ' is-current' : ''}"
                  data-select-level="${lv}"
                  aria-pressed="${isCurrent}"
                  title="${info.fullTitle}">
                  <span class="level-step-top">
                    <span class="level-step-label">${info.shortLabel} ${info.title}</span>
                    <span>${isCurrent ? '●' : isUnlocked ? '✓' : '○'}</span>
                  </span>
                </button>
              `;
            })
            .join('')}
        </div>
        <div class="level-progress-track" aria-hidden="true">
          <div class="level-progress-fill" style="width: ${progressPct}%"></div>
        </div>
        <div class="level-progress-meta">
          <span>${LEVELS[curLevel].toeic} · ${LEVELS[curLevel].shortDesc}</span>
          <span>${metaText}</span>
        </div>
      </div>
    `;
  }

  renderFeedbackCard(msg) {
    const fb = msg.feedback;
    if (!fb) return '';
    const isOpen = this.openFeedbackIds.has(msg.id);
    const kindClass = fb.isPraise ? 'is-praise' : 'is-tip';
    const speakId = `fb_${msg.id}`;

    return `
      <div class="feedback-card ${kindClass}${isOpen ? ' is-open' : ''}">
        <button type="button"
          class="feedback-summary"
          data-toggle-feedback="${escapeHtml(msg.id)}"
          aria-expanded="${isOpen}">
          <span class="feedback-summary-left">
            <span class="feedback-pill">${escapeHtml(fb.tag || '單點建議')}</span>
            <span>${fb.isPraise ? '單點精準回饋・點看地道升級句' : '單點精準回饋・1 個關鍵優化'}</span>
          </span>
          <svg class="feedback-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </button>
        <div class="feedback-body">
          <p class="feedback-praise">${escapeHtml(fb.praise)}</p>
          <div class="feedback-better-box">
            <div class="feedback-better-label">更道地的說法</div>
            <div class="feedback-better-text">${escapeHtml(fb.better)}</div>
          </div>
          <p class="feedback-reason">${escapeHtml(fb.reason)}</p>
          <div class="feedback-footer">
            <button type="button"
              class="mini-action-btn${this.speakingId === speakId ? ' is-speaking' : ''}"
              data-speak-id="${escapeHtml(speakId)}"
              data-speak-text="${escapeHtml(fb.better)}"
              data-default-label="聽道地發音">
              <span aria-hidden="true">🔊</span>
              <span class="speak-btn-text">${this.speakingId === speakId ? '停止' : '聽道地發音'}</span>
            </button>
            <span class="tag-chip is-success">✓ 已收錄至複習卡</span>
          </div>
        </div>
      </div>
    `;
  }

  renderHintStrip(scenario, session, level) {
    if (session.completed) return '';
    const turn = scenario.turns[Math.min(session.step, scenario.turns.length - 1)];
    if (!turn) return '';

    const collapsedClass = this.isHintCollapsed ? ' is-collapsed' : '';
    const toggleLabel = this.isHintCollapsed ? '展開 ▸' : '收起 ▾';

    if (level === 1) {
      return `
        <div id="roleplay-hint-strip" class="hint-strip${collapsedClass}">
          <button type="button" id="roleplay-hint-toggle" class="hint-strip-toggle" aria-expanded="${!this.isHintCollapsed}">
            <span class="hint-label">💡 Lv.1 中文提示與參考句型</span>
            <span class="hint-toggle-pill">${toggleLabel}</span>
          </button>
          <div class="hint-body">
            <div class="hint-content">${escapeHtml(turn.hintZh)}</div>
            <div class="hint-sub-note">點擊下方句型可直接填入</div>
            <button type="button" class="hint-template-btn" data-fill-template="${escapeHtml(turn.template)}">
              「${escapeHtml(turn.template)}」
            </button>
          </div>
        </div>
      `;
    }

    if (level === 2) {
      return `
        <div id="roleplay-hint-strip" class="hint-strip${collapsedClass}">
          <button type="button" id="roleplay-hint-toggle" class="hint-strip-toggle" aria-expanded="${!this.isHintCollapsed}">
            <span class="hint-label">🔑 Lv.2 關鍵字提示</span>
            <span class="hint-toggle-pill">${toggleLabel}</span>
          </button>
          <div class="hint-body">
            <div class="hint-sub-note" style="margin-top: 0;">試著用以下關鍵字自己組句</div>
            <div class="hint-keywords">
              ${(turn.keywords || []).map((kw) => `<span class="hint-keyword">${escapeHtml(kw)}</span>`).join('')}
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div id="roleplay-hint-strip" class="hint-strip${collapsedClass}">
        <button type="button" id="roleplay-hint-toggle" class="hint-strip-toggle" aria-expanded="${!this.isHintCollapsed}">
          <span class="hint-label">🔥 Lv.3 挑戰模式</span>
          <span class="hint-toggle-pill">${toggleLabel}</span>
        </button>
        <div class="hint-body">
          <div class="hint-content">無提示自由對答，大膽說出你的想法！</div>
        </div>
      </div>
    `;
  }

  render({ preserveFocus = false, scrollBottom = false } = {}) {
    const state = store.getState();
    const scenarioId = state.roleplay.activeScenarioId || 'daily';
    const scenario = getScenarioById(scenarioId);
    const session = store.getSession(scenarioId) || { step: 0, completed: false, messages: [] };
    const level = state.settings.level;
    const rate = state.settings.speechRate;
    const hasKey = Boolean(state.settings.geminiApiKey);

    const prevInputVal = this.root.querySelector('#roleplay-input')?.value || '';

    this.root.innerHTML = `
      ${this.renderLevelBanner(state)}

      <div class="scenario-bar" role="tablist" aria-label="情境選擇">
        ${SCENARIOS.map((sc) => {
          const scSession = state.roleplay.sessions?.[sc.id];
          const isActive = sc.id === scenarioId;
          return `
            <button type="button"
              class="scenario-chip${isActive ? ' is-active' : ''}"
              data-scenario-id="${sc.id}"
              role="tab"
              aria-selected="${isActive}">
              <span aria-hidden="true">${sc.emoji}</span>
              <span>${escapeHtml(sc.name)}</span>
              ${scSession?.completed ? '<span class="chip-done" title="已完成"></span>' : ''}
            </button>
          `;
        }).join('')}
      </div>

      <div class="chat-toolbar">
        <div class="speed-group" role="group" aria-label="朗讀語速">
          <span class="speed-label">語速</span>
          ${SPEECH_RATES.map(
            (r) => `
              <button type="button"
                class="speed-btn${Number(rate) === r ? ' is-active' : ''}"
                data-speed-rate="${r}"
                aria-pressed="${Number(rate) === r}">${r === 1 ? '1.0' : r}x</button>
            `
          ).join('')}
        </div>
        <span class="engine-badge" title="${hasKey ? '使用本地設定的 Gemini API Key' : '未設定 API Key，自動啟用離線智慧腳本模擬器'}">
          <span class="engine-dot"></span>
          <span>${hasKey ? 'Gemini AI' : '離線導師'}</span>
        </span>
      </div>

      <div class="chat-stream chat-container" id="roleplay-chat-stream">
        <div class="chat-intro-card">
          <div class="chat-intro-info">
            <strong>${escapeHtml(scenario.emoji)} ${escapeHtml(scenario.roleTitle)}</strong>
            <div>${escapeHtml(scenario.summary)}</div>
          </div>
          <button type="button" id="roleplay-reset-btn" class="btn btn-secondary btn-sm intro-reset-btn">重來</button>
        </div>

        ${session.messages
          .map((msg) => {
            if (msg.role === 'tutor') {
              const showZh = level === 1 || this.revealedZhIds.has(msg.id);
              const isSpk = this.speakingId === msg.id;
              return `
                <div class="msg-row is-tutor">
                  <div class="msg-meta">
                    <span class="msg-avatar">T</span>
                    <span>Toko 導師</span>
                  </div>
                  <div class="msg-bubble">
                    <div>${escapeHtml(msg.text)}</div>
                    ${showZh && msg.zh ? `<div class="msg-zh">${escapeHtml(msg.zh)}</div>` : ''}
                    <div class="msg-actions">
                      <button type="button"
                        class="mini-action-btn${isSpk ? ' is-speaking' : ''}"
                        data-speak-id="${escapeHtml(msg.id)}"
                        data-speak-text="${escapeHtml(msg.text)}"
                        data-default-label="朗讀">
                        <span aria-hidden="true">🔊</span>
                        <span class="speak-btn-text">${isSpk ? '停止' : '朗讀'}</span>
                      </button>
                      ${
                        msg.zh && level > 1
                          ? `<button type="button" class="mini-action-btn" data-toggle-zh="${escapeHtml(msg.id)}">
                              ${showZh ? '隱藏中文' : '看中文翻譯'}
                            </button>`
                          : ''
                      }
                    </div>
                  </div>
                </div>
              `;
            }

            return `
              <div class="msg-row is-user">
                <div class="msg-meta"><span>你</span></div>
                <div class="msg-bubble">${escapeHtml(msg.text)}</div>
                ${this.renderFeedbackCard(msg)}
              </div>
            `;
          })
          .join('')}

        ${
          this.isSending
            ? `<div class="msg-row is-tutor"><div class="msg-bubble">Toko 正在聆聽與思考回饋…</div></div>`
            : ''
        }

        ${
          session.completed
            ? `
              <div class="scenario-complete-banner">
                <h3>🎉 情境對話完成！</h3>
                <p>重點單字與修正句型已自動整理到「複習」分頁。</p>
                <div class="scenario-complete-actions">
                  <button type="button" id="roleplay-retry-btn" class="btn btn-secondary btn-sm">再練一次</button>
                  <button type="button" id="roleplay-next-scenario-btn" class="btn btn-primary btn-sm">下一個情境 →</button>
                </div>
              </div>
            `
            : ''
        }
      </div>

      ${this.renderHintStrip(scenario, session, level)}

      <div class="composer">
        <div class="composer-input-wrap">
          <input type="text"
            id="roleplay-input"
            class="composer-input"
            placeholder="${session.completed ? '已完成，可切換其他情境' : '輸入英文或按麥克風...'}"
            autocomplete="off"
            value="${escapeHtml(prevInputVal)}"
            ${this.isSending || session.completed ? 'disabled' : ''} />
          <button type="button"
            id="roleplay-send-btn"
            class="composer-send"
            aria-label="送出回覆"
            ${this.isSending || session.completed ? 'disabled' : ''}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
        <button type="button"
          id="roleplay-mic-btn"
          class="mic-btn${this.isListening ? ' is-listening' : ''}"
          aria-label="語音輸入"
          aria-pressed="${this.isListening}"
          ${this.isSending || session.completed ? 'disabled' : ''}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="9" y="2" width="6" height="12" rx="3"></rect>
            <path d="M5 10a7 7 0 0 0 14 0"></path>
            <line x1="12" y1="19" x2="12" y2="22"></line>
          </svg>
        </button>
      </div>
    `;

    if (scrollBottom) {
      const stream = this.root.querySelector('#roleplay-chat-stream');
      if (stream) {
        stream.scrollTop = stream.scrollHeight;
      }
    }
    if (preserveFocus) {
      this.root.querySelector('#roleplay-input')?.focus();
    }
  }
}
