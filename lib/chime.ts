let context: AudioContext | null = null;

/** Call from a tap. Browsers block sound that no tap has allowed. */
export function unlockChime() {
  try {
    context ??= new AudioContext();
    void context.resume();
  } catch {
    // No sound support. The screen still shows that time is up.
  }
}

/** Two soft notes. */
export function chime() {
  if (!context) return;
  const start = context.currentTime;
  [523.25, 659.25].forEach((frequency, index) => {
    const at = start + index * 0.35;
    const tone = context!.createOscillator();
    const volume = context!.createGain();
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(0.12, at + 0.04);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
    tone.connect(volume).connect(context!.destination);
    tone.start(at);
    tone.stop(at + 1.5);
  });
}
