import React, { createContext, useContext, useReducer, useEffect, ReactNode, useRef } from 'react';
import { TimerDefinition, TimerState, LogEntry, TimerGroup } from '../lib/types';
import * as storage from '../lib/storage';
import * as audio from '../lib/audio';
import * as notifications from '../lib/notifications';
import { v4 as uuidv4 } from 'uuid';

// --- STATE & REDUCER ---

interface TimerContextState {
  isLoaded: boolean;
  timers: TimerState[];
  history: LogEntry[];
  groups: TimerGroup[]; // <-- ADDED
  dispatch: React.Dispatch<Action>;
}

// Convert static definitions from storage into live app state
const mapDefinitionsToState = (definitions: TimerDefinition[]): TimerState[] => {
  return definitions.map((def) => ({
    ...def,
    isRunning: false,
    timeRemaining: def.durationMinutes * 60, // <-- Set time remaining
    timerKey: 0,
    sound: def.sound || 'beep', // <-- Ensure sound has a default
    groupId: def.groupId || null, // <-- Ensure groupId can be null
  }));
};

type Action =
  | { type: 'LOAD_STATE'; payload: { definitions: TimerDefinition[]; history: LogEntry[]; groups: TimerGroup[] } } // <-- UPDATED
  | { type: 'ADD_TIMER'; payload: TimerDefinition }
  | { type: 'UPDATE_TIMER'; payload: TimerDefinition }
  | { type: 'DELETE_TIMER'; payload: { id: string } }
  | { type: 'START_TIMER'; payload: { id: string } }
  | { type: 'PAUSE_TIMER'; payload: { id: string } }
  | { type: 'RESET_TIMER'; payload: { id: string } }
  | { type: 'TICK' }
  | { type: 'TIMER_COMPLETED'; payload: { id: string } }
  | { type: 'ADD_LOG_ENTRY'; payload: LogEntry }
  | { type: 'ADD_GROUP'; payload: TimerGroup } // <-- ADDED
  | { type: 'DELETE_GROUP'; payload: { id: string } }; // <-- ADDED

const timerReducer = (state: TimerContextState, action: Action): TimerContextState => {
  switch (action.type) {
    case 'LOAD_STATE':
      return {
        ...state,
        isLoaded: true,
        timers: mapDefinitionsToState(action.payload.definitions),
        history: action.payload.history,
        groups: action.payload.groups, // <-- ADDED
      };

    case 'ADD_TIMER': {
      const definitions = [...state.timers, action.payload];
      storage.saveTimers(definitions);
      return {
        ...state,
        timers: mapDefinitionsToState(definitions), // Re-map all
      };
    }

    case 'UPDATE_TIMER': {
      // We must only store the TimerDefinition properties
      const { id, label, color, durationMinutes, groupId, sound } = action.payload;
      const updatedDefinition: TimerDefinition = { id, label, color, durationMinutes, groupId, sound };

      const definitions = state.timers.map((t) =>
        t.id === action.payload.id ? updatedDefinition : t
      );
      storage.saveTimers(definitions);
      return {
        ...state,
        timers: mapDefinitionsToState(definitions), // Re-map all
      };
    }

    case 'DELETE_TIMER': {
      const definitions = state.timers.filter((t) => t.id !== action.payload.id);
      storage.saveTimers(definitions);
      return {
        ...state,
        timers: mapDefinitionsToState(definitions), // Re-map all
      };
    }

    // --- COUNTDOWN LOGIC ---

    case 'START_TIMER':
      return {
        ...state,
        timers: state.timers.map((t) =>
          t.id === action.payload.id ? { ...t, isRunning: true } : t
        ),
      };

    case 'PAUSE_TIMER':
      return {
        ...state,
        timers: state.timers.map((t) =>
          t.id === action.payload.id ? { ...t, isRunning: false } : t
        ),
      };

    case 'RESET_TIMER':
      return {
        ...state,
        timers: state.timers.map((t) =>
          t.id === action.payload.id
            ? {
                ...t,
                isRunning: false,
                timeRemaining: t.durationMinutes * 60,
                timerKey: t.timerKey + 1, // Force re-render
              }
            : t
        ),
      };

    case 'TICK': {
      const newTimers = state.timers.map((t) => {
        if (t.isRunning && t.timeRemaining > 0) {
          const newTimeRemaining = t.timeRemaining - 1;
          if (newTimeRemaining <= 0) {
            return { ...t, isRunning: false, timeRemaining: 0 };
          }
          return { ...t, timeRemaining: newTimeRemaining };
        }
        return t;
      });
      return { ...state, timers: newTimers };
    }
    
    case 'TIMER_COMPLETED': {
      // Find the timer that just completed
      const completedTimer = state.timers.find(t => t.id === action.payload.id);
      if (!completedTimer) return state;

      // Log the session
      const now = Date.now();
      const durationSeconds = completedTimer.durationMinutes * 60;
      const logEntry: LogEntry = {
        id: uuidv4(),
        timerId: completedTimer.id,
        label: completedTimer.label,
        startTimestamp: now - durationSeconds * 1000,
        endTimestamp: now,
        durationSeconds: durationSeconds,
      };

      // Play sound and show notification
      audio.playSound(completedTimer.sound); // <-- UPDATED to use new sound
      notifications.showTimerNotification(completedTimer.label, durationSeconds);

      // Reset the timer and add log
      const newHistory = [...state.history, logEntry];
      storage.addLogEntry(logEntry); // Save to storage

      return {
        ...state,
        history: newHistory,
        timers: state.timers.map((t) =>
          t.id === action.payload.id
            ? {
                ...t,
                isRunning: false,
                timeRemaining: t.durationMinutes * 60,
                timerKey: t.timerKey + 1,
              }
            : t
        ),
      };
    }
    
    case 'ADD_LOG_ENTRY':
      // This action is redundant now, TIMER_COMPLETED handles logging.
      // But we can keep it for potential future features (e.g., manual logging)
      return state;

    // --- NEW GROUP ACTIONS ---
    case 'ADD_GROUP': {
      const newGroups = [...state.groups, action.payload];
      storage.saveGroups(newGroups);
      return {
        ...state,
        groups: newGroups,
      };
    }

    case 'DELETE_GROUP': {
      // When deleting a group, timers in that group become ungrouped.
      const definitions = state.timers.map(t => 
        t.groupId === action.payload.id ? { ...t, groupId: null } : t
      );
      storage.saveTimers(definitions); // Save updated timers

      const newGroups = state.groups.filter(g => g.id !== action.payload.id);
      storage.saveGroups(newGroups); // Save updated groups

      return {
        ...state,
        groups: newGroups,
        timers: mapDefinitionsToState(definitions), // Re-map timers
      };
    }

    default:
      return state;
  }
};

// --- CONTEXT & PROVIDER ---

const TimerContext = createContext<TimerContextState | undefined>(undefined);

export const TimerProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(timerReducer, {
    isLoaded: false,
    timers: [],
    history: [],
    groups: [], // <-- ADDED
    dispatch: () => {}, // placeholder
  });
  
  // Mutable ref to dispatch to avoid re-running effects
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;

  // Load initial state from localStorage
  useEffect(() => {
    const definitions = storage.getTimers();
    const history = storage.getHistory();
    const groups = storage.getGroups(); // <-- ADDED
    dispatchRef.current({ type: 'LOAD_STATE', payload: { definitions, history, groups } }); // <-- UPDATED
    
    // Request notification permission on load
    notifications.requestNotificationPermission();
  }, []);

  // Main 1-second interval tick
  useEffect(() => {
    const interval = setInterval(() => {
      // Dispatch a tick action
      dispatchRef.current({ type: 'TICK' });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Effect to handle completed timers
  // This effect checks if any timer's state *changed* to:
  // timeRemaining: 0 and isRunning: false
  
  const previousTimersRef = useRef<TimerState[]>([]);
  useEffect(() => {
    state.timers.forEach((currentTimer) => {
      const prevTimer = previousTimersRef.current.find(t => t.id === currentTimer.id);
      
      // Check if the timer *just* finished
      // i.e., it was running before, and now it's not, and time is 0.
      if (prevTimer && prevTimer.isRunning && !currentTimer.isRunning && currentTimer.timeRemaining === 0) {
        console.log(`Timer ${currentTimer.label} completed!`);
        // Dispatch the completion action
        dispatchRef.current({ type: 'TIMER_COMPLETED', payload: { id: currentTimer.id } });
      }
    });
    
    // Update the ref for the next render
    previousTimersRef.current = state.timers;
    
  }, [state.timers]); // This effect runs every time timers state changes


  // Pass dispatch into the state
  const providerState = { ...state, dispatch };

  return (
    <TimerContext.Provider value={providerState}>
      {children}
    </TimerContext.Provider>
  );
};

// --- HOOK ---

export const useTimers = () => {
  const context = useContext(TimerContext);
  if (context === undefined) {
    throw new Error('useTimers must be used within a TimerProvider');
  }
  return context;
};