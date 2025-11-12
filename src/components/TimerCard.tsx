import { TimerState } from '../lib/types';
import { useTimers } from '../store/TimerContext'; // <-- This is the correct import
import TimerDisplay from './TimerDisplay';
import { Play, Pause, RotateCcw, Edit2 } from 'lucide-react';

interface TimerCardProps {
  timer: TimerState;
  onEdit: () => void;
}

export default function TimerCard({ timer, onEdit }: TimerCardProps) {
  const { dispatch } = useTimers(); // <-- We get 'dispatch' from useTimers()
  const { label, color, isRunning, timeRemaining, timerKey } = timer;

  const isFinished = timeRemaining === 0;

  const handleStart = () => {
    if (isFinished) {
      // If finished, start is a reset
      dispatch({ type: 'RESET_TIMER', payload: { id: timer.id } });
    }
    dispatch({ type: 'START_TIMER', payload: { id: timer.id } });
  };

  const handlePause = () => {
    dispatch({ type: 'PAUSE_TIMER', payload: { id: timer.id } });
  };

  const handleReset = () => {
    dispatch({ type: 'RESET_TIMER', payload: { id: timer.id } });
  };

  const progressPercent = (timeRemaining / (timer.durationMinutes * 60)) * 100;

  return (
    <div
      className="bg-brand-bg-light rounded-xl shadow-lg
                 flex flex-col justify-between overflow-hidden"
      key={timerKey} // Force re-render on reset
    >
      {/* Header */}
      <div className="flex justify-between items-center p-5">
        <div className="flex items-center gap-3">
          <span
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: color }}
          />
          <h3 className="font-semibold text-lg">{label}</h3>
        </div>
        <button
          onClick={onEdit}
          className="text-brand-text-muted hover:text-brand-text focusable rounded-full p-1"
          aria-label={`Edit timer ${label}`}
        >
          <Edit2 size={18} />
        </button>
      </div>

      {/* Display */}
      <div className="py-6 text-center">
        <TimerDisplay totalSeconds={timeRemaining} />
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-brand-bg h-2">
        <div
          className="h-2 transition-all duration-500"
          style={{ width: `${progressPercent}%`, backgroundColor: color }}
        />
      </div>

      {/* Controls */}
      <div className="flex p-4 bg-brand-bg/50">
        <button
          onClick={handleReset}
          className="flex-1 flex justify-center items-center gap-2
                     text-brand-text-muted hover:text-brand-text
                     disabled:opacity-50 focusable rounded-lg py-3"
          aria-label={`Reset timer ${label}`}
          disabled={!isRunning && timeRemaining === timer.durationMinutes * 60}
        >
          <RotateCcw size={20} />
          <span>Reset</span>
        </button>
        
        {!isRunning ? (
          <button
            onClick={handleStart}
            className="flex-1 flex justify-center items-center gap-2
                       bg-green-500 text-white
                       rounded-lg py-3 font-medium focusable
                       disabled:opacity-50"
            disabled={isFinished}
            aria-label={`Start timer ${label}`}
          >
            <Play size={20} />
            <span>{timeRemaining === timer.durationMinutes * 60 ? 'Start' : 'Resume'}</span>
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="flex-1 flex justify-center items-center gap-2
                       bg-brand-accent text-white
                       rounded-lg py-3 font-medium focusable"
            aria-label={`Pause timer ${label}`}
          >
            <Pause size={20} />
            <span>Pause</span>
          </button>
        )}
      </div>
    </div>
  );
}