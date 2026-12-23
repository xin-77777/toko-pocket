/**
 * Toko Pocket — Global Configuration & Pedagogy Constants
 */

export const APP_VERSION = 'v1.0.1';
export const SCHEMA_VERSION = 1;
export const STORAGE_KEY = 'toko_pocket_state_v1';

export const SPEECH_RATES = [0.75, 0.85, 0.95, 1.0];

export const LEVELS = {
  1: {
    id: 1,
    shortLabel: 'Lv.1',
    title: '暖身',
    fullTitle: 'Lv.1 暖身（TOEIC 600）',
    cefr: 'CEFR B1',
    toeic: 'TOEIC 600',
    defaultRate: 0.85,
    hintMode: 'full',
    shortDesc: '短句・中文與句型提示',
    detail: '6–12 字高頻日常短句，0.85x 語速，附中文提示與參考句型。',
    unlockGoal: 2,
  },
  2: {
    id: 2,
    shortLabel: 'Lv.2',
    title: '進階',
    fullTitle: 'Lv.2 進階（TOEIC 750）',
    cefr: 'CEFR B1+–B2',
    toeic: 'TOEIC 750',
    defaultRate: 0.95,
    hintMode: 'keywords',
    shortDesc: '自然連音・關鍵字提示',
    detail: '10–16 字自然連音句子，0.95x 語速，僅提供英文關鍵字提示。',
    unlockGoal: 2,
  },
  3: {
    id: 3,
    shortLabel: 'Lv.3',
    title: '挑戰',
    fullTitle: 'Lv.3 挑戰（TOEIC 860+）',
    cefr: 'CEFR B2–C1',
    toeic: 'TOEIC 860+',
    defaultRate: 1.0,
    hintMode: 'none',
    shortDesc: '地道慣用語・無提示自由答',
    detail: '口語慣用語與轉折詞，1.0x 原速，無提示自由對答。',
    unlockGoal: 0,
  },
};

export const SEED_FLASHCARDS = [
  {
    id: 'card_seed_1',
    front: "I'd like the grilled salmon with steamed vegetables, please.",
    back: '我想要點烤鮭魚佐清蒸蔬菜，謝謝。',
    note: "點餐時用 I'd like 比 I want 更禮貌自然。",
    source: '餐廳點餐',
    level: 1,
    status: 'learning',
    createdAt: 1734912000000,
    reviewCount: 0,
  },
  {
    id: 'card_seed_2',
    front: "I'm here for a five-day vacation.",
    back: '我來這裡進行五天的度假。',
    note: '海關問旅遊目的時，用 for + 目的簡潔清楚。',
    source: '機場海關',
    level: 1,
    status: 'learning',
    createdAt: 1734912001000,
    reviewCount: 0,
  },
  {
    id: 'card_seed_3',
    front: 'Could I have a late check-out at noon?',
    back: '請問我可以延後到中午十二點退房嗎？',
    note: 'Could I have... 是飯店櫃檯最萬用的禮貌請求句型。',
    source: '飯店入住',
    level: 1,
    status: 'learning',
    createdAt: 1734912002000,
    reviewCount: 0,
  },
  {
    id: 'card_seed_4',
    front: 'Is this purchase eligible for a tax refund?',
    back: '這筆消費符合退稅資格嗎？',
    note: 'be eligible for 表示「符合……的資格」，旅遊購物超實用。',
    source: '購物退稅',
    level: 2,
    status: 'learning',
    createdAt: 1734912003000,
    reviewCount: 0,
  },
  {
    id: 'card_seed_5',
    front: 'My week has been pretty hectic, to be honest.',
    back: '老實說，我這週過得滿忙碌緊湊的。',
    note: 'hectic 比 busy 更有「忙得團團轉」的地道感，結尾加 to be honest 更口語。',
    source: '日常聊天',
    level: 2,
    status: 'learning',
    createdAt: 1734912004000,
    reviewCount: 0,
  },
];
