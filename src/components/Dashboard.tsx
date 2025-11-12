import { useTimers } from '../store/TimerContext';
import TimerCard from './TimerCard';
import { TimerDefinition } from '../lib/types';
import { Layers } from 'lucide-react';

interface DashboardProps {
  onEditTimer: (timer: TimerDefinition) => void;
}

export default function Dashboard({ onEditTimer }: DashboardProps) {
  const { timers, groups, isLoaded } = useTimers();

  if (!isLoaded) {
    return <div className="text-center text-brand-text-muted">Loading timers...</div>;
  }

  // Find ungrouped timers
  const ungroupedTimers = timers.filter(t => !t.groupId);

  return (
    <div className="flex flex-col gap-10">
      {timers.length === 0 ? (
        <div className="text-center text-brand-text-muted py-20">
          <h2 className="text-2xl font-semibold mb-2">No timers yet!</h2>
          <p>Click the <span className="text-brand-primary font-medium">'+'</span> button to create your first timer.</p>
        </div>
      ) : (
        <>
          {/* Render grouped timers */}
          {groups.map(group => {
            const groupTimers = timers.filter(t => t.groupId === group.id);
            if (groupTimers.length === 0) return null; // Don't render empty groups

            return (
              <section key={group.id} className="flex flex-col gap-6">
                <h2 className="text-xl font-semibold text-brand-text-muted flex items-center gap-2">
                  <Layers size={20} className="text-brand-primary" />
                  <span>{group.label}</span>
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {groupTimers.map((timer) => (
                    <TimerCard key={timer.id} timer={timer} onEdit={() => onEditTimer(timer)} />
                  ))}
                </div>
              </section>
            );
          })}

          {/* Render ungrouped timers */}
          {ungroupedTimers.length > 0 && (
            <section className="flex flex-col gap-6">
              <h2 className="text-xl font-semibold text-brand-text-muted flex items-center gap-2">
                <Layers size={20} />
                <span>Uncategorized</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ungroupedTimers.map((timer) => (
                  <TimerCard key={timer.id} timer={timer} onEdit={() => onEditTimer(timer)} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}