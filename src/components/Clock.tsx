import { useState, useEffect } from 'react';

// Helper to format date
const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};

export default function Clock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    // Update the time every second
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);

    // Clean up the interval when the component unmounts
    return () => clearInterval(timerId);
  }, []);

  const timeString = time.toLocaleTimeString();
  const dateString = formatDate(time);

  return (
    <div className="flex flex-col items-center justify-center
                   bg-brand-bg-light rounded-xl shadow-lg
                   p-12 md:p-20 mt-10">
      
      {/* Digital Clock */}
      <div className="text-7xl md:text-9xl font-bold font-mono text-transparent bg-clip-text
                      bg-gradient-to-r from-brand-primary to-brand-secondary">
        {timeString}
      </div>

      {/* Date */}
      <div className="text-xl md:text-2xl text-brand-text-muted mt-4">
        {dateString}
      </div>
    </div>
  );
}