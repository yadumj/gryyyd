import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, X, Check, Trash2 } from 'lucide-react';
import type { WorkoutExercise, WorkoutSet } from '../hooks/useWorkoutStore';

interface WorkoutCardProps {
  exercise: WorkoutExercise;
  previousBest: { weight: number; reps: number } | null;
  units: string;
  onAddSet: () => void;
  onUpdateSet: (setId: string, updates: Partial<WorkoutSet>) => void;
  onRemoveSet: (setId: string) => void;
  onRemoveExercise: () => void;
}

export function WorkoutCard({
  exercise,
  previousBest,
  units,
  onAddSet,
  onUpdateSet,
  onRemoveSet,
  onRemoveExercise,
}: WorkoutCardProps) {
  const totalVolume = exercise.sets.reduce(
    (sum, s) => sum + (s.completed ? s.weight * s.reps : 0),
    0
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.97 }}
      transition={{ duration: 0.3 }}
      className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4 mb-3"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-[#f0f0f0] truncate">{exercise.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#CCFF00]/10 text-[#CCFF00] uppercase tracking-wider">
              {exercise.muscleGroup}
            </span>
            {previousBest && (
              <span className="text-[10px] text-[#666]">
                prev best: {previousBest.weight}{units} x {previousBest.reps}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onRemoveExercise}
          className="p-2 text-[#444] hover:text-[#ff4444] transition-colors -mr-1"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Sets Header */}
      {exercise.sets.length > 0 && (
        <div className="grid grid-cols-[36px_1fr_1fr_48px] gap-2 mb-2 px-1">
          <span className="text-[10px] text-[#555] uppercase">Set</span>
          <span className="text-[10px] text-[#555] uppercase">{units}</span>
          <span className="text-[10px] text-[#555] uppercase">Reps</span>
          <span className="text-[10px] text-[#555] uppercase text-center">Done</span>
        </div>
      )}

      {/* Sets */}
      <AnimatePresence mode="popLayout">
        {exercise.sets.map((set, idx) => (
          <SetRow
            key={set.id}
            set={set}
            index={idx + 1}
            units={units}
            onUpdate={(updates) => onUpdateSet(set.id, updates)}
            onRemove={() => onRemoveSet(set.id)}
          />
        ))}
      </AnimatePresence>

      {/* Add Set + Volume */}
      <div className="flex items-center justify-between mt-3">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onAddSet}
          className="flex items-center gap-2 text-[14px] text-[#CCFF00] hover:text-[#CCFF00]/80 transition-colors bg-[#CCFF00]/8 px-4 py-2.5 rounded-xl"
        >
          <Plus size={18} />
          Add Set
        </motion.button>
        {totalVolume > 0 && (
          <span className="text-[12px] text-[#555]">
            Vol: {totalVolume.toLocaleString()} {units}
          </span>
        )}
      </div>
    </motion.div>
  );
}

function SetRow({
  set,
  index,
  units,
  onUpdate,
  onRemove,
}: {
  set: WorkoutSet;
  index: number;
  units: string;
  onUpdate: (updates: Partial<WorkoutSet>) => void;
  onRemove: () => void;
}) {
  const [showDelete, setShowDelete] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.2 }}
      className={`grid grid-cols-[36px_1fr_1fr_48px] gap-2 items-center px-1 py-2 rounded-xl mb-1.5 transition-colors ${
        set.completed ? 'bg-[#CCFF00]/5' : 'bg-transparent'
      }`}
      onTouchStart={() => setShowDelete(true)}
      onTouchEnd={() => setTimeout(() => setShowDelete(false), 2000)}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      <span className="text-[14px] text-[#555] text-center">{index}</span>
      <input
        type="number"
        inputMode="decimal"
        value={set.weight || ''}
        onChange={(e) => onUpdate({ weight: parseFloat(e.target.value) || 0 })}
        placeholder="0"
        className="bg-[#1e1e1e] border border-[#2a2a2a] rounded-xl px-3 py-2.5 text-[15px] text-[#f0f0f0] text-center w-full outline-none focus:border-[#CCFF00]/40 transition-colors"
      />
      <input
        type="number"
        inputMode="numeric"
        value={set.reps || ''}
        onChange={(e) => onUpdate({ reps: parseInt(e.target.value) || 0 })}
        placeholder="0"
        className="bg-[#1e1e1e] border border-[#2a2a2a] rounded-xl px-3 py-2.5 text-[15px] text-[#f0f0f0] text-center w-full outline-none focus:border-[#CCFF00]/40 transition-colors"
      />
      <div className="flex justify-center">
        {showDelete && !set.completed ? (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            onClick={onRemove}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-[#ff4444]/10 text-[#ff4444]"
          >
            <X size={14} />
          </motion.button>
        ) : (
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => onUpdate({ completed: !set.completed })}
            className={`w-9 h-9 flex items-center justify-center rounded-full border transition-all ${
              set.completed
                ? 'bg-[#CCFF00] border-[#CCFF00] shadow-[0_0_12px_rgba(204,255,0,0.3)]'
                : 'border-[#333] bg-transparent'
            }`}
          >
            {set.completed && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              >
                <Check size={14} className="text-[#0a0a0a]" />
              </motion.div>
            )}
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
