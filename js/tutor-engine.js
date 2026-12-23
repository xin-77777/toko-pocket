/**
 * Toko Pocket — Dual-Engine AI Tutor
 * Engine A: Gemini API (optional, user-supplied key in localStorage only)
 * Engine B: Smart Offline Script Simulator + Single-Point Grammar/Wording Coach
 */

import { LEVELS } from './config.js';
import { getScenarioById } from './data/scenarios.js';

/**
 * Single-point grammar & wording analyzer for the offline tutor.
 * Always returns strictly ONE most impactful point to avoid learner overwhelm.
 */
export function analyzeSinglePoint(userText, scenario, turnIndex, level) {
  const raw = (userText || '').trim();
  const lower = raw.toLowerCase();
  const words = raw.split(/\s+/).filter(Boolean);
  const currentTurn = scenario.turns[Math.min(turnIndex, scenario.turns.length - 1)];
  const targetUpgrade = currentTurn?.nativeUpgrade?.[level] || currentTurn?.template || "That sounds great!";

  // Rule 1: "very like" / "very love"
  if (/\bvery\s+(like|love|enjoy)\b/i.test(lower)) {
    const fixed = raw.replace(/\bvery\s+(like|love|enjoy)\b/gi, 'really $1');
    return {
      isPraise: false,
      tag: '用詞微調',
      praise: '意思表達得很清楚！只要調整一個副詞就會超自然：',
      better: fixed,
      reason: '英文中 very 不能直接修飾動詞 like / love，改用 really 會自然許多。',
      card: {
        front: fixed,
        back: '我真的很喜歡……（自然說法）',
        note: '修飾動詞 like / love / enjoy 時用 really，不要用 very。',
      },
    };
  }

  // Rule 2: "I am agree"
  if (/\bi\s*(am|'m)\s+agree\b/i.test(lower)) {
    const fixed = raw.replace(/\bi\s*(am|'m)\s+agree\b/gi, 'I agree');
    return {
      isPraise: false,
      tag: '文法微調',
      praise: '回應很流暢！這裡有個常見小細節幫你順一下：',
      better: fixed,
      reason: 'agree 本身就是動詞，不需要再加 be 動詞 am，直接說 I agree 即可。',
      card: {
        front: 'I completely agree with you.',
        back: '我完全同意你的看法。',
        note: 'agree 是動詞，直接說 I agree，不加 am。',
      },
    };
  }

  // Rule 3: "because ... so ..." double conjunction
  if (/\bbecause\b.*\bso\b/i.test(lower)) {
    const fixed = raw.replace(/,?\s*\bso\b\s+/i, ', ');
    return {
      isPraise: false,
      tag: '句型精簡',
      praise: '邏輯很完整！英文句子裡只要留一個連接詞就更地道了：',
      better: fixed,
      reason: '英文中 because 和 so 不能同時出現在同一個句子裡，擇一使用即可。',
      card: {
        front: fixed,
        back: '避免 because 與 so 並用的自然句',
        note: '英文不像中文「因為……所以……」，because 與 so 只能選一個。',
      },
    };
  }

  // Rule 4: "want go / want eat / want buy" missing "to"
  if (/\bwant\s+(go|eat|buy|stay|order|try|check|pay|visit|meet|sleep|rest)\b/i.test(lower)) {
    const fixed = raw.replace(/\bwant\s+(go|eat|buy|stay|order|try|check|pay|visit|meet|sleep|rest)\b/gi, 'want to $1');
    return {
      isPraise: false,
      tag: '動詞搭配',
      praise: '很棒的回應！補上一個小介詞 to 句子就完全正確了：',
      better: fixed,
      reason: 'want 後面接另一個動作時，需要加上 to（want to + 原形動詞）。',
      card: {
        front: fixed,
        back: 'want to + 原形動詞',
        note: 'want 後接動詞必須加 to（口語常連讀為 wanna）。',
      },
    };
  }

  // Rule 5: Polite request in restaurant / hotel / shopping ("I want ...")
  if (['restaurant', 'hotel', 'shopping'].includes(scenario.id) && /\bi\s+want\b/i.test(lower)) {
    const fixed = raw.replace(/\bi\s+want\b/i, "I'd like");
    return {
      isPraise: false,
      tag: '更禮貌說法',
      praise: '表達很清楚！在服務場合換成這個開頭會更禮貌道地：',
      better: fixed,
      reason: "點餐、入住或購物時，用 I'd like 或 Could I have 取代 I want 會聽起來更柔和有禮。",
      card: {
        front: fixed,
        back: '在餐廳/飯店/商店的禮貌請求說法',
        note: "點餐與服務場景用 I'd like 取代較直接的 I want。",
      },
    };
  }

  // Rule 6: "a" before vowel sound
  if (/\ba\s+(apple|orange|umbrella|egg|ice|iced|hour|airport|elevator)\b/i.test(lower)) {
    const fixed = raw.replace(/\ba\s+(apple|orange|umbrella|egg|ice|iced|hour|airport|elevator)\b/gi, 'an $1');
    return {
      isPraise: false,
      tag: '冠詞細節',
      praise: '句子很自然！順手微調一個冠詞會更精準：',
      better: fixed,
      reason: '母音開頭的名詞或形容詞前要使用 an，唸起來也更順口。',
      card: {
        front: fixed,
        back: '母音開頭單字前搭配 an',
        note: 'iced tea、airport、hour 等母音開頭讀音前要配 an。',
      },
    };
  }

  // Rule 7: "I is" / "I are"
  if (/\bi\s+(is|are)\b/i.test(lower)) {
    const fixed = raw.replace(/\bi\s+(is|are)\b/gi, 'I am');
    return {
      isPraise: false,
      tag: '主詞動詞一致',
      praise: '敢開口就很棒！注意主詞 I 的 be 動詞搭配：',
      better: fixed,
      reason: '主詞 I 搭配的現在式 be 動詞是 am（縮寫為 I’m）。',
      card: {
        front: fixed,
        back: "I am / I'm 正確搭配",
        note: 'I 固定搭配 am，口語多縮寫成 I’m。',
      },
    };
  }

  // Rule 8: "I no ..." negation
  if (/\bi\s+no\s+\w+/i.test(lower)) {
    const fixed = raw.replace(/\bi\s+no\s+/i, "I don't ");
    return {
      isPraise: false,
      tag: '否定句型',
      praise: '對方完全聽得懂！換成標準否定助動詞就更道地了：',
      better: fixed,
      reason: "一般動詞的否定需要借用助動詞 don't（例如 I don't have / I don't need）。",
      card: {
        front: fixed,
        back: "使用 I don't 的標準否定說法",
        note: "動詞前表否定要用 don't，而不是直接放 no。",
      },
    };
  }

  // Rule 9: Very short 1-2 word answer -> encourage complete sentence
  if (words.length <= 2) {
    return {
      isPraise: false,
      tag: '拉長成完整句',
      praise: '回應很迅速！下次可以試著講成完整一句，口說進步會超快：',
      better: targetUpgrade,
      reason: '多加上主詞與禮貌詞（如 please / thanks），就能自然延續對話節奏。',
      card: {
        front: targetUpgrade,
        back: `${scenario.name}的完整地道回應`,
        note: '練習用完整短句取代單字回答，能快速建立英文語感。',
      },
    };
  }

  // Rule 10: Already solid! Praise + 1 native upgrade suggestion
  return {
    isPraise: true,
    tag: '表現很棒',
    praise: '這句講得很清楚自然，溝通完全沒問題！如果想聽起來更像母語者，也可以試試看：',
    better: targetUpgrade,
    reason: `這是 ${LEVELS[level].shortLabel} 常見的地道說法，記起來下次遇到同情境就能直接派上用場。`,
    card: {
      front: targetUpgrade,
      back: `${scenario.name}進階地道句型`,
      note: '原句已經正確！這句是更貼近母語者日常口語的替換表達。',
    },
  };
}

/**
 * Calls Google Gemini API when the user has configured their own API key in Settings.
 */
async function callGeminiTutor({ apiKey, scenario, level, messages, userText, stepIndex }) {
  const levelInfo = LEVELS[level];
  const isFinalTurn = stepIndex >= scenario.turns.length - 1;
  const recentHistory = messages
    .slice(-6)
    .map((m) => `${m.role === 'tutor' ? 'Tutor' : 'User'}: ${m.text}`)
    .join('\n');

  const systemInstruction = [
    `You are Toko, a warm, encouraging AI English speaking tutor roleplaying as "${scenario.roleTitle}" in the scenario "${scenario.enName}" (${scenario.name}).`,
    `Target learner difficulty: ${levelInfo.fullTitle} (${levelInfo.cefr}).`,
    level === 1
      ? 'Keep your reply short (6-12 words), clear, friendly, using high-frequency everyday vocabulary.'
      : level === 2
        ? 'Keep your reply natural (10-16 words) with everyday linking phrases and polite conversational tone.'
        : 'Use idiomatic spoken English and natural discourse markers (12-22 words) while staying conversational.',
    'STRICT DIETARY RULE: Never mention, suggest, or include beef, steak, brisket, or beef burgers anywhere. For any food examples, use ONLY seafood, pork, or chicken.',
    'FEEDBACK RULE: Evaluate ONLY the user’s latest message and give STRICTLY ONE most important grammar/wording improvement (or praise + 1 native upgrade if already natural). Explanations must be in encouraging Traditional Chinese (繁體中文).',
    isFinalTurn
      ? 'This is the closing turn of the roleplay. Wrap up warmly and naturally.'
      : 'Keep the roleplay moving forward with one natural follow-up question.',
    'Return valid JSON ONLY with this exact schema:',
    '{"reply":"English tutor reply","replyZh":"Traditional Chinese translation","feedback":{"isPraise":boolean,"tag":"2-4 chars Chinese tag","praise":"Encouraging Chinese one-liner","better":"More natural English version of user sentence","reason":"Concise Chinese explanation of the single point","card":{"front":"Key English phrase","back":"Chinese meaning","note":"Short usage tip"}}}',
  ].join('\n');

  const prompt = `Conversation so far:\n${recentHistory}\nUser: ${userText}\n\nRespond as JSON now.`;

  const models = ['gemini-2.0-flash', 'gemini-1.5-flash'];
  let lastError = null;

  for (const model of models) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            responseMimeType: 'application/json',
          },
        }),
      });

      if (!res.ok) {
        lastError = new Error(`HTTP ${res.status}`);
        continue;
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
      const parsed = JSON.parse(cleaned);

      if (!parsed.reply || !parsed.feedback) {
        lastError = new Error('Incomplete Gemini JSON response');
        continue;
      }

      return {
        mode: 'gemini',
        reply: parsed.reply,
        replyZh: parsed.replyZh || '',
        feedback: {
          isPraise: Boolean(parsed.feedback.isPraise),
          tag: parsed.feedback.tag || (parsed.feedback.isPraise ? '表現很棒' : '單點建議'),
          praise: parsed.feedback.praise || '說得很不錯！',
          better: parsed.feedback.better || userText,
          reason: parsed.feedback.reason || '',
          card: parsed.feedback.card || null,
        },
        completed: isFinalTurn,
      };
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('Gemini API request failed');
}

/**
 * Generates tutor response + single-point feedback using Gemini (if key exists)
 * or seamlessly uses the built-in offline smart script simulator.
 */
export async function generateTutorTurn({ scenarioId, level, stepIndex, messages, userText, apiKey }) {
  const scenario = getScenarioById(scenarioId);
  const nextStep = Math.min(stepIndex + 1, scenario.turns.length - 1);
  const isCompleted = stepIndex >= scenario.turns.length - 1;

  // Attempt Gemini API if key is set and browser is online
  if (apiKey && apiKey.trim() && navigator.onLine !== false) {
    try {
      return await callGeminiTutor({
        apiKey: apiKey.trim(),
        scenario,
        level,
        messages,
        userText,
        stepIndex,
      });
    } catch (err) {
      console.warn('[TutorEngine] Gemini unavailable, falling back to offline simulator:', err);
      const offline = buildOfflineResponse(scenario, level, stepIndex, nextStep, isCompleted, userText);
      return { ...offline, mode: 'offline-fallback' };
    }
  }

  return buildOfflineResponse(scenario, level, stepIndex, nextStep, isCompleted, userText);
}

function buildOfflineResponse(scenario, level, stepIndex, nextStep, isCompleted, userText) {
  const feedback = analyzeSinglePoint(userText, scenario, stepIndex, level);
  const turnData = scenario.turns[nextStep];
  const tutorLine = turnData.tutor[level] || turnData.tutor[1];

  return {
    mode: 'offline',
    reply: isCompleted
      ? `Great job completing "${scenario.enName}"! Feel free to try another scenario or practice again.`
      : tutorLine.en,
    replyZh: isCompleted
      ? `太棒了，你完成了「${scenario.name}」對話！可以切換其他情境或再練一次。`
      : tutorLine.zh,
    feedback,
    nextStep,
    completed: isCompleted || Boolean(turnData.isClosing && stepIndex >= scenario.turns.length - 1),
    vocabCard: scenario.turns[stepIndex]?.vocabCard || null,
  };
}
