/**
 * Toko Pocket — Tab 3: Review Flashcards View
 */

import { store } from '../store.js';
import { speak, stopSpeaking } from '../speech.js';
import { showToast } from './toast.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class ReviewView {
  constructor(rootEl) {
    this.root = rootEl;
    this.filter = 'all'; // 'all' | 'learning' | 'mastered'
    this.currentIndex = 0;
    this.isFlipped = false;
    this.isFilterCollapsed = false;

    this.bindEvents();
    this.render();
  }

  getFilteredCards() {
    const all = store.getState().flashcards || [];
    if (this.filter === 'learning') return all.filter((c) => c.status !== 'mastered');
    if (this.filter === 'mastered') return all.filter((c) => c.status === 'mastered');
    return all;
  }

  bindEvents() {
    this.root.addEventListener('click', (e) => {
      if (e.target.closest('#review-filter-toggle')) {
        this.isFilterCollapsed = !this.isFilterCollapsed;
        this.render();
        return;
      }

      const filterBtn = e.target.closest('[data-card-filter]');
      if (filterBtn) {
        this.filter = filterBtn.dataset.cardFilter;
        this.currentIndex = 0;
        this.isFlipped = false;
        this.render();
        return;
      }

      const speakBtn = e.target.closest('[data-card-speak]');
      if (speakBtn) {
        e.stopPropagation();
        const text = speakBtn.dataset.cardSpeak;
        speak(text, store.getState().settings.speechRate, {
          onError: (msg) => showToast(msg, 'error'),
        });
        return;
      }

      if (e.target.closest('#flashcard-flip-box')) {
        this.isFlipped = !this.isFlipped;
        const cardEl = this.root.querySelector('#flashcard-flip-box');
        if (cardEl) cardEl.classList.toggle('is-flipped', this.isFlipped);
        return;
      }

      if (e.target.closest('#card-prev-btn')) {
        const cards = this.getFilteredCards();
        if (cards.length > 0) {
          this.currentIndex = (this.currentIndex - 1 + cards.length) % cards.length;
          this.isFlipped = false;
          stopSpeaking();
          this.render();
        }
        return;
      }

      if (e.target.closest('#card-next-btn')) {
        const cards = this.getFilteredCards();
        if (cards.length > 0) {
          this.currentIndex = (this.currentIndex + 1) % cards.length;
          this.isFlipped = false;
          stopSpeaking();
          this.render();
        }
        return;
      }

      const markBtn = e.target.closest('[data-mark-status]');
      if (markBtn) {
        const cardId = markBtn.dataset.cardId;
        const status = markBtn.dataset.markStatus;
        store.updateFlashcardStatus(cardId, status);
        this.isFlipped = false;
        showToast(status === 'mastered' ? '已標記為「已記住」✓' : '已標記為「再練一次」', status === 'mastered' ? 'success' : 'default');
        const nextCards = this.getFilteredCards();
        if (nextCards.length > 0) {
          this.currentIndex = this.currentIndex % nextCards.length;
        } else {
          this.currentIndex = 0;
        }
        this.render();
        return;
      }

      const jumpRow = e.target.closest('[data-jump-index]');
      if (jumpRow) {
        this.currentIndex = Number(jumpRow.dataset.jumpIndex) || 0;
        this.isFlipped = false;
        this.render();
      }
    });
  }

  render() {
    const allCards = store.getState().flashcards || [];
    const learningCount = allCards.filter((c) => c.status !== 'mastered').length;
    const masteredCount = allCards.filter((c) => c.status === 'mastered').length;
    const cards = this.getFilteredCards();

    if (this.currentIndex >= cards.length) {
      this.currentIndex = Math.max(0, cards.length - 1);
    }

    const activeCard = cards[this.currentIndex] || null;
    const filterLabelMap = {
      all: `全部 (${allCards.length})`,
      learning: `待練習 (${learningCount})`,
      mastered: `已記住 (${masteredCount})`,
    };

    this.root.innerHTML = `
      <div class="panel-scroll">
        <div class="aux-drawer${this.isFilterCollapsed ? ' is-collapsed' : ''}">
          <button type="button" id="review-filter-toggle" class="aux-drawer-toggle" aria-expanded="${!this.isFilterCollapsed}">
            <span class="aux-drawer-title">🔍 篩選：${filterLabelMap[this.filter]}</span>
            <span class="hint-toggle-pill">${this.isFilterCollapsed ? '展開 ▸' : '收起 ▾'}</span>
          </button>
          <div class="aux-drawer-body">
            <div class="filter-pills" role="tablist" aria-label="單字卡篩選">
              <button type="button" class="filter-pill${this.filter === 'all' ? ' is-active' : ''}" data-card-filter="all">
                全部 (${allCards.length})
              </button>
              <button type="button" class="filter-pill${this.filter === 'learning' ? ' is-active' : ''}" data-card-filter="learning">
                待練習 (${learningCount})
              </button>
              <button type="button" class="filter-pill${this.filter === 'mastered' ? ' is-active' : ''}" data-card-filter="mastered">
                已記住 (${masteredCount})
              </button>
            </div>
          </div>
        </div>

        ${
          activeCard
            ? `
              <div class="flashcard-stage">
                <div id="flashcard-flip-box"
                  class="flashcard-card${this.isFlipped ? ' is-flipped' : ''}"
                  role="button"
                  tabindex="0"
                  aria-label="點擊翻轉單字卡">
                  <div class="flashcard-face flashcard-front">
                    <div class="flashcard-face-top">
                      <span class="tag-chip is-accent">Lv.${activeCard.level || 1} · ${escapeHtml(activeCard.source || '對話')}</span>
                      <span class="tag-chip${activeCard.status === 'mastered' ? ' is-success' : ''}">
                        ${activeCard.status === 'mastered' ? '✓ 已記住' : '待練習'}
                      </span>
                    </div>
                    <div class="flashcard-center">
                      <p class="flashcard-front-text">${escapeHtml(activeCard.front)}</p>
                      <button type="button"
                        class="btn btn-secondary btn-sm"
                        data-card-speak="${escapeHtml(activeCard.front)}">
                        🔊 朗讀發音
                      </button>
                    </div>
                    <div class="flashcard-hint">點擊卡片翻面查看中文與用法提示</div>
                  </div>

                  <div class="flashcard-face flashcard-back">
                    <div class="flashcard-face-top">
                      <span class="tag-chip">中文解析與記憶點</span>
                      <span class="tag-chip">複習 ${activeCard.reviewCount || 0} 次</span>
                    </div>
                    <div class="flashcard-center">
                      <p class="flashcard-back-zh">${escapeHtml(activeCard.back)}</p>
                      <p class="flashcard-note">${escapeHtml(activeCard.note || '搭配語音多唸幾次，建立自然口說反射！')}</p>
                    </div>
                    <div class="flashcard-hint">點擊卡片翻回英文正面</div>
                  </div>
                </div>
              </div>

              <div class="flashcard-pager">
                <button type="button" id="card-prev-btn" class="btn btn-secondary btn-sm">← 上一張</button>
                <span>第 ${this.currentIndex + 1} / ${cards.length} 張</span>
                <button type="button" id="card-next-btn" class="btn btn-secondary btn-sm">下一張 →</button>
              </div>

              <div class="flashcard-actions">
                <button type="button"
                  class="btn btn-secondary"
                  data-mark-status="learning"
                  data-card-id="${escapeHtml(activeCard.id)}">
                  🔁 再練一次
                </button>
                <button type="button"
                  class="btn btn-success"
                  data-mark-status="mastered"
                  data-card-id="${escapeHtml(activeCard.id)}">
                  ✓ 已記住
                </button>
              </div>

              <div class="section-head">
                <h3 class="section-title">收錄清單</h3>
                <span class="section-sub">對話中自動收錄重點句型</span>
              </div>
              <div class="deck-list">
                ${cards
                  .map(
                    (c, idx) => `
                      <button type="button"
                        class="deck-row${idx === this.currentIndex ? ' is-selected' : ''}"
                        data-jump-index="${idx}">
                        <div class="deck-row-main">
                          <div class="deck-row-en">${escapeHtml(c.front)}</div>
                          <div class="deck-row-zh">${escapeHtml(c.back)}</div>
                        </div>
                        <span class="tag-chip${c.status === 'mastered' ? ' is-success' : ''}">
                          ${c.status === 'mastered' ? '已記住' : '待練'}
                        </span>
                      </button>
                    `
                  )
                  .join('')}
              </div>
            `
            : `
              <div class="card empty-state">
                <div style="font-size: 32px;">🗂️</div>
                <p>${this.filter === 'mastered' ? '還沒有標記為「已記住」的卡片，翻完卡片點「已記住」累積成就吧！' : '目前沒有符合條件的單字卡，去「對話」分頁聊聊就能自動收錄！'}</p>
              </div>
            `
        }
      </div>
    `;
  }
}
