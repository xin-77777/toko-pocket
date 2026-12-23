/**
 * Toko Pocket — Web Speech API Wrapper (TTS & SpeechRecognition)
 */

let activeRecognition = null;

function pickEnglishVoice() {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;

  const preferred = [
    (v) => /en[-_]US/i.test(v.lang) && /Samantha|Aria|Jenny|Google US English|Natural/i.test(v.name),
    (v) => /en[-_]US/i.test(v.lang),
    (v) => /^en/i.test(v.lang),
  ];

  for (const matcher of preferred) {
    const found = voices.find(matcher);
    if (found) return found;
  }
  return voices[0] || null;
}

export function isTTSSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function stopSpeaking() {
  if (isTTSSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser quirks
    }
  }
}

export function speak(text, rate = 0.85, callbacks = {}) {
  const { onStart, onEnd, onError } = callbacks;
  if (!text || !text.trim()) return false;

  if (!isTTSSupported()) {
    if (onError) onError('此瀏覽器不支援語音朗讀功能。');
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = Math.min(Math.max(Number(rate) || 0.85, 0.5), 1.5);
    utterance.pitch = 1.0;

    const voice = pickEnglishVoice();
    if (voice) utterance.voice = voice;

    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      if (onEnd) onEnd();
    };

    utterance.onstart = () => {
      if (onStart) onStart();
    };
    utterance.onend = finish;
    utterance.onerror = (evt) => {
      finish();
      if (onError && evt?.error !== 'canceled' && evt?.error !== 'interrupted') {
        onError('語音朗讀暫時無法播放。');
      }
    };

    window.speechSynthesis.speak(utterance);

    // Fallback safety timer in case a headless/mobile browser never fires onend
    const estDurationMs = Math.max(1800, Math.min(12000, Math.round((text.length * 85) / utterance.rate)));
    if (onStart) onStart();
    window.setTimeout(() => {
      if (!ended && !window.speechSynthesis.speaking) {
        finish();
      }
    }, estDurationMs);

    return true;
  } catch (err) {
    if (onError) onError('語音朗讀啟動失敗。');
    return false;
  }
}

export function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function isSTTSupported() {
  return Boolean(getSpeechRecognitionCtor());
}

export function stopListening() {
  if (activeRecognition) {
    try {
      activeRecognition.stop();
    } catch {
      // Ignore
    }
    activeRecognition = null;
  }
}

export function startListening({ onStart, onInterim, onResult, onEnd, onError } = {}) {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    if (onError) onError('目前瀏覽器不支援語音輸入，請改用文字輸入練習。');
    return false;
  }

  stopListening();
  stopSpeaking();

  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  let finalTranscript = '';

  recognition.onstart = () => {
    if (onStart) onStart();
  };

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const piece = event.results[i][0]?.transcript || '';
      if (event.results[i].isFinal) {
        finalTranscript += piece;
      } else {
        interim += piece;
      }
    }
    if (interim && onInterim) onInterim((finalTranscript + ' ' + interim).trim());
  };

  recognition.onerror = (event) => {
    const code = event?.error || 'unknown';
    const msgMap = {
      'not-allowed': '請允許瀏覽器使用麥克風權限，或改用文字輸入。',
      'no-speech': '沒有偵測到聲音，請再說一次。',
      'audio-capture': '找不到可用的麥克風裝置。',
      network: '語音辨識需要網路連線，離線時可改用文字輸入。',
      aborted: '',
    };
    const msg = msgMap[code] ?? '語音辨識發生錯誤，請再試一次。';
    if (msg && onError) onError(msg);
  };

  recognition.onend = () => {
    activeRecognition = null;
    if (finalTranscript.trim() && onResult) {
      onResult(finalTranscript.trim());
    }
    if (onEnd) onEnd();
  };

  activeRecognition = recognition;
  try {
    recognition.start();
    return true;
  } catch (err) {
    activeRecognition = null;
    if (onError) onError('無法啟動麥克風辨識，請改用文字輸入。');
    return false;
  }
}

// Pre-warm voices list on supported browsers
if (isTTSSupported()) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}
