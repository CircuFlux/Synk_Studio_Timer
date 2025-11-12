import { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import Clock from './components/Clock';
import Stopwatch from './components/Stopwatch'; // <-- 1. IMPORT STOPWATCH
import Sidebar from './components/Sidebar';
import { Plus } from 'lucide-react';
import TimerModal from './components/TimerModal';
import { TimerDefinition } from './lib/types';
import { resumeAudioContext } from './lib/audio';

export type View = 'timers' | 'analytics' | 'clock' | 'alarms' | 'stopwatches';

function App() {
  const [view, setView] = useState<View>('timers');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [timerToEdit, setTimerToEdit] = useState<TimerDefinition | null>(null);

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
        return <PlaceholderView title="Alarms" />;
      case 'stopwatches':
        return <Stopwatch />; // <-- 2. RENDER STOPWATCH
      default:
        return <Dashboard onEditTimer={handleEditTimer} />;
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar view={view} setView={setView} />

      {/* Main Content Area */}
      <div className="flex-1 p-4 sm:p-8">
        <main className="max-w-7xl mx-auto">
          {renderView()}
        </main>
      </div>

      {/* Create Timer Button (Only show on timers view) */}
      {view === 'timers' && (
        <button
          onClick={handleCreateTimer}
          className="focusable fixed bottom-8 right-8
                     bg-gradient-to-r from-brand-primary to-brand-secondary
                     text-white rounded-full p-4 shadow-lg
                     hover:scale-110 transition-transform duration-200"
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
    </div>
  );
}

// A placeholder for features we haven't built yet
const PlaceholderView = ({ title }: { title: string }) => (
  <div className="text-center text-brand-text-muted py-20">
    <h2 className="text-3xl font-bold mb-4">{title}</h2>
    <p>This feature is coming soon!</p>
  </div>
);

export default App;