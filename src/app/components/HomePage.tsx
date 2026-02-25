import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search, Plus, Minus, Check, Trash2, ChevronRight, Clock,
  Flame, Dumbbell, RotateCcw, Save,
} from 'lucide-react';
import { EXERCISES, MUSCLE_GROUPS } from '../data/exercises';
import type { MuscleGroup } from '../data/exercises';
import { WorkoutCard } from './WorkoutCard';
import type { useWorkoutStore } from '../hooks/useWorkoutStore';

type Store = ReturnType<typeof useWorkoutStore>;

interface HomePageProps {
  store: Store;
}

export function HomePage({ store }: HomePageProps) {
  const navigate = useNavigate();
  const {
    currentWorkout,
    settings,
    streak,
    workouts,
    startWorkout,
    addExercise,
    addSet,
    updateSet,
    removeSet,
    removeExercise,
    finishWorkout,
    cancelWorkout,
    getPreviousBest,
  } = store;

  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState(false);

  // Auto-start a workout session if none exists
  useEffect(() => {
    if (!currentWorkout) {
      startWorkout();
    }
  }, [currentWorkout, startWorkout]);

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const filteredExercises = useMemo(() => {
    let results = EXERCISES;
    if (selectedMuscle) {
      results = results.filter(e => e.muscleGroup === selectedMuscle);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      results = results.filter(e => e.name.toLowerCase().includes(q));
    }
    return results.slice(0, 8);
  }, [selectedMuscle, searchQuery]);

  const handleSelectExercise = (name: string, muscleGroup: MuscleGroup) => {
    addExercise(name, muscleGroup);
    setSearchQuery('');
    setShowSearch(false);
    if (!selectedMuscle) {
      setSelectedMuscle(muscleGroup);
    }
  };

  const handleLogWorkout = () => {
    finishWorkout();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClear = () => {
    cancelWorkout();
  };

  const exerciseCount = currentWorkout?.exercises.length ?? 0;
  const totalSets = currentWorkout?.exercises.reduce((sum, ex) => sum + ex.sets.filter(s => s.completed).length, 0) ?? 0;

  const recentLogs = [...workouts].reverse().slice(0, 5);

  return (
    <div className="min-h-full flex flex-col pb-24">
      {/* Header */}
      <div className="px-5 pt-6 pb-2">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-[28px] tracking-tight text-[#f0f0f0]">
            Gr<span className="text-[#CCFF00]">yyy</span>d
          </h1>
          {streak > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 bg-[#CCFF00]/10 px-2.5 py-1 rounded-full"
            >
              <Flame size={14} className="text-[#CCFF00]" />
              <span className="text-[12px] text-[#CCFF00]">{streak}</span>
            </motion.div>
          )}
        </div>
        <p className="text-[13px] text-[#666]">{dateStr}</p>
      </div>

      {/* Saved Toast */}
      <AnimatePresence>
        {saved && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#CCFF00] text-[#0a0a0a] px-5 py-2.5 rounded-full text-[13px] shadow-[0_0_30px_rgba(204,255,0,0.3)]"
          >
            Workout logged
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Logging Area */}
      <div className="px-5 mt-3 flex-1">
        {/* Muscle Group Chips */}
        <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-none -mx-5 px-5">
          {MUSCLE_GROUPS.map(mg => (
            <motion.button
              key={mg}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedMuscle(selectedMuscle === mg ? null : mg)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] whitespace-nowrap transition-all border ${
                selectedMuscle === mg
                  ? 'bg-[#CCFF00] text-[#0a0a0a] border-[#CCFF00] shadow-[0_0_12px_rgba(204,255,0,0.2)]'
                  : 'bg-[#1a1a1a] text-[#888] border-[#2a2a2a] hover:border-[#444]'
              }`}
            >
              {mg}
            </motion.button>
          ))}
        </div>

        {/* Exercise Search */}
        <div className="relative mb-4">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#555]" />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearch(true);
              }}
              onFocus={() => setShowSearch(true)}
              placeholder="Search exercise..."
              className="w-full bg-[#151515] border border-[#2a2a2a] rounded-xl pl-10 pr-4 py-3 text-[14px] text-[#f0f0f0] placeholder-[#444] outline-none focus:border-[#CCFF00]/30 transition-colors"
            />
          </div>

          {/* Suggestions */}
          <AnimatePresence>
            {showSearch && (searchQuery.trim() || selectedMuscle) && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="absolute z-10 top-full mt-1 left-0 right-0 bg-[#151515] border border-[#2a2a2a] rounded-xl overflow-hidden shadow-lg shadow-black/30 max-h-60 overflow-y-auto"
              >
                {filteredExercises.map(ex => (
                  <button
                    key={ex.name}
                    onClick={() => handleSelectExercise(ex.name, ex.muscleGroup)}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#1e1e1e] transition-colors flex items-center justify-between border-b border-[#1e1e1e] last:border-0"
                  >
                    <span className="text-[13px] text-[#ddd]">{ex.name}</span>
                    <span className="text-[10px] text-[#555] uppercase">{ex.muscleGroup}</span>
                  </button>
                ))}
                {filteredExercises.length === 0 && (
                  <div className="px-4 py-3 text-[13px] text-[#555]">
                    No exercises found
                  </div>
                )}
                {/* Custom exercise option */}
                {searchQuery.trim() && (
                  <button
                    onClick={() => {
                      addExercise(searchQuery.trim(), selectedMuscle || 'Custom');
                      setSearchQuery('');
                      setShowSearch(false);
                    }}
                    className="w-full text-left px-4 py-2.5 bg-[#1a1a1a] hover:bg-[#222] transition-colors flex items-center gap-2"
                  >
                    <span className="text-[#CCFF00] text-[13px]">+</span>
                    <span className="text-[13px] text-[#888]">
                      Add "{searchQuery.trim()}" as custom
                    </span>
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Click away overlay */}
        {showSearch && (
          <div
            className="fixed inset-0 z-[5]"
            onClick={() => setShowSearch(false)}
          />
        )}

        {/* Empty State */}
        {exerciseCount === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#151515] border border-[#2a2a2a] flex items-center justify-center mx-auto mb-4">
              <Dumbbell size={24} className="text-[#333]" />
            </div>
            <p className="text-[#444] text-[13px]">Pick a muscle group & search an exercise</p>
          </motion.div>
        )}

        {/* Exercise Cards */}
        <div className="relative z-0 space-y-0">
          <AnimatePresence mode="popLayout">
            {currentWorkout?.exercises.map(ex => (
              <WorkoutCard
                key={ex.id}
                exercise={ex}
                previousBest={getPreviousBest(ex.name)}
                units={settings.units}
                onAddSet={() => addSet(ex.id)}
                onUpdateSet={(setId, updates) => updateSet(ex.id, setId, updates)}
                onRemoveSet={(setId) => removeSet(ex.id, setId)}
                onRemoveExercise={() => removeExercise(ex.id)}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* Log Workout + Clear */}
        {exerciseCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 space-y-3"
          >
            {/* Summary */}
            <div className="flex items-center justify-center gap-4 text-[11px] text-[#555]">
              <span>{exerciseCount} exercise{exerciseCount !== 1 ? 's' : ''}</span>
              <span className="w-1 h-1 rounded-full bg-[#333]" />
              <span>{totalSets} set{totalSets !== 1 ? 's' : ''} completed</span>
            </div>

            <div className="flex gap-3">
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleClear}
                className="flex-1 py-3 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] text-[#666] text-[13px] flex items-center justify-center gap-2"
              >
                <RotateCcw size={14} />
                Clear
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleLogWorkout}
                className="flex-[2] py-3 rounded-xl bg-[#CCFF00] text-[#0a0a0a] text-[13px] flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(204,255,0,0.15)]"
              >
                <Save size={14} />
                Log Workout
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Recent Logs Section — bottom portion */}
      <div className="mt-6 px-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[13px] text-[#555] uppercase tracking-wider">Recent Logs</h3>
          {workouts.length > 0 && (
            <button
              onClick={() => navigate('/logs')}
              className="flex items-center gap-1 text-[12px] text-[#CCFF00] hover:text-[#CCFF00]/80 transition-colors"
            >
              View All
              <ChevronRight size={14} />
            </button>
          )}
        </div>

        {recentLogs.length === 0 ? (
          <div className="bg-[#111] rounded-2xl border border-[#1e1e1e] p-6 text-center">
            <p className="text-[13px] text-[#444]">No workouts logged yet</p>
            <p className="text-[11px] text-[#333] mt-1">Your sessions will appear here</p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {recentLogs.map((w) => {
                const d = new Date(w.date);
                const dateLabel = d.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                });
                const exerciseNames = w.exercises.map(e => e.name).join(', ');
                const totalSetsInLog = w.exercises.reduce((s, e) => s + e.sets.length, 0);
                const muscleGroups = [...new Set(w.exercises.map(e => e.muscleGroup))];

                return (
                  <motion.div
                    key={w.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="bg-[#131313] rounded-xl border border-[#1e1e1e] p-3.5"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[12px] text-[#666]">{dateLabel}</span>
                      <span className="text-[11px] text-[#444]">
                        {w.exercises.length} exercise{w.exercises.length !== 1 ? 's' : ''} &middot; {totalSetsInLog} sets
                      </span>
                    </div>
                    <p className="text-[13px] text-[#999] truncate">{exerciseNames}</p>
                    <div className="flex gap-1.5 mt-2">
                      {muscleGroups.map(mg => (
                        <span
                          key={mg}
                          className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#CCFF00]/8 text-[#CCFF00]/70 uppercase tracking-wider"
                        >
                          {mg}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}