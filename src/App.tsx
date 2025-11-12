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