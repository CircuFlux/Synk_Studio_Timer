import { useState } from 'react';
import { AlarmDefinition } from '../lib/types';
import { AlarmClock, Plus, Trash, ToggleLeft, ToggleRight, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface AlarmsProps {
  alarms: AlarmDefinition[];
  onAdd: (alarm: AlarmDefinition) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

export default function Alarms({ alarms, onAdd, onDelete, onToggle }: AlarmsProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [newTime, setNewTime] = useState('07:30');
  const [newLabel, setNewLabel] = useState('Wake Up');

  const handleAdd = () => {
    onAdd({
      id: uuidv4(),
      time: newTime,
      label: newLabel || 'Alarm',
      isEnabled: true,
    });
    // Reset form
    setNewTime('07:30');
    setNewLabel('Wake Up');
    setShowAdd(false);
  };

  const formatDisplayTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const h = parseInt(hours, 10);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12; // convert 0 to 12
    return `${String(h12).padStart(2, '0')}:${minutes} ${suffix}`;
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <AlarmClock size={24} className="text-brand-primary" />
          <span>Alarms</span>
        </h2>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium focusable
                      ${showAdd ? 'bg-brand-bg-light text-brand-text-muted' : 'bg-brand-primary text-white'}`}
        >
          {showAdd ? <X size={20} /> : <Plus size={20} />}
          <span>{showAdd ? 'Cancel' : 'Add Alarm'}</span>
        </button>
      </div>

      {/* Add New Alarm Form */}
      {showAdd && (
        <div className="bg-brand-bg-light rounded-xl shadow-lg p-6 flex flex-col gap-4 animate-overlay-in">
          <h3 className="text-lg font-semibold">New Alarm</h3>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label htmlFor="alarm-time" className="block text-sm font-medium mb-2">
                Time
              </label>
              <input
                type="time"
                id="alarm-time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full bg-brand-bg border-2 border-brand-bg text-brand-text
                           rounded-lg px-4 py-3 focusable focus:border-brand-primary"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="alarm-label" className="block text-sm font-medium mb-2">
                Label
              </label>
              <input
                type="text"
                id="alarm-label"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="e.g., Wake Up"
                className="w-full bg-brand-bg border-2 border-brand-bg text-brand-text
                           rounded-lg px-4 py-3 focusable focus:border-brand-primary"
              />
            </div>
          </div>
          <button
            onClick={handleAdd}
            className="self-end px-5 py-3 rounded-lg text-sm font-medium
                       bg-brand-primary text-white hover:opacity-90 focusable"
          >
            Save Alarm
          </button>
        </div>
      )}

      {/* Alarms List */}
      <div className="bg-brand-bg-light rounded-xl shadow-lg">
        {alarms.length === 0 ? (
          <p className="text-center text-brand-text-muted p-10">You have no alarms set.</p>
        ) : (
          <ul className="divide-y divide-brand-bg">
            {alarms
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((alarm) => (
                <li key={alarm.id} className="flex flex-col sm:flex-row items-center justify-between p-6">
                  <div className="flex items-center gap-4 mb-4 sm:mb-0">
                    <button onClick={() => onToggle(alarm.id)} aria-label="Toggle alarm">
                      {alarm.isEnabled ? (
                        <ToggleRight size={32} className="text-brand-primary" />
                      ) : (
                        <ToggleLeft size={32} className="text-brand-text-muted" />
                      )}
                    </button>
                    <div>
                      <span className={`block text-3xl font-mono ${alarm.isEnabled ? 'text-brand-text' : 'text-brand-text-muted'}`}>
                        {formatDisplayTime(alarm.time)}
                      </span>
                      <span className="text-brand-text-muted">{alarm.label}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onDelete(alarm.id)}
                    className="text-red-400 hover:bg-red-500/10 rounded-lg p-2 focusable"
                    aria-label={`Delete alarm ${alarm.label}`}
                  >
                    <Trash size={20} />
                  </button>
                </li>
              ))}
          </ul>
        )}
      </div>
    </div>
  );
}