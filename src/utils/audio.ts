import confetti from 'canvas-confetti';

export type SfxType =
  | 'coin'
  | 'gem'
  | 'jump'
  | 'dash'
  | 'enter'
  | 'correct'
  | 'wrong'
  | 'buy'
  | 'levelup'
  | 'emote';

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export function isSoundOn(): boolean {
  return soundEnabled;
}

export function toggleSound(): boolean {
  soundEnabled = !soundEnabled;
  return soundEnabled;
}

function ensureAudio(): AudioContext | null {
  if (!soundEnabled) return null;
  if (!audioCtx && typeof window !== 'undefined') {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function sfx(type: SfxType): void {
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    endFreq: number,
    dur: number,
    wave: OscillatorType = 'sine',
    vol = 0.12,
    delay = 0
  ) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(freq, now + delay);
    if (endFreq !== freq) {
      o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + delay + dur);
    }
    g.gain.setValueAtTime(vol, now + delay);
    g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(now + delay);
    o.stop(now + delay + dur + 0.02);
  };

  if (type === 'coin') {
    playTone(880, 1320, 0.09, 'triangle', 0.11, 0);
    playTone(1320, 1760, 0.12, 'sine', 0.1, 0.06);
  } else if (type === 'gem') {
    playTone(660, 990, 0.1, 'triangle', 0.12, 0);
    playTone(990, 1480, 0.14, 'sine', 0.12, 0.07);
    playTone(1480, 1980, 0.16, 'sine', 0.1, 0.14);
  } else if (type === 'jump') {
    playTone(260, 560, 0.14, 'triangle', 0.12);
  } else if (type === 'dash') {
    playTone(480, 160, 0.16, 'sawtooth', 0.06);
  } else if (type === 'enter') {
    playTone(440, 660, 0.1, 'sine', 0.1, 0);
    playTone(660, 880, 0.14, 'sine', 0.1, 0.08);
  } else if (type === 'correct') {
    playTone(523, 523, 0.1, 'triangle', 0.12, 0);
    playTone(659, 659, 0.1, 'triangle', 0.12, 0.09);
    playTone(784, 1046, 0.22, 'triangle', 0.14, 0.18);
  } else if (type === 'wrong') {
    playTone(220, 150, 0.2, 'sawtooth', 0.08, 0);
  } else if (type === 'buy') {
    playTone(600, 900, 0.08, 'square', 0.06, 0);
    playTone(900, 1200, 0.15, 'triangle', 0.1, 0.07);
  } else if (type === 'levelup') {
    [523, 659, 784, 1046].forEach((f, i) => playTone(f, f * 1.02, 0.16, 'triangle', 0.13, i * 0.09));
  } else if (type === 'emote') {
    playTone(580, 760, 0.08, 'sine', 0.09);
  }
}

export function boomConfetti(big = false): void {
  try {
    confetti({
      particleCount: big ? 95 : 42,
      spread: big ? 82 : 55,
      origin: { y: 0.65 },
    });
  } catch {
    // ignore confetti errors in headless mode
  }
}
