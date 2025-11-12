/**
 * Requests permission to show notifications.
 * Best to call this on a user interaction (e.g., a button click).
 */
export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.warn("This browser does not support desktop notification");
    return;
  }
  
  if (Notification.permission === 'default') {
    await Notification.requestPermission();
  }
};

/**
 * Shows a notification that a timer has stopped.
 */
export const showTimerNotification = (label: string, duration: number) => {
  if (!('Notification' in window)) return;

  // Don't show if permission is not granted
  if (Notification.permission !== 'granted') return;

  const durationFormatted = formatDuration(duration);
  const body = `Timer "${label}" stopped after ${durationFormatted}.`;
  
  // Use a tag to prevent notification spam if user clicks rapidly
  new Notification("Timer Stopped", {
    body: body,
    tag: `synk-timer-stop-${label}`,
    silent: false, // We play our own sound
  });
};

// Helper function (could be in a shared utils.ts)
const formatDuration = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);

  return parts.join(' ');
};