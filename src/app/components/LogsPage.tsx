import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, ChevronDown, ChevronUp, ClipboardList } from 'lucide-react';
import type { useWorkoutStore } from '../hooks/useWorkoutStore';

type Store = ReturnType<typeof useWorkoutStore>;

interface LogsPageProps {
  store: Store;
}

export function LogsPage({ store }: LogsPageProps) {
  const { workouts, settings, deleteWorkout } = store;
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sorted = [...workouts].reverse();

  const handleDelete = (id: string) => {
    deleteWorkout(id);
    setConfirmDeleteId(null);
    setExpandedId(null);
  };

  return (
    <div className="min-h-full pb-24">
      <div className="px-5 pt-6 pb-4">
        <h1 className="text-[28px] tracking-tight text-[#f0f0f0]">Logs</h1>
        <p className="text-[13px] text-[#666]">
          {workouts.length} workout{workouts.length !== 1 ? 's' : ''} logged
        </p>
      </div>

      <div className="px-5">
        {sorted.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#151515] border border-[#2a2a2a] flex items-center justify-center mx-auto mb-4">
              <ClipboardList size={24} className="text-[#333]" />
            </div>
            <p className="text-[#444] text-[14px]">No workouts yet</p>
            <p className="text-[#333] text-[12px] mt-1">Log your first workout from the Home tab</p>
          </motion.div>
        )}

        <div className="space-y-3">
          <AnimatePresence>
            {sorted.map((w) => {
              const d = new Date(w.date);
              const dateLabel = d.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              });
              const totalSets = w.exercises.reduce((s, e) => s + e.sets.length, 0);
              const totalVolume = w.exercises.reduce(
                (s, e) => s + e.sets.reduce((v, set) => v + set.weight * set.reps, 0),
                0
              );
              const isExpanded = expandedId === w.id;
              const isConfirming = confirmDeleteId === w.id;

              return (
                <motion.div
                  key={w.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="bg-[#151515] rounded-2xl border border-[#2a2a2a] overflow-hidden"
                >
                  {/* Header Row */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : w.id)}
                    className="w-full px-4 py-4 flex items-center justify-between"
                  >
                    <div className="text-left">
                      <p className="text-[14px] text-[#e0e0e0]">{dateLabel}</p>
                      <p className="text-[12px] text-[#555] mt-0.5">
                        {w.exercises.length} exercise{w.exercises.length !== 1 ? 's' : ''} &middot; {totalSets} sets
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {totalVolume > 0 && (
                        <span className="text-[12px] text-[#CCFF00]">
                          {totalVolume > 1000 ? `${(totalVolume / 1000).toFixed(1)}k` : totalVolume} {settings.units}
                        </span>
                      )}
                      {isExpanded ? (
                        <ChevronUp size={16} className="text-[#555]" />
                      ) : (
                        <ChevronDown size={16} className="text-[#555]" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Details */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 border-t border-[#1e1e1e]">
                          {w.exercises.map((ex) => (
                            <div key={ex.id} className="mt-3">
                              <div className="flex items-center gap-2 mb-1.5">
                                <span className="text-[13px] text-[#ccc]">{ex.name}</span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#CCFF00]/10 text-[#CCFF00] uppercase tracking-wider">
                                  {ex.muscleGroup}
                                </span>
                              </div>
                              <div className="space-y-1">
                                {ex.sets.map((s, idx) => (
                                  <div
                                    key={s.id}
                                    className="flex items-center gap-4 text-[12px] text-[#888] pl-2"
                                  >
                                    <span className="text-[#555] w-5">#{idx + 1}</span>
                                    <span>{s.weight} {settings.units}</span>
                                    <span>&times; {s.reps} reps</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}

                          {/* Delete */}
                          <div className="mt-4 pt-3 border-t border-[#1e1e1e]">
                            {!isConfirming ? (
                              <button
                                onClick={() => setConfirmDeleteId(w.id)}
                                className="flex items-center gap-2 text-[13px] text-[#ff4444]/70 hover:text-[#ff4444] transition-colors py-2"
                              >
                                <Trash2 size={14} />
                                Delete workout
                              </button>
                            ) : (
                              <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-[#1a1a1a] rounded-xl border border-[#ff4444]/20 p-3"
                              >
                                <p className="text-[12px] text-[#ff4444] mb-3">
                                  Delete this workout permanently?
                                </p>
                                <div className="flex gap-2">
                                  <button
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="flex-1 py-2.5 rounded-xl bg-[#222] border border-[#333] text-[13px] text-[#888]"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => handleDelete(w.id)}
                                    className="flex-1 py-2.5 rounded-xl bg-[#ff4444] text-white text-[13px]"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
