import {Platform, Vibration} from 'react-native';

let audioCtx: any = null;

export function beep(freq = 880, ms = 150) {
  if (Platform.OS !== 'web') {
    Vibration.vibrate(ms);
    return;
  }
  try {
    const Ctx = (globalThis as any).AudioContext || (globalThis as any).webkitAudioContext;
    audioCtx = audioCtx || new Ctx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.15;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + ms / 1000);
  } catch {}
}

export function speak(text: string) {
  if (Platform.OS !== 'web') {
    return; // native text-to-speech not added yet (beep/vibration only)
  }
  try {
    const synth = (globalThis as any).speechSynthesis;
    synth?.cancel();
    synth?.speak(new (globalThis as any).SpeechSynthesisUtterance(text));
  } catch {}
}

let wakeLock: any = null;

export async function keepAwake(on: boolean) {
  if (Platform.OS !== 'web') {
    return; // native keep-awake not added yet
  }
  try {
    if (on) {
      wakeLock = await (globalThis as any).navigator?.wakeLock?.request('screen');
    } else {
      await wakeLock?.release();
      wakeLock = null;
    }
  } catch {}
}
