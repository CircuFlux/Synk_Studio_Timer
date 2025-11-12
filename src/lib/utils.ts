/**
 * Formats time in seconds for the countdown timers (HH:MM:SS or MM:SS).
 */
export const formatTime = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const parts: string[] = [];

  if (hours > 0) {
    parts.push(String(hours).padStart(2, '0'));
    parts.push(String(minutes).padStart(2, '0'));
  } else {
    parts.push(String(minutes)); // Don't pad minutes if no hours
  }
  parts.push(String(seconds).padStart(2, '0'));

  return parts.join(':');
};

/**
 * NEW: Formats time in milliseconds for the stopwatch (MM:SS.ms).
 */
export const formatStopwatchTime = (totalMilliseconds: number): string => {
  const totalSeconds = Math.floor(totalMilliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const milliseconds = Math.floor((totalMilliseconds % 1000) / 10); // Get two-digit ms

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(
    milliseconds
  ).padStart(2, '0')}`;
};