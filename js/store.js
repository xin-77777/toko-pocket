/**
 * Toko Pocket — LocalStorage State Store, Progression, Streak & Backup Manager
 */

import { APP_VERSION, LEVELS, SCHEMA_VERSION, SEED_FLASHCARDS, STORAGE_KEY } from './config.js';

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDateDiffDays(dateStrA, dateStrB) {
  if (!dateStrA || !dateStrB) return Infinity;
  const a = new Date(`${dateStrA}T00:00:00`);
  const b = new Date(`${dateStrB}T00:00:00`);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    appVersion: APP_VERSION,
    settings: {
      level: 1,
      unlockedLevel: 1,
      speechRate: LEVELS[1].defaultRate,
      theme: 'auto', // 'auto' | 'light' | 'dark'
      geminiApiKey: '',
      autoSpeak: true,
    },
    stats: {
      totalTurns: 0,
      completedScenarios: 0,
      completedByLevel: { 1: 0, 2: 0, 3: 0 },
      shadowingDone: 0,
      streakDays: 0,
      lastPracticeDate: null,
    },
    roleplay: {
      activeScenarioId: 'daily',
      sessions: {},
    },
    flashcards: SEED_FLASHCARDS.map((card) => ({ ...card })),
  };
}

function mergeWithDefaults(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const settings = { ...base.settings, ...(raw.settings || {}) };
  settings.level = [1, 2, 3].includes(Number(settings.level)) ? Number(settings.level) : 1;
  settings.unlockedLevel = [1, 2, 3].includes(Number(settings.unlockedLevel))
    ? Math.max(Number(settings.unlockedLevel), settings.level)
    : settings.level;
  settings.speechRate = typeof settings.speechRate === 'number' ? settings.speechRate : LEVELS[settings.level].defaultRate;
  settings.theme = ['auto', 'light', 'dark'].includes(settings.theme) ? settings.theme : 'auto';
  settings.geminiApiKey = typeof settings.geminiApiKey === 'string' ? settings.geminiApiKey : '';
  settings.autoSpeak = typeof settings.autoSpeak === 'boolean' ? settings.autoSpeak : true;

  const rawStats = raw.stats || {};
  const stats = {
    ...base.stats,
    ...rawStats,
    completedByLevel: {
      1: Number(rawStats.completedByLevel?.[1] || 0),
      2: Number(rawStats.completedByLevel?.[2] || 0),
      3: Number(rawStats.completedByLevel?.[3] || 0),
    },
  };

  const roleplay = {
    activeScenarioId: typeof raw.roleplay?.activeScenarioId === 'string' ? raw.roleplay.activeScenarioId : 'daily',
    sessions: raw.roleplay?.sessions && typeof raw.roleplay.sessions === 'object' ? raw.roleplay.sessions : {},
  };

  const flashcards = Array.isArray(raw.flashcards) ? raw.flashcards : base.flashcards;

  return {
    schemaVersion: SCHEMA_VERSION,
    appVersion: APP_VERSION,
    settings,
    stats,
    roleplay,
    flashcards,
  };
}

class Store {
  constructor() {
    this.listeners = new Set();
    this.state = this.load();
  }

  load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return mergeWithDefaults(JSON.parse(raw));
    } catch (err) {
      console.warn('[Store] Failed to parse localStorage, resetting to default:', err);
      return createDefaultState();
    }
  }

  save() {
    try {
      this.state.appVersion = APP_VERSION;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.error('[Store] Failed to save localStorage:', err);
    }
  }

  getState() {
    return this.state;
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.save();
    for (const listener of this.listeners) {
      try {
        listener(this.state);
      } catch (err) {
        console.error('[Store] Listener error:', err);
      }
    }
  }

  touchPracticeStreak() {
    const today = getTodayKey();
    const last = this.state.stats.lastPracticeDate;
    if (last === today) return;

    const diff = getDateDiffDays(last, today);
    if (diff === 1) {
      this.state.stats.streakDays += 1;
    } else {
      this.state.stats.streakDays = 1;
    }
    this.state.stats.lastPracticeDate = today;
  }

  setLevel(level, { autoAdjustRate = true } = {}) {
    const target = [1, 2, 3].includes(Number(level)) ? Number(level) : 1;
    this.state.settings.level = target;
    if (target > this.state.settings.unlockedLevel) {
      this.state.settings.unlockedLevel = target;
    }
    if (autoAdjustRate) {
      this.state.settings.speechRate = LEVELS[target].defaultRate;
    }
    this.notify();
  }

  setSpeechRate(rate) {
    this.state.settings.speechRate = Number(rate);
    this.notify();
  }

  setTheme(theme) {
    if (!['auto', 'light', 'dark'].includes(theme)) return;
    this.state.settings.theme = theme;
    this.notify();
  }

  setGeminiApiKey(key) {
    this.state.settings.geminiApiKey = (key || '').trim();
    this.notify();
  }

  setAutoSpeak(enabled) {
    this.state.settings.autoSpeak = Boolean(enabled);
    this.notify();
  }

  setActiveScenario(scenarioId) {
    this.state.roleplay.activeScenarioId = scenarioId;
    this.notify();
  }

  getSession(scenarioId) {
    return this.state.roleplay.sessions[scenarioId] || null;
  }

  saveSession(scenarioId, sessionData) {
    this.state.roleplay.sessions[scenarioId] = sessionData;
    this.notify();
  }

  recordTurn() {
    this.touchPracticeStreak();
    this.state.stats.totalTurns += 1;
    this.notify();
  }

  /**
   * Records scenario completion and evaluates progressive level unlock.
   * Returns { leveledUp: boolean, newLevel: number | null }
   */
  recordScenarioComplete() {
    this.touchPracticeStreak();
    const curLevel = this.state.settings.level;
    this.state.stats.completedScenarios += 1;
    this.state.stats.completedByLevel[curLevel] = (this.state.stats.completedByLevel[curLevel] || 0) + 1;

    let leveledUp = false;
    let newLevel = null;
    const goal = LEVELS[curLevel].unlockGoal;

    if (goal > 0 && curLevel < 3 && this.state.stats.completedByLevel[curLevel] >= goal) {
      const next = curLevel + 1;
      if (this.state.settings.unlockedLevel < next) {
        this.state.settings.unlockedLevel = next;
        this.state.settings.level = next;
        this.state.settings.speechRate = LEVELS[next].defaultRate;
        leveledUp = true;
        newLevel = next;
      }
    }

    this.notify();
    return { leveledUp, newLevel };
  }

  recordShadowingPractice() {
    this.touchPracticeStreak();
    this.state.stats.shadowingDone += 1;
    this.notify();
  }

  addFlashcard({ front, back, note = '', source = '對話練習', level = null }) {
    const cleanFront = (front || '').trim();
    if (!cleanFront) return { added: false };

    const exists = this.state.flashcards.some(
      (c) => c.front.trim().toLowerCase() === cleanFront.toLowerCase()
    );
    if (exists) return { added: false, duplicate: true };

    const card = {
      id: `card_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      front: cleanFront,
      back: (back || '對話中收錄的實用表達').trim(),
      note: (note || '').trim(),
      source,
      level: level || this.state.settings.level,
      status: 'learning',
      createdAt: Date.now(),
      reviewCount: 0,
    };
    this.state.flashcards.unshift(card);
    this.notify();
    return { added: true, card };
  }

  updateFlashcardStatus(cardId, status) {
    const card = this.state.flashcards.find((c) => c.id === cardId);
    if (!card) return;
    card.status = status === 'mastered' ? 'mastered' : 'learning';
    card.reviewCount = (card.reviewCount || 0) + 1;
    this.touchPracticeStreak();
    this.notify();
  }

  deleteFlashcard(cardId) {
    this.state.flashcards = this.state.flashcards.filter((c) => c.id !== cardId);
    this.notify();
  }

  exportBackupJSON() {
    const payload = {
      ...this.state,
      exportedAt: new Date().toISOString(),
    };
    return JSON.stringify(payload, null, 2);
  }

  importBackupJSON(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'JSON 格式無效。' };
      }
      if (!parsed.settings || !parsed.stats || !Array.isArray(parsed.flashcards)) {
        return { ok: false, error: '備份檔缺少必要欄位（settings / stats / flashcards）。' };
      }
      this.state = mergeWithDefaults(parsed);
      this.notify();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: '無法解析 JSON 檔案，請確認檔案未損毀。' };
    }
  }
}

export const store = new Store();
