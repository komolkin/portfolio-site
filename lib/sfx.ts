type Env = {
  attack: number;
  decay: number;
  peak: number;
  offset?: number;
  linearAttack?: boolean;
  endGain?: number;
  sweep?: { frequency: number; duration: number };
};
export type Layer =
  | ({ kind: "noise"; filterType: BiquadFilterType; filterFrequency: number; filterQ: number; sustained?: boolean } & Env)
  | ({ kind: "tone"; waveform: OscillatorType; frequency: number; lowpass?: number } & Env);
export type Preset = { masterGain: number; layers: Layer[] };

type AudioWindow = Window & {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
};

const STORAGE_KEY = "sfx-enabled";
const JITTER_HZ = 600;

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let sustainedNoise: AudioBuffer | null = null;
let booted = false;
let enabled = true;
let readStore = false;
const listeners = new Set<() => void>();

function win(): Window | undefined {
  return typeof window === "undefined" ? undefined : window;
}

function loadEnabled() {
  if (readStore) return;
  readStore = true;
  try {
    const v = win()?.localStorage.getItem(STORAGE_KEY);
    if (v !== null) enabled = v === "1";
  } catch {
    /* ignore */
  }
}

export function getSoundEnabled() {
  loadEnabled();
  return enabled;
}

export function setSoundEnabled(on: boolean) {
  enabled = on;
  readStore = true;
  try {
    win()?.localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
  } catch {
    /* ignore */
  }
  listeners.forEach((fn) => fn());
}

export function subscribeSoundEnabled(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

function canPlay() {
  if (!getSoundEnabled()) return false;
  if (win()?.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return true;
}

function getCtx() {
  const w = win() as AudioWindow | undefined;
  if (!w) return null;
  if (!ctx) {
    const AC = w.AudioContext || w.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

function unlock() {
  const c = getCtx();
  if (c?.state === "suspended") void c.resume();
}

export function initSfx() {
  if (booted) return;
  const w = win();
  if (!w) return;
  booted = true;
  loadEnabled();
  const boot = () => {
    getCtx();
  };
  if (typeof w.requestIdleCallback === "function") w.requestIdleCallback(boot, { timeout: 3000 });
  else w.setTimeout(boot, 1500);

  // Retry until the context is running — a one-shot listener can fire before
  // the browser will allow resume and then never try again.
  const events = ["pointerdown", "pointerup", "touchstart", "keydown", "click"] as const;
  const removeUnlockListeners = () => {
    for (const ev of events) w.removeEventListener(ev, tryUnlock, true);
  };
  const tryUnlock = () => {
    const c = getCtx();
    if (!c) return;
    if (c.state === "running") {
      removeUnlockListeners();
      return;
    }
    void c.resume().then(() => {
      if (c.state === "running") removeUnlockListeners();
    });
  };
  for (const ev of events) {
    w.addEventListener(ev, tryUnlock, { capture: true, passive: true });
  }
}

async function runningCtx() {
  const c = getCtx();
  if (!c) return null;
  try {
    if (c.state !== "running") await c.resume();
  } catch {
    return null;
  }
  return isRunning(c) ? c : null;
}

function isRunning(c: AudioContext) {
  return c.state === "running";
}

export function createSampleSound(url: string, volume: number) {
  let sample: Promise<AudioBuffer> | undefined;

  function load(context: AudioContext) {
    sample ??= fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load sound.");
        return response.arrayBuffer();
      })
      .then((bytes) => context.decodeAudioData(bytes))
      .catch((error: unknown) => {
        sample = undefined;
        throw error;
      });
    return sample;
  }

  return {
    preload() {
      if (!canPlay()) return;
      unlock();
      const context = getCtx();
      if (context) void load(context).catch(() => undefined);
    },
    async play() {
      if (!canPlay()) return;
      try {
        const context = await runningCtx();
        if (!context) return;
        const buffer = await load(context);
        const source = context.createBufferSource();
        const gain = context.createGain();
        gain.gain.value = volume;
        source.buffer = buffer;
        source.connect(gain).connect(context.destination);
        source.onended = () => {
          source.disconnect();
          gain.disconnect();
        };
        source.start();
      } catch {
        // Audio can be blocked without affecting the UI.
      }
    },
  };
}

function noiseBuffer(c: AudioContext) {
  if (noise) return noise;
  const n = Math.max(1, Math.round(c.sampleRate * 0.005));
  const buf = c.createBuffer(1, n, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 20);
  noise = buf;
  return buf;
}

function fullNoiseBuffer(c: AudioContext) {
  if (sustainedNoise) return sustainedNoise;
  sustainedNoise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const data = sustainedNoise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return sustainedNoise;
}

function envelope(g: GainNode, t: number, { attack, decay, peak, linearAttack, endGain = 0.001 }: Env) {
  const a = Math.max(0.001, attack);
  const d = Math.max(0.001, decay);
  g.gain.setValueAtTime(0.0001, t);
  if (linearAttack) g.gain.linearRampToValueAtTime(peak, t + a);
  else g.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak), t + a);
  g.gain.exponentialRampToValueAtTime(endGain, t + a + d);
}

function setFrequency(param: AudioParam, frequency: number, t: number, sweep?: Env["sweep"]) {
  param.setValueAtTime(frequency, t);
  if (sweep) param.exponentialRampToValueAtTime(sweep.frequency, t + sweep.duration);
}

export function playPreset(preset: Preset) {
  if (!canPlay()) return;
  unlock();
  void (async () => {
    try {
      const c = await runningCtx();
      if (!c) return;
      const master = c.createGain();
      master.gain.value = preset.masterGain;
      master.connect(c.destination);
      const t0 = c.currentTime;
      let end = t0;
      for (const layer of preset.layers) {
        const t = t0 + (layer.offset ?? 0);
        const g = c.createGain();
        envelope(g, t, layer);
        const stopAt = t + layer.attack + layer.decay + 0.02;
        if (layer.kind === "noise") {
          const src = c.createBufferSource();
          src.buffer = layer.sustained ? fullNoiseBuffer(c) : noiseBuffer(c);
          src.loop = Boolean(layer.sustained);
          const f = c.createBiquadFilter();
          f.type = layer.filterType;
          setFrequency(f.frequency, layer.filterFrequency, t, layer.sweep);
          f.Q.value = layer.filterQ;
          src.connect(f);
          f.connect(g);
          g.connect(master);
          src.start(t, layer.sustained ? Math.random() * 1.5 : 0);
          src.stop(stopAt);
        } else {
          const osc = c.createOscillator();
          osc.type = layer.waveform;
          setFrequency(osc.frequency, layer.frequency, t, layer.sweep);
          if (layer.lowpass) {
            const filter = c.createBiquadFilter();
            filter.type = "lowpass";
            filter.frequency.value = layer.lowpass;
            osc.connect(filter).connect(g);
          } else {
            osc.connect(g);
          }
          g.connect(master);
          osc.start(t);
          osc.stop(stopAt);
        }
        end = Math.max(end, stopAt);
      }
      win()?.setTimeout(() => {
        try { master.disconnect(); } catch { /* ignore */ }
      }, (end - t0 + 0.05) * 1000);
    } catch {
      /* silent */
    }
  })();
}

function burst(hz: number, peak: number, count = 1) {
  playPreset({
    masterGain: 1,
    layers: Array.from({ length: count }, (_, index) => ({
      kind: "noise",
      filterType: "bandpass",
      filterFrequency: hz + Math.random() * JITTER_HZ,
      filterQ: 5,
      attack: 0.001,
      decay: 0.006,
      peak,
      offset: index * 0.018,
    })),
  });
}

export const playClick = (intensity = 1) => burst(1400, 0.2 * intensity);
export const playTick = (intensity = 1, count = 1) => burst(5200, 0.2 * intensity, count);

/** Wiring knobs — frequencies, gains, and call sites are the lines that change per project. */
export const PRESS_PRESET: Preset = {
  masterGain: 0.4,
  layers: [{ kind: "noise", filterType: "bandpass", filterFrequency: 1700, filterQ: 1.4, attack: 0.001, decay: 0.02, peak: 0.13 }],
};
export const playPress = () => playPreset(PRESS_PRESET);

if (typeof window !== "undefined") initSfx();
