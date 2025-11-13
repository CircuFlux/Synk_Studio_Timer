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
  durationMinutes: number; // Duration in minutes
  groupId: string | null; // <-- ADDED THIS for groups
  sound: 'beep' | 'bell' | 'gong'; // <-- ADDED THIS for sounds
}

/**
 * The live state of a running timer in the app.
 */
export interface TimerState extends TimerDefinition {
  isRunning: boolean;
  timeRemaining: number; // in seconds
  timerKey: number; // to force re-render on reset
}

/**
 * A log entry for the analytics page.
 */
export interface LogEntry {
  id: string;
  timerId: string;
  label: string;
  startTimestamp: number;
  endTimestamp: number;
  durationSeconds: number; // This is the *intended* duration
}

/**
 * NEW: The definition of a saved alarm.
 */
export interface AlarmDefinition {
  id: string;
  time: string; // "HH:MM" (24-hour format)
  isEnabled: boolean;
  label: string;
}