import { createSampleSound, playPreset, type Preset } from "@/lib/sfx";

// Bencho's Web Audio sound presets: https://bencho.dev/sounds/press-count
const PRESS_COUNT: Preset = {
  masterGain: 1,
  layers: [
    { kind: "noise", filterType: "bandpass", filterFrequency: 900, filterQ: 2, sweep: { frequency: 1800, duration: 0.6 }, attack: 0.15, decay: 0.568, peak: 0.076, sustained: true, linearAttack: true, endGain: 0.0001 },
    { kind: "noise", filterType: "lowpass", filterFrequency: 200, filterQ: 0.7, sweep: { frequency: 500, duration: 0.6 }, attack: 0.15, decay: 0.594, peak: 0.057, sustained: true, linearAttack: true, endGain: 0.0001 },
    { kind: "noise", filterType: "bandpass", filterFrequency: 2600, filterQ: 4, sweep: { frequency: 3600, duration: 0.6 }, attack: 0.15, decay: 0.587, peak: 0.019, sustained: true, linearAttack: true, endGain: 0.0001 },
  ],
};

// Till preset adapted from Bencho, Copyright (c) 2026 Lorenzo Cabra (MIT).
// https://github.com/cabralorenzo/bencho/blob/main/sounds/sounds.ts
const TILL: Preset = {
  masterGain: 1,
  layers: [
    { kind: "tone", waveform: "sine", frequency: 45, sweep: { frequency: 32, duration: 0.135 }, attack: 0.07, decay: 0.065, peak: 0.05, linearAttack: true, endGain: 0.0001 },
    { kind: "noise", filterType: "bandpass", filterFrequency: 3200, filterQ: 0.6, sustained: true, offset: 0.05, attack: 0.025, decay: 0.085, peak: 0.04, linearAttack: true, endGain: 0.0001 },
    { kind: "noise", filterType: "bandpass", filterFrequency: 5000, filterQ: 2, sustained: true, offset: 0.1, attack: 0.01, decay: 0.59, peak: 0.012, endGain: 0.0001 },
    { kind: "tone", waveform: "sine", frequency: 5300, offset: 0.095, attack: 0.004, decay: 0.996, peak: 0.011, endGain: 0.0001 },
    { kind: "tone", waveform: "sine", frequency: 5478, offset: 0.095, attack: 0.004, decay: 0.746, peak: 0.0084, endGain: 0.0001 },
    { kind: "tone", waveform: "sine", frequency: 4160, offset: 0.115, attack: 0.004, decay: 1.496, peak: 0.0096, endGain: 0.0001 },
    { kind: "tone", waveform: "sine", frequency: 4370, offset: 0.115, attack: 0.004, decay: 1.396, peak: 0.009, endGain: 0.0001 },
    { kind: "tone", waveform: "sine", frequency: 3735, offset: 0.3, attack: 0.04, decay: 1.16, peak: 0.0048, endGain: 0.0001 },
    { kind: "tone", waveform: "sine", frequency: 3095, offset: 0.4, attack: 0.04, decay: 1.16, peak: 0.0042, endGain: 0.0001 },
  ],
};

export const playTradeConfirm = () => playPreset(PRESS_COUNT);
export const playTradeSuccess = () => playPreset(TILL);

// Vintage cash register, Tompalompa (CC0), distributed as MP3 by Slap Alert.
// https://freesound.org/people/Tompalompa/sounds/475915/
export const cashOutSound = createSampleSound("/worm-app-3/sounds/cash-register.mp3", 0.65);
