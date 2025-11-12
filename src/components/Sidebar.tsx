import { View } from '../App';
import { Timer, BarChart3, Clock, Bell, Stopwatch } from 'lucide-react'; // <-- IMPORT STOPWATCH

interface SidebarProps {
  view: View;
  setView: (view: View) => void;
}

// Navigation items
const navItems = [
  { id: 'timers', label: 'Timers', icon: Timer },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'clock', label: 'Clock', icon: Clock },
  { id: 'stopwatches', label: 'Stopwatches', icon: Stopwatch }, // <-- UPDATED
  { id: 'alarms', label: 'Alarms', icon: Bell },
];

export default function Sidebar({ view, setView }: SidebarProps) {
  return (
    <nav className="w-64 bg-brand-bg-light p-6 flex flex-col gap-8
                    border-r border-brand-bg
                    hidden md:flex"> {/* Hide on mobile */}
      
      {/* Logo */}
      <div className="text-2xl font-bold text-transparent bg-clip-text 
                      bg-gradient-to-r from-brand-primary to-brand-secondary">
        Synk Studio
      </div>

      {/* Menu */}
      <div className="flex flex-col gap-2">
        {navItems.map((item) => (
          <SidebarButton
            key={item.id}
            label={item.label}
            icon={item.icon}
            isActive={view === item.id}
            onClick={() => setView(item.id as View)}
            // Disable buttons for features not yet built
            disabled={item.id === 'alarms'} // <-- Only alarms is disabled now
          />
        ))}
      </div>
    </nav>
  );
}

// --- SidebarButton Component ---
interface SidebarButtonProps {
  label: string;
  icon: React.ElementType;
  isActive: boolean;
  onClick: () => void;
  disabled?: boolean;
}

const SidebarButton = ({ label, icon: Icon, isActive, onClick, disabled }: SidebarButtonProps) => {
  
  const baseClass = "flex items-center gap-3 rounded-lg px-4 py-3 text-lg font-medium transition-colors duration-200 focusable";
  const activeClass = "bg-brand-primary text-white";
  const inactiveClass = `
    ${disabled 
      ? 'text-brand-text-muted opacity-50 cursor-not-allowed' 
      : 'text-brand-text-muted hover:bg-brand-bg hover:text-brand-text'}
  `;

  return (
    <button
      onClick={onClick}
      className={`${baseClass} ${isActive ? activeClass : inactiveClass}`}
      aria-current={isActive}
      disabled={disabled}
    >
      <Icon size={24} />
      <span>{label}</span>
    </button>
  );
};