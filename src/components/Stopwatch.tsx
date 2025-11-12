import { useState, useRef, useEffect } from 'react';
import { formatStopwatchTime } from '../lib/utils';
import { Play, Pause, RotateCcw, Flag } from 'lucide-react';

interface Lap {
  id: number;
  time: number;
  lapNumber: number;
}

export default function Stopwatch() {
  const [time, setTime] = useState(0); // Time in milliseconds
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<Lap[]>([]);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = performance.now() - time;
      timerRef.current = requestAnimationFrame(animate);
    } else {
      if (timerRef.current) {
        cancelAnimationFrame(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        cancelAnimationFrame(timerRef.current);
      }
    };
  }, [isRunning]);

  const animate = () => {
    setTime(performance.now() - startTimeRef.current);
    timerRef.current = requestAnimationFrame(animate);
  };

  const handleStart = () => {
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
    setLaps([]);
  };

  const handleLap = () => {
    const newLap: Lap = {
      id: Date.now(),
      lapNumber: laps.length + 1,
      time: time,
    };
    setLaps([newLap, ...laps]); // Add to the top
  };

  // Calculate lap display
  const getLapTime = (lap: Lap, index: number): number => {
    if (index === 0 && laps.length === 1) {
      return lap.time; // First lap is just its own time
    }
    if (index === laps.length - 1) {
      // Last item in the array is the earliest lap
      return lap.time;
    }
    // Compare to the previous lap (which is the next item in the array)
    const previousLapTime = laps[index + 1].time;
    return lap.time - previousLapTime;
  };

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Main Display */}
      <div className="bg-brand-bg-light rounded-xl shadow-lg p-10 w-full max-w-lg">
        <div className="font-mono text-7xl md:text-9xl text-center text-brand-text tracking-tighter">
          {formatStopwatchTime(time)}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-4 w-full max-w-lg">
        <button
          onClick={handleReset}
          disabled={isRunning && time > 0}
          className="w-24 h-24 rounded-full flex items-center justify-center
                     bg-brand-bg-light text-brand-text-muted hover:text-brand-text
                     focusable disabled:opacity-50"
          aria-label="Reset"
        >
          <RotateCcw size={28} />
        </button>

        {isRunning ? (
          <button
            onClick={handlePause}
            className="flex-1 h-24 rounded-full flex items-center justify-center
                       bg-brand-accent/20 text-brand-accent font-bold text-xl
                       hover:bg-brand-accent/30 focusable"
            aria-label="Pause"
          >
            <Pause size={32} className="mr-2" />
            Pause
          </button>
        ) : (
          <button
            onClick={handleStart}
            className="flex-1 h-24 rounded-full flex items-center justify-center
                       bg-green-600/20 text-green-400 font-bold text-xl
                       hover:bg-green-600/30 focusable"
            aria-label="Start"
          >
            <Play size={32} className="mr-2" />
            Start
          </button>
        )}

        <button
          onClick={handleLap}
          disabled={!isRunning}
          className="w-24 h-24 rounded-full flex items-center justify-center
                     bg-brand-bg-light text-brand-text-muted hover:text-brand-text
                     focusable disabled:opacity-50"
          aria-label="Lap"
        >
          <Flag size={28} />
        </button>
      </div>

      {/* Laps List */}
      {laps.length > 0 && (
        <div className="bg-brand-bg-light rounded-xl shadow-lg p-6 w-full max-w-lg mt-4">
          <h2 className="text-xl font-semibold mb-4 text-brand-text">Laps</h2>
          <ul className="max-h-60 overflow-y-auto">
            {laps.map((lap, index) => {
              const lapTime = getLapTime(lap, index);
              let lapTimeColor = 'text-brand-text';
              // You can add logic here to find min/max laps and color them
              
              return (
                <li
                  key={lap.id}
                  className="flex justify-between items-center
                             font-mono text-lg p-3 border-b border-brand-bg"
                >
                  <span className="text-brand-text-muted">Lap {lap.lapNumber}</span>
                  <span className={lapTimeColor}>{formatStopwatchTime(lapTime)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}