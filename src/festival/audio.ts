let audio: AudioContext | undefined;
export function tone(kind: number, enabled: boolean) {
  if (!enabled) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    const time = audio.currentTime;
    const osc = audio.createOscillator();
    const volume = audio.createGain();
    osc.type = kind < 2 ? "sine" : "triangle";
    osc.frequency.setValueAtTime([180, 293, 520, 660, 784][kind] ?? 520, time);
    osc.frequency.exponentialRampToValueAtTime(osc.frequency.value * 0.7, time + 0.19);
    volume.gain.setValueAtTime(0.13, time);
    volume.gain.exponentialRampToValueAtTime(0.001, time + 0.36);
    osc.connect(volume).connect(audio.destination);
    osc.start(time);
    osc.stop(time + 0.4);
  } catch { /* Sound is optional. */ }
}
