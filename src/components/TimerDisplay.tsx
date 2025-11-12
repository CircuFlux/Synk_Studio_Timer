import { formatTime } from '../lib/utils';

interface TimerDisplayProps {
  totalSeconds: number;
}

export default function TimerDisplay({ totalSeconds }: TimerDisplayProps) {
  const timeString = formatTime(totalSeconds);
  const parts = timeString.split(':');
  
  // Decide if we show HH or just MM:SS
  const displayParts = parts.length === 3 ? parts : ['00', ...parts];
  const [hours, minutes, seconds] = displayParts.map(part => part.padStart(2, '0'));

  const timeClasses = "text-5xl md:text-6xl font-bold font-mono tracking-tighter";
  const labelClasses = "text-sm text-brand-text-muted";

  return (
    <div className="flex items-baseline justify-center gap-2">
      <div className="text-center">
        <div className={timeClasses}>{hours}</div>
        <div className={labelClasses}>HR</div>
      </div>
      <div className={`${timeClasses} text-brand-text-muted`}>:</div>
      <div className="text-center">
        <div className={timeClasses}>{minutes}</div>
        <div className={labelClasses}>MIN</div>
      </div>
      <div className={`${timeClasses} text-brand-text-muted`}>:</div>
      <div className="text-center">
        <div className={timeClasses}>{seconds}</div>
        <div className={labelClasses}>SEC</div>
      </div>
    </div>
  );
}