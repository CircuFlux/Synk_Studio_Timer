import { useState, useEffect, FormEvent } from 'react';
import { useTimers } from '../store/TimerContext';
import { TimerDefinition } from '../lib/types';
import { Tag, X, Trash2, Clock, Layers, Plus, Bell } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface TimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  timerToEdit: TimerDefinition | null;
}

const colors = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#06b6d4', // cyan
  '#3b82f6', // blue
  '#a855f7', // purple
  '#ec4899', // pink
];

export default function TimerModal({ isOpen, onClose, timerToEdit }: TimerModalProps) {
  const [label, setLabel] = useState('');
  const [duration, setDuration] = useState(25);
  const [color, setColor] = useState(colors[0]);
  const [groupId, setGroupId] = useState<string | null>(null); // <-- ADDED
  const [sound, setSound] = useState<'beep' | 'bell' | 'gong'>('beep'); // <-- ADDED
  const [showNewGroup, setShowNewGroup] = useState(false); // <-- ADDED
  const [newGroupLabel, setNewGroupLabel] = useState(''); // <-- ADDED
  const [error, setError] = useState('');

  const { dispatch, groups } = useTimers(); // <-- Get groups from context
  const isEditing = !!timerToEdit;

  useEffect(() => {
    if (isOpen) {
      if (timerToEdit) {
        setLabel(timerToEdit.label);
        setDuration(timerToEdit.durationMinutes);
        setColor(timerToEdit.color);
        setGroupId(timerToEdit.groupId); // <-- SET GROUP ON EDIT
        setSound(timerToEdit.sound); // <-- SET SOUND ON EDIT
      } else {
        // Reset for new timer
        setLabel('');
        setDuration(25);
        setColor(colors[0]);
        setGroupId(groups.length > 0 ? groups[0].id : null); // <-- Default to first group
        setSound('beep'); // <-- Default sound
      }
      setError('');
      setShowNewGroup(false);
      setNewGroupLabel('');
    }
  }, [isOpen, timerToEdit, groups]); // <-- Add groups to dependency array

  if (!isOpen) {
    return null;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!label.trim()) {
      setError('Label cannot be empty.');
      return;
    }
    if (duration <= 0) {
      setError('Duration must be greater than 0.');
      return;
    }

    if (isEditing) {
      // @ts-ignore
      dispatch({
        type: 'UPDATE_TIMER',
        // @ts-ignore
        payload: { ...timerToEdit, label, color, durationMinutes: duration, groupId, sound }, // <-- ADDED new fields
      });
    } else {
      dispatch({
        type: 'ADD_TIMER',
        payload: {
          id: uuidv4(),
          label,
          color,
          durationMinutes: duration,
          groupId, // <-- ADDED
          sound, // <-- ADDED
        },
      });
    }
    onClose();
  };

  const handleDelete = () => {
    if (isEditing) {
      // We are creating a custom prompt-like modal in the future,
      // but for now, window.confirm is the simplest solution.
      if (window.confirm(`Are you sure you want to delete the timer "${timerToEdit.label}"?`)) {
        dispatch({ type: 'DELETE_TIMER', payload: { id: timerToEdit.id } });
        onClose();
      }
    }
  };

  const handleAddNewGroup = () => {
    if (!newGroupLabel.trim()) return;
    const newGroup = { id: uuidv4(), label: newGroupLabel.trim() };
    dispatch({ type: 'ADD_GROUP', payload: newGroup });
    // Automatically select the new group
    setGroupId(newGroup.id);
    // Hide the input
    setShowNewGroup(false);
    setNewGroupLabel('');
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-brand-bg bg-opacity-75 z-40 animate-overlay-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                   bg-brand-bg-light rounded-xl shadow-2xl z-50
                   w-[calc(100%-2rem)] max-w-md animate-modal-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 id="modal-title" className="text-2xl font-semibold">
              {isEditing ? 'Edit Timer' : 'Create New Timer'}
            </h2>
            <button
              onClick={onClose}
              className="text-brand-text-muted hover:text-brand-text focusable rounded-full p-1"
              aria-label="Close modal"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            {/* Label Input */}
            <div>
              <label htmlFor="timer-label" className="block text-sm font-medium mb-2">
                Label
              </label>
              <div className="relative">
                <Tag size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-muted" />
                <input
                  type="text"
                  id="timer-label"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="e.g., Work Session, Reading"
                  className="w-full bg-brand-bg border-2 border-brand-bg text-brand-text
                             rounded-lg pl-10 pr-4 py-3 focusable focus:border-brand-primary"
                />
              </div>
            </div>
            
            {/* DURATION INPUT */}
            <div>
              <label htmlFor="timer-duration" className="block text-sm font-medium mb-2">
                Duration (in minutes)
              </label>
              <div className="relative">
                <Clock size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-muted" />
                <input
                  type="number"
                  id="timer-duration"
                  value={duration}
                  onChange={(e) => setDuration(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  min="1"
                  className="w-full bg-brand-bg border-2 border-brand-bg text-brand-text
                             rounded-lg pl-10 pr-4 py-3 focusable focus:border-brand-primary"
                />
              </div>
            </div>

            {/* NEW: Group Selector */}
            <div>
              <label htmlFor="timer-group" className="block text-sm font-medium mb-2">
                Group
              </label>
              <div className="relative">
                <Layers size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-muted" />
                <select
                  id="timer-group"
                  value={groupId || ''}
                  onChange={(e) => setGroupId(e.target.value || null)}
                  className="w-full bg-brand-bg border-2 border-brand-bg text-brand-text
                             rounded-lg pl-10 pr-4 py-3 focusable focus:border-brand-primary
                             appearance-none"
                >
                  <option value="">Uncategorized</option>
                  {groups.map(group => (
                    <option key={group.id} value={group.id}>{group.label}</option>
                  ))}
                </select>
              </div>
              
              {!showNewGroup ? (
                <button
                  type="button"
                  onClick={() => setShowNewGroup(true)}
                  className="text-sm text-brand-primary hover:underline mt-2 flex items-center gap-1"
                >
                  <Plus size={16} /> Add New Group
                </button>
              ) : (
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={newGroupLabel}
                    onChange={(e) => setNewGroupLabel(e.target.value)}
                    placeholder="New group name..."
                    className="flex-1 bg-brand-bg border-2 border-brand-bg text-brand-text
                               rounded-lg px-4 py-2 focusable focus:border-brand-primary"
                  />
                  <button
                    type="button"
                    onClick={handleAddNewGroup}
                    className="px-4 py-2 bg-brand-primary text-white rounded-lg focusable"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* NEW: Sound Selector */}
            <div>
              <label htmlFor="timer-sound" className="block text-sm font-medium mb-2">
                Completion Sound
              </label>
              <div className="relative">
                <Bell size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-text-muted" />
                <select
                  id="timer-sound"
                  value={sound}
                  onChange={(e) => setSound(e.target.value as 'beep' | 'bell' | 'gong')}
                  className="w-full bg-brand-bg border-2 border-brand-bg text-brand-text
                             rounded-lg pl-10 pr-4 py-3 focusable focus:border-brand-primary
                             appearance-none"
                >
                  <option value="beep">Beep</option>
                  <option value="bell">Bell</option>
                  <option value="gong">Gong</option>
                </select>
              </div>
            </div>

            {/* Color Picker */}
            <div>
              <span className="block text-sm font-medium mb-2">Color</span>
              <div className="flex gap-3 flex-wrap">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-8 h-8 rounded-full transition-transform focusable
                                ${color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-brand-bg-light' : ''}`}
                    style={{ backgroundColor: c }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <p className="text-red-400 text-sm -mt-2">{error}</p>
            )}

            {/* Actions */}
            <div className={`flex gap-4 ${isEditing ? 'justify-between' : 'justify-end'}`}>
              {isEditing && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-5 py-3 rounded-lg text-sm font-medium
                             text-red-400 hover:bg-red-500/10 focusable"
                  aria-label="Delete timer"
                >
                  <Trash2 size={20} />
                </button>
              )}
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 rounded-lg text-sm font-medium
                             bg-brand-bg text-brand-text-muted hover:text-brand-text focusable"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-lg text-sm font-medium
                             bg-brand-primary text-white hover:opacity-90 focusable"
                >
                  {isEditing ? 'Save Changes' : 'Create'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}