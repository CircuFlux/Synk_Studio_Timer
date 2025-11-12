// --- Web Audio API Sound Generation ---
// We create our own sounds to avoid needing external .mp3 files.

let audioContext: AudioContext | null = null;

// Initialize the AudioContext lazily or on resume
const getAudioContext = (): AudioContext => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
};

/**
 * Resumes the AudioContext.
 * Browsers require a user interaction (like a click) to start audio.
 * We call this from App.tsx on the first click.
 */
export const resumeAudioContext = () => {
  const context = getAudioContext();
  if (context.state === 'suspended') {
    context.resume();
  }
};

/**
 * Creates a simple oscillator note.
 */
const createOscillator = (
  context: AudioContext,
  frequency: number,
  type: OscillatorType,
  startTime: number,
  duration: number
) => {
  const oscillator = context.createOscillator();
  const gainNode = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  oscillator.connect(gainNode);
  gainNode.connect(context.destination);

  // Fade out
  gainNode.gain.setValueAtTime(0.5, startTime);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
};

/**
 * Plays a simple, short "beep" sound.
 */
const playBeep = () => {
  const context = getAudioContext();
  const now = context.currentTime;
  createOscillator(context, 880, 'sine', now, 0.1);
  createOscillator(context, 880, 'sine', now + 0.15, 0.1);
};

/**
 * Plays a deeper, more resonant "bell" sound.
 */
const playBell = () => {
  const context = getAudioContext();
  const now = context.currentTime;
  createOscillator(context, 523.25, 'sine', now, 0.4); // C5
  createOscillator(context, 783.99, 'sine', now, 0.4); // G5
};

/**
 * Plays a low, long "gong" sound.
 */
const playGong = () => {
  const context = getAudioContext();
  const now = context.currentTime;
  // Two low, dissonant frequencies for a "gong" effect
  createOscillator(context, 150, 'triangle', now, 1.0);
  createOscillator(context, 155, 'triangle', now, 1.0);
};

/**
 * Public-facing function to play a sound by name.
 */
export const playSound = (sound: 'beep' | 'bell' | 'gong') => {
  const context = getAudioContext();
  if (context.state === 'suspended') {
    // If context is still suspended, user hasn't interacted.
    // We can't play a sound, but we'll try to resume for next time.
    context.resume();
    return;
  }

  switch (sound) {
    case 'bell':
      playBell();
      break;
    case 'gong':
      playGong();
      break;
    case 'beep':
    default:
      playBeep();
      break;
  }
};