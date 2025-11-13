import { LogEntry, TimerDefinition, TimerGroup, AlarmDefinition } from './types'; // <-- IMPORT AlarmDefinition

const TIMERS_KEY = 'synkStudio_timers';
const HISTORY_KEY = 'synkStudio_history';
const GROUPS_KEY = 'synkStudio_groups';
const ALARMS_KEY = 'synkStudio_alarms'; // <-- NEW

// --- Timer Definitions ---

export const getTimers = (): TimerDefinition[] => {
  try {
    const data = localStorage.getItem(TIMERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load timers from localStorage", error);
    return [];
  }
};

export const saveTimers = (timers: TimerDefinition[]) => {
  try {
    localStorage.setItem(TIMERS_KEY, JSON.stringify(timers));
  } catch (error) {
    console.error("Failed to save timers to localStorage", error);
  }
};

// --- History Logs ---

export const getHistory = (): LogEntry[] => {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load history from localStorage", error);
    return [];
  }
};

export const addLogEntry = (entry: LogEntry) => {
  try {
    const history = getHistory();
    history.push(entry);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error("Failed to add log entry to localStorage", error);
  }
};

// --- Timer Groups ---

export const getGroups = (): TimerGroup[] => {
  try {
    const data = localStorage.getItem(GROUPS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load groups from localStorage", error);
    return [];
  }
};

export const saveGroups = (groups: TimerGroup[]) => {
  try {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  } catch (error) {
    console.error("Failed to save groups to localStorage", error);
  }
};

// --- NEW: Alarms ---

export const getAlarms = (): AlarmDefinition[] => {
  try {
    const data = localStorage.getItem(ALARMS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load alarms from localStorage", error);
    return [];
  }
};

export const saveAlarms = (alarms: AlarmDefinition[]) => {
  try {
    localStorage.setItem(ALARMS_KEY, JSON.stringify(alarms));
  } catch (error) {
    console.error("Failed to save alarms to localStorage", error);
  }
};