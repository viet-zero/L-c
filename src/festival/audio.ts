export type MusicMood = "village" | "temple" | "festival";
export type AudioSettings = { musicEnabled: boolean; effectsEnabled: boolean; musicVolume: number; effectsVolume: number; mood: MusicMood };
const initial: AudioSettings = { musicEnabled: false, effectsEnabled: false, musicVolume: 0.18, effectsVolume: 0.55, mood: "village" };
let settings = initial;
let context: AudioContext | undefined;
let master: GainNode | undefined;
let musicTimer: ReturnType<typeof setInterval> | undefined;
let musicStep = 0;
const tracks: Record<MusicMood, { notes: number[]; tempo: number; low: number; waveform: OscillatorType }> = {
  village: { notes: [392, 440, 523.25, 440, 392, 329.63, 392, 440], tempo: 760, low: 196, waveform: "sine" },
  temple: { notes: [293.66, 349.23, 392, 523.25, 392, 349.23, 329.63, 293.66], tempo: 1100, low: 146.83, waveform: "sine" },
  festival: { notes: [523.25, 659.25, 783.99, 659.25, 587.33, 783.99, 880, 783.99], tempo: 440, low: 130.81, waveform: "triangle" },
};
export const audioCatalog = {
  moods: Object.freeze(Object.keys(tracks) as MusicMood[]),
  effects: Object.freeze(["coin", "bell", "draw", "envelope", "firework", "fish", "lion", "pet"] as const),
};
function getContext() {
  if (typeof window === "undefined") return undefined;
  try {
    context ??= new AudioContext();
    if (!master) { master = context.createGain(); master.connect(context.destination); }
    return context;
  } catch { return undefined; }
}
function note(frequency: number, duration: number, volume: number, waveform: OscillatorType, delay = 0) {
  if (volume <= 0) return;
  const ctx = getContext();
  if (!ctx || !master) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), start + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(master);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.025);
}
function runMusicStep() {
  if (!settings.musicEnabled || settings.musicVolume <= 0) return;
  const track = tracks[settings.mood];
  const index = musicStep++ % track.notes.length;
  note(track.notes[index]!, 0.48, settings.musicVolume * (settings.mood === "festival" ? 0.22 : 0.16), track.waveform);
  if (index % 4 === 0) note(track.low, 0.8, settings.musicVolume * 0.11, "sine");
  if (settings.mood === "festival" && index % 2 === 0) note(82.41, 0.12, settings.musicVolume * 0.18, "triangle", 0.04);
}
function syncMusic() {
  const ctx = getContext();
  if (ctx && ctx.state !== "running") void ctx.resume().catch(() => {});
  if (!settings.musicEnabled) {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = undefined;
    return;
  }
  if (musicTimer) clearInterval(musicTimer);
  musicStep = 0;
  runMusicStep();
  musicTimer = setInterval(runMusicStep, tracks[settings.mood].tempo);
}
export function configureAudio(next: Partial<AudioSettings>, unlock = false) {
  settings = { ...settings, ...next };
  if (master && context) master.gain.setTargetAtTime(1, context.currentTime, 0.03);
  if (unlock || musicTimer) syncMusic();
}
export function readAudioSettings() { return { ...settings }; }

const effectNotes: Record<string, [number, number, OscillatorType][]> = {
  coin: [[880, 0.12, "sine"], [1174.66, 0.22, "sine"]],
  bell: [[659.25, 0.5, "sine"], [987.77, 0.65, "sine"]],
  draw: [[392, 0.13, "triangle"], [523.25, 0.16, "triangle"], [783.99, 0.36, "sine"]],
  envelope: [[523.25, 0.14, "sine"], [659.25, 0.18, "sine"], [783.99, 0.36, "sine"]],
  firework: [[392, 0.16, "triangle"], [783.99, 0.28, "triangle"], [1046.5, 0.48, "sine"]],
  fish: [[349.23, 0.18, "sine"], [523.25, 0.12, "sine"], [659.25, 0.32, "sine"]],
  lion: [[110, 0.16, "triangle"], [165, 0.1, "triangle"], [110, 0.18, "triangle"]],
  pet: [[523.25, 0.18, "sine"], [659.25, 0.24, "sine"]],
};
export function playSfx(kind: keyof typeof effectNotes, enabled = settings.effectsEnabled) {
  if (settings.musicEnabled && !musicTimer) syncMusic();
  if (!enabled || settings.effectsVolume <= 0) return;
  const ctx = getContext();
  if (ctx && ctx.state !== "running") void ctx.resume().catch(() => {});
  for (const [index, [frequency, duration, waveform]] of effectNotes[kind].entries()) {
    note(frequency, duration, settings.effectsVolume * 0.2, waveform, index * 0.1);
  }
}
export function tone(kind: number, enabled: boolean) {
  const names: (keyof typeof effectNotes)[] = ["bell", "coin", "draw", "lion", "envelope"];
  playSfx(names[kind] ?? "draw", enabled);
}
