/**
 * @license
 * WerkOS - Haptic & Acoustic Laser Audio Feedback Service
 * Emite sonido de confirmación acústica sintetizado (Web Audio API) y vibración háptica en Android
 */

export function triggerLaserHapticFeedback(options?: { sound?: boolean; vibration?: boolean }) {
  const soundEnabled = options?.sound ?? true;
  const vibrationEnabled = options?.vibration ?? true;

  // 1. Háptica en Android / dispositivos móviles compatibles
  if (vibrationEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([35, 25, 45]);
    } catch {
      // Ignore vibration errors on desktop/restricted browsers
    }
  }

  // 2. Tono acústico sintetizado agradable (Doble chime de confirmación: 880Hz -> 1760Hz)
  if (soundEnabled && typeof window !== 'undefined') {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        const ctx = new AudioContextClass();
        const now = ctx.currentTime;

        // Primer tono
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(880, now); // La5
        osc1.frequency.exponentialRampToValueAtTime(1320, now + 0.08);

        gain1.gain.setValueAtTime(0.15, now);
        gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.12);

        // Segundo tono confirmatorio
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(1760, now + 0.08); // La6
        osc2.frequency.exponentialRampToValueAtTime(2200, now + 0.22);

        gain2.gain.setValueAtTime(0.18, now + 0.08);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.08);
        osc2.stop(now + 0.25);
      }
    } catch (e) {
      console.warn('AudioContext playback omitted:', e);
    }
  }
}
