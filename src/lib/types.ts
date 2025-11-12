/**
 * A new type to define timer groups/workspaces.
 */
export interface TimerGroup {
  id: string;
  label: string;
}

/**
 * The static definition of a timer, as saved in storage.
 * NOW INCLUDES DURATION, GROUP, AND SOUND.
 */
export interface TimerDefinition {
  id: string;
  label: string;
  color: string;
  durationMinutes: number; // <-- ADDED THIS
  groupId: string | null; // <-- ADDED THIS for groups
  sound: 'beep' | 'bell' | 'gong'; // <-- ADDED THIS for sounds
}

/**
 * The live state of a running timer in the app.
 * NOW INCLUDES TIME REMAINING.
 */
export interface TimerState extends TimerDefinition {
  isRunning: boolean;
  // currentSessionStart: number | null; // <-- No longer need this
  // totalSeconds: number; // <-- No longer need this
  timeRemaining: number; // <-- ADDED THIS (in seconds)
  timerKey: number; // <-- ADDED THIS (to force re-render on reset)
}

/**
 * A log entry for the analytics page.
 * This remains mostly the same.
 */
export interface LogEntry {
  id: string;
  timerId: string;
  label: string;
  startTimestamp: number;
  endTimestamp: number;
  durationSeconds: number; // This is the *intended* duration
}