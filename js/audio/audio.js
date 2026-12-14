// WebAudio 합성 효과음 + 시간대별 4화음 배경음 (DESIGN 2, 5.13, 8.5)
// 외부 음원 파일 없음. 첫 사용자 터치 뒤 자동 잠금 해제(모바일 정책 대응).

export const SUPPORTED_SFX = Object.freeze([
  'step', 'pick', 'tool', 'nibble', 'bite', 'catch', 'fanfare', 'menu', 'coin', 'error', 'door',
]);

const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
const UNLOCK_ADD_OPTIONS = { capture: true, passive: true };
const UNLOCK_REMOVE_OPTIONS = { capture: true };

let audioCtx = null;
let enabled = { sound: true, music: true };
let currentMusic = null;
let musicTimer = null;
let musicStep = 0;
let boundWindow = null;
let boundDocument = null;

function getAudioContextClass() {
  if (typeof window === 'undefined') return null;
  return window.AudioContext || window.webkitAudioContext || null;
}

function ensureCtx() {
  bindVisibilityUnlock();
  if (audioCtx) return audioCtx;
  const Ctor = getAudioContextClass();
  if (!Ctor) return null;
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      navigator.audioSession.type = 'playback';
    }
  } catch {}
  try {
    audioCtx = new Ctor();
    audioCtx.addEventListener?.('statechange', () => {
      if (audioCtx.state === 'interrupted' || audioCtx.state === 'suspended') {
        stopMusicLoop();
        bindAutoUnlock();
      } else if (audioCtx.state === 'running' && currentMusic && enabled.music && !musicTimer) {
        startMusicLoop();
      }
    });
  } catch {
    return null;
  }
  return audioCtx;
}

function handleUnlockGesture() {
  unlock();
}

function unbindAutoUnlock() {
  if (!boundWindow) return;
  const win = boundWindow;
  boundWindow = null;
  for (const eventName of UNLOCK_EVENTS) {
    win.removeEventListener(eventName, handleUnlockGesture, UNLOCK_REMOVE_OPTIONS);
  }
}

function bindAutoUnlock() {
  if (typeof window === 'undefined' || boundWindow === window) return;
  unbindAutoUnlock();
  boundWindow = window;
  for (const eventName of UNLOCK_EVENTS) {
    window.addEventListener(eventName, handleUnlockGesture, UNLOCK_ADD_OPTIONS);
  }
}

function handleVisibilityChange() {
  if (typeof document === 'undefined' || document.hidden || document.visibilityState === 'hidden') return;
  if (audioCtx && (audioCtx.state === 'suspended' || audioCtx.state === 'interrupted')) {
    bindAutoUnlock();
  }
}

function bindVisibilityUnlock() {
  if (typeof document === 'undefined' || boundDocument === document) return;
  if (boundDocument) {
    boundDocument.removeEventListener('visibilitychange', handleVisibilityChange);
  }
  boundDocument = document;
  document.addEventListener('visibilitychange', handleVisibilityChange);
}

bindAutoUnlock();
bindVisibilityUnlock();

export function unlock() {
  const ctx = ensureCtx();
  if (!ctx) return false;
  if (ctx.state === 'running') {
    unbindAutoUnlock();
    if (enabled.music && currentMusic && !musicTimer) {
      startMusicLoop();
    }
    return true;
  }
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
    try {
      Promise.resolve(ctx.resume()).then(() => {
        if (ctx.state === 'running') {
          unbindAutoUnlock();
          if (enabled.music && currentMusic && !musicTimer) {
            startMusicLoop();
          }
        }
      }, () => {});
    } catch {}
  }
  return true;
}

export function setEnabled(opts = {}) {
  if (typeof opts.sound === 'boolean') enabled.sound = opts.sound;
  if (typeof opts.music === 'boolean') enabled.music = opts.music;
  if (!enabled.music) {
    stopMusicLoop();
  } else if (currentMusic && !musicTimer) {
    startMusicLoop();
  }
}

export function isEnabled() {
  return { ...enabled };
}

function playTone(ctx, freq, startOffset, duration, { type = 'sine', gain = 0.12, endFreq = null } = {}) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(gain, now + Math.min(0.015, duration * 0.25));
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playNoise(ctx, startOffset, duration, { gain = 0.06, freq = 900 } = {}) {
  const now = ctx.currentTime + startOffset;
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, now);

  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  src.start(now);
}

// 오디오 장치 중단 때문에 게임 화면 전환까지 멈추지 않게 한다.
export function sfx(name) {
  try { playEffect(name); } catch { bindAutoUnlock(); }
}
function playEffect(name) {
  if (!enabled.sound) return;
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running') return;

  switch (name) {
    case 'step':
      playTone(ctx, 130, 0, 0.045, { type: 'triangle', gain: 0.04, endFreq: 70 });
      playNoise(ctx, 0, 0.035, { gain: 0.02, freq: 550 });
      break;
    case 'pick':
      playTone(ctx, 523.25, 0, 0.08, { type: 'sine', gain: 0.11 });
      playTone(ctx, 783.99, 0.055, 0.1, { type: 'sine', gain: 0.11 });
      break;
    case 'tool':
      playNoise(ctx, 0, 0.08, { gain: 0.065, freq: 1100 });
      playTone(ctx, 290, 0.01, 0.09, { type: 'triangle', gain: 0.08, endFreq: 165 });
      break;
    case 'nibble':
      playTone(ctx, 640, 0, 0.09, { type: 'sine', gain: 0.11, endFreq: 380 });
      break;
    case 'bite':
      playTone(ctx, 784, 0, 0.09, { type: 'triangle', gain: 0.15 });
      playTone(ctx, 1046.5, 0.06, 0.16, { type: 'sine', gain: 0.15 });
      playNoise(ctx, 0, 0.12, { gain: 0.07, freq: 1600 });
      break;
    case 'catch':
      playTone(ctx, 523.25, 0, 0.1, { type: 'triangle', gain: 0.12 });
      playTone(ctx, 659.25, 0.08, 0.1, { type: 'triangle', gain: 0.12 });
      playTone(ctx, 783.99, 0.16, 0.11, { type: 'triangle', gain: 0.13 });
      playTone(ctx, 1046.5, 0.25, 0.24, { type: 'sine', gain: 0.14 });
      break;
    case 'fanfare':
      playTone(ctx, 523.25, 0, 0.11, { type: 'triangle', gain: 0.12 });
      playTone(ctx, 659.25, 0.09, 0.11, { type: 'triangle', gain: 0.12 });
      playTone(ctx, 783.99, 0.18, 0.11, { type: 'triangle', gain: 0.13 });
      playTone(ctx, 880.0, 0.28, 0.12, { type: 'triangle', gain: 0.13 });
      playTone(ctx, 1046.5, 0.39, 0.36, { type: 'sine', gain: 0.14 });
      playTone(ctx, 659.25, 0.39, 0.36, { type: 'sine', gain: 0.07 });
      playTone(ctx, 783.99, 0.39, 0.36, { type: 'sine', gain: 0.07 });
      break;
    case 'menu':
      playTone(ctx, 740, 0, 0.055, { type: 'sine', gain: 0.08, endFreq: 880 });
      break;
    case 'coin':
      playTone(ctx, 987.77, 0, 0.07, { type: 'sine', gain: 0.11 });
      playTone(ctx, 1318.5, 0.06, 0.16, { type: 'sine', gain: 0.11 });
      break;
    case 'error':
      playTone(ctx, 240, 0, 0.1, { type: 'triangle', gain: 0.1, endFreq: 195 });
      playTone(ctx, 185, 0.09, 0.14, { type: 'triangle', gain: 0.09, endFreq: 150 });
      break;
    case 'door':
      playTone(ctx, 349.23, 0, 0.09, { type: 'triangle', gain: 0.09 });
      playTone(ctx, 440.0, 0.07, 0.09, { type: 'triangle', gain: 0.09 });
      playTone(ctx, 523.25, 0.14, 0.16, { type: 'sine', gain: 0.1 });
      break;
    default:
      playTone(ctx, 600, 0, 0.06, { type: 'sine', gain: 0.07 });
      break;
  }
}

// 시간대별 오리지널 4화음 짧은 배경음 패턴 (음량 낮게)
const MUSIC_PATTERNS = {
  dawn: {
    tempoMs: 780,
    chords: [
      [349.23, 440.0, 523.25], // F
      [392.0, 493.88, 587.33], // G
      [329.63, 392.0, 493.88], // Em
      [220.0, 329.63, 440.0],  // Am
    ],
  },
  day: {
    tempoMs: 650,
    chords: [
      [261.63, 329.63, 392.0], // C
      [220.0, 261.63, 329.63], // Am
      [349.23, 440.0, 523.25], // F
      [392.0, 493.88, 587.33], // G
    ],
  },
  evening: {
    tempoMs: 840,
    chords: [
      [293.66, 349.23, 440.0], // Dm
      [392.0, 493.88, 587.33], // G
      [261.63, 329.63, 493.88], // Cmaj7
      [220.0, 261.63, 392.0],  // Am7
    ],
  },
  night: {
    tempoMs: 1050,
    chords: [
      [220.0, 261.63, 329.63], // Am
      [174.61, 220.0, 261.63], // F
      [146.83, 220.0, 293.66], // Dm
      [164.81, 246.94, 329.63], // Em
    ],
  },
};

function stopMusicLoop() {
  if (musicTimer !== null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

function playMusicBeat() {
  if (!enabled.music || !currentMusic) return;
  const ctx = ensureCtx();
  if (!ctx || ctx.state !== 'running') return;
  const pattern = MUSIC_PATTERNS[currentMusic] || MUSIC_PATTERNS.day;
  const chord = pattern.chords[Math.floor(musicStep / 2) % pattern.chords.length];
  const isAccent = musicStep % 2 === 0;
  const dur = (pattern.tempoMs / 1000) * 1.3;

  if (isAccent) {
    // 부드러운 화음 패드
    chord.forEach((f, idx) => {
      playTone(ctx, f, idx * 0.03, dur, { type: 'sine', gain: 0.055 });
    });
  } else {
    // 은은한 윗음 아르페지오
    const note = chord[(musicStep + 1) % chord.length] * 2;
    playTone(ctx, note, 0, dur * 0.7, { type: 'triangle', gain: 0.045 });
  }
  musicStep++;
}

function startMusicLoop() {
  stopMusicLoop();
  if (!enabled.music || !currentMusic) return;
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running') return;
  const pattern = MUSIC_PATTERNS[currentMusic] || MUSIC_PATTERNS.day;
  musicStep = 0;
  playMusicBeat();
  musicTimer = setInterval(playMusicBeat, pattern.tempoMs);
}

export function setMusic(timeOfDay) {
  if (!timeOfDay) {
    currentMusic = null;
    stopMusicLoop();
    return;
  }
  const normalized = MUSIC_PATTERNS[timeOfDay] ? timeOfDay : 'day';
  if (currentMusic === normalized && musicTimer) return;
  currentMusic = normalized;
  if (enabled.music) startMusicLoop();
}
