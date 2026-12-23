/**
 * Toko Pocket — Main Application Entry
 */

import { LEVELS } from './config.js';
import { store } from './store.js';
import { stopSpeaking, stopListening } from './speech.js';
import { RoleplayView } from './ui/roleplay-view.js';
import { ShadowingView } from './ui/shadowing-view.js';
import { ReviewView } from './ui/review-view.js';
import { SettingsView } from './ui/settings-view.js';
import { showToast } from './ui/toast.js';

let activeTab = 'roleplay';

function applyTheme(theme) {
  const mode = ['auto', 'light', 'dark'].includes(theme) ? theme : 'auto';
  document.documentElement.dataset.theme = mode;

  const isDarkEffective =
    mode === 'dark' ||
    (mode === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDarkEffective ? '#171513' : '#FAF7F2');
  }

  const iconEl = document.getElementById('header-theme-icon');
  if (iconEl) {
    iconEl.textContent = isDarkEffective ? '☀️' : '🌙';
  }
}

function updateHeaderAndBadges(state) {
  const lv = state.settings.level;
  const levelPill = document.getElementById('header-level-pill');
  if (levelPill) {
    levelPill.textContent = `${LEVELS[lv].shortLabel} · ${LEVELS[lv].title}`;
  }

  const pendingCards = (state.flashcards || []).filter((c) => c.status !== 'mastered').length;
  const badge = document.getElementById('nav-review-badge');
  if (badge) {
    if (pendingCards > 0) {
      badge.textContent = pendingCards > 99 ? '99+' : String(pendingCards);
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
  }
}

function switchTab(tabName) {
  if (!['roleplay', 'shadowing', 'review', 'settings'].includes(tabName)) return;
  if (tabName !== activeTab) {
    stopSpeaking();
    stopListening();
  }
  activeTab = tabName;

  document.querySelectorAll('.tab-panel').forEach((panel) => {
    const isMatch = panel.id === `tab-${tabName}`;
    panel.classList.toggle('is-active', isMatch);
    panel.setAttribute('aria-hidden', String(!isMatch));
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    const isMatch = btn.dataset.tab === tabName;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-current', isMatch ? 'page' : 'false');
  });
}

async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register('./sw.js', { scope: './' });
  } catch (err) {
    console.warn('[PWA] Service Worker registration skipped:', err);
  }
}

function applyOptionalFontScale() {
  try {
    const scale = Number(new URLSearchParams(window.location.search).get('fontScale'));
    if (Number.isFinite(scale) && scale >= 100 && scale <= 140) {
      document.documentElement.style.fontSize = `${scale}%`;
    }
  } catch {
    // Ignore URL parsing errors
  }
}

function bootstrap() {
  applyOptionalFontScale();
  const initialState = store.getState();
  applyTheme(initialState.settings.theme);
  updateHeaderAndBadges(initialState);

  const roleplayView = new RoleplayView(document.getElementById('tab-roleplay'));
  const shadowingView = new ShadowingView(document.getElementById('tab-shadowing'));
  const reviewView = new ReviewView(document.getElementById('tab-review'));
  const settingsView = new SettingsView(document.getElementById('tab-settings'), {
    onThemeChange: applyTheme,
  });

  store.subscribe((nextState) => {
    applyTheme(nextState.settings.theme);
    updateHeaderAndBadges(nextState);
    roleplayView.render();
    shadowingView.render();
    reviewView.render();
    settingsView.render();
  });

  // Bottom Navigation
  document.getElementById('bottom-nav')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-item[data-tab]');
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });

  // Header Level Pill jumps to Settings difficulty card
  document.getElementById('header-level-pill')?.addEventListener('click', () => {
    switchTab('settings');
  });

  // Header Quick Theme Toggle
  document.getElementById('header-theme-btn')?.addEventListener('click', () => {
    const cur = store.getState().settings.theme;
    const isDarkNow =
      cur === 'dark' ||
      (cur === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const next = isDarkNow ? 'light' : 'dark';
    store.setTheme(next);
    showToast(next === 'dark' ? '已切換為深色模式' : '已切換為淺色模式');
  });

  // Listen for OS theme changes when in 'auto' mode
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener?.('change', () => {
      if (store.getState().settings.theme === 'auto') {
        applyTheme('auto');
      }
    });
  }

  switchTab('roleplay');
  registerServiceWorker();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
