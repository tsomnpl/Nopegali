export const SOUND_EVENT = "nopegali:son";

let context: AudioContext | null = null;

export function audioReady() {
  return context?.state === "running";
}

/** À appeler pendant un geste de l'utilisateur : les navigateurs bloquent le son avant. */
export async function unlockAudio() {
  if (!context) {
    context = new AudioContext();
    // Le navigateur peut couper le son plus tard, par exemple lors d'un appel sur mobile.
    context.onstatechange = () => window.dispatchEvent(new Event(SOUND_EVENT));
  }
  if (context.state !== "running") await context.resume();
  return audioReady();
}

export function playChime() {
  if (!context || !audioReady()) return;
  const start = context.currentTime;
  [659, 880, 1175, 659, 880, 1175].forEach((frequency, index) => {
    const at = start + index * 0.18 + (index > 2 ? 0.35 : 0);
    const tone = context!.createOscillator();
    const volume = context!.createGain();
    tone.type = "triangle";
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(0.5, at + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.45);
    tone.connect(volume).connect(context!.destination);
    tone.start(at);
    tone.stop(at + 0.5);
  });
}
