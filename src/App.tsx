import { useState, useEffect, useRef } from 'react';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import Clock from './components/Clock';
import Alarms from './components/Alarms'; // <-- 1. IMPORT ALARMS
import Sidebar from './components/Sidebar';
import { Plus, BellRing } from 'lucide-react';
import TimerModal from './components/TimerModal';
import { TimerDefinition, AlarmDefinition } from './lib/types'; // <-- 2. IMPORT AlarmDefinition
import * as storage from './lib/storage'; // <-- 3. IMPORT storage
import { resumeAudioContext, playSound } from './lib/audio';

export type View = 'timers' | 'analytics' | 'clock' | 'alarms' | 'stopwatches';

function App() {
  const [view, setView] = useState<View>('timers');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [timerToEdit, setTimerToEdit] = useState<TimerDefinition | null>(null);

  // --- NEW ALARM STATE ---
  const [alarms, setAlarms] = useState<AlarmDefinition[]>([]);
  const [ringingAlarm, setRingingAlarm] = useState<AlarmDefinition | null>(null);
  const soundIntervalRef = useRef<number | null>(null);

  // --- 4. LOAD ALARMS on startup ---
  useEffect(() => {
    setAlarms(storage.getAlarms());
  }, []);

  // Resume audio on the first user interaction
  useEffect(() => {
    const resumeAudio = () => {
      resumeAudioContext();
      window.removeEventListener('click', resumeAudio);
      window.removeEventListener('touchstart', resumeAudio);
    };
    window.addEventListener('click', resumeAudio);
    window.addEventListener('touchstart', resumeAudio);
    return () => {
      window.removeEventListener('click', resumeAudio);
      window.removeEventListener('touchstart', resumeAudio);
    };
  }, []);

  // --- 5. NEW ALARM CHECKER ---
  // Runs every second to check if an alarm should ring
  useEffect(() => {
    const checkAlarms = () => {
      // Don't check if an alarm is already ringing
      if (ringingAlarm) return;

      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      const alarmToRing = alarms.find(
        (alarm) => alarm.isEnabled && alarm.time === currentTime
      );

      if (alarmToRing) {
        console.log(`Alarm ringing: ${alarmToRing.label}`);
        setRingingAlarm(alarmToRing);
        // Play sound immediately, then loop
        playSound('gong');
        soundIntervalRef.current = window.setInterval(() => {
          playSound('gong');
        }, 1500); // Loop gong sound every 1.5 seconds
      }
    };

    // We check every second, but only on the second-change
    const now = new Date();
    const delay = 1000 - now.getMilliseconds(); // Time until next second
    
    const timeoutId = setTimeout(() => {
      checkAlarms(); // Check immediately on the next second
      const intervalId = setInterval(checkAlarms, 1000); // Then check every second
      return () => clearInterval(intervalId);
    }, delay);

    return () => clearTimeout(timeoutId);

  }, [alarms, ringingAlarm]); // Re-run if alarms change

  // --- 6. NEW ALARM HELPER FUNCTIONS ---
  const saveAndSetAlarms = (newAlarms: AlarmDefinition[]) => {
    setAlarms(newAlarms);
    storage.saveAlarms(newAlarms);
  };
  const handleAddAlarm = (alarm: AlarmDefinition) => {
    saveAndSetAlarms([...alarms, alarm]);
  };
  const handleDeleteAlarm = (id: string) => {
    saveAndSetAlarms(alarms.filter((a) => a.id !== id));
  };
  const handleToggleAlarm = (id: string) => {
    saveAndSetAlarms(
      alarms.map((a) => (a.id === id ? { ...a, isEnabled: !a.isEnabled } : a))
    );
  };
  const handleStopRinging = () => {
    if (soundIntervalRef.current) {
      clearInterval(soundIntervalRef.current);
      soundIntervalRef.current = null;
    }
    // Disable the alarm that just rang
    if (ringingAlarm) {
      handleToggleAlarm(ringingAlarm.id);
    }
    setRingingAlarm(null);
  };

  // Handlers for modal
  const handleEditTimer = (timer: TimerDefinition) => {
    setTimerToEdit(timer);
    setIsModalOpen(true);
  };
  const handleCreateTimer = () => {
    setTimerToEdit(null);
    setIsModalOpen(true);
  };
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setTimerToEdit(null);
    }, 200);
  };

  // Helper to render the correct view
  const renderView = () => {
    switch (view) {
      case 'timers':
        return <Dashboard onEditTimer={handleEditTimer} />;
      case 'analytics':
        return <Analytics />;
      case 'clock':
        return <Clock />;
      case 'alarms':
        // <-- 7. RENDER ALARMS COMPONENT -->
        return (
          <Alarms
            alarms={alarms}
            onAdd={handleAddAlarm}
            onDelete={handleDeleteAlarm}
            onToggle={handleToggleAlarm}
          />
        );
      case 'stopwatches':
        return <PlaceholderView title="Stopwatches" />;
      default:
        return <Dashboard onEditTimer={handleEditTimer} />;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar view={view} setView={setView} />

      {/* Main Content Area */}
      <div className="flex-1 p-6 md:p-10 bg-brand-bg min-w-0"> {/* min-w-0 prevents overflow */}
        <main className="max-w-7xl mx-auto">
          {renderView()}
        </main>
      </div>

      {/* Create Timer Button (Only show on timers view) */}
      {view === 'timers' && (
        <button
          onClick={handleCreateTimer}
          className="fixed bottom-8 right-8
                     bg-gradient-to-r from-brand-primary to-brand-secondary
                     text-white rounded-full p-5
                     shadow-lg transform transition-transform
                     hover:scale-110 focusable"
          aria-label="Create new timer"
        >
          <Plus size={28} />
        </button>
      )}
      
      {/* Timer Modal */}
      <TimerModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        timerToEdit={timerToEdit}
      />

      {/* --- 8. NEW ALARM RINGING MODAL --- */}
      {ringingAlarm && (
        <>
          <div
            className="fixed inset-0 bg-brand-bg bg-opacity-75 z-50 animate-overlay-in"
            onClick={handleStopRinging}
          />
          <div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                       bg-brand-bg-light rounded-xl shadow-2xl z-50
                       w-[calc(100%-2rem)] max-w-sm animate-modal-in
                       flex flex-col items-center text-center p-8"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="alarm-title"
          >
            <BellRing size={64} className="text-brand-accent animate-pulse" />
            <h2 id="alarm-title" className="text-3xl font-bold mt-6 mb-2">
              {ringingAlarm.label}
            </h2>
            <p className="text-5xl font-mono text-brand-text-muted mb-8">
              {ringingAlarm.time}
            </p>
            <button
              onClick={handleStopRinging}
              className="px-8 py-4 rounded-lg text-lg font-medium
                         bg-brand-accent text-white hover:opacity-90 focusable"
            >
              Stop
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// A placeholder for features we haven't built yet
const PlaceholderView = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center justify-center
                 bg-brand-bg-light rounded-xl shadow-lg
                 p-20 mt-10">
    <h2 className="text-4xl font-bold text-brand-text mb-4">{title}</h2>
    <p className="text-xl text-brand-text-muted">This feature is coming soon!</p>
  </div>
);

export default App;