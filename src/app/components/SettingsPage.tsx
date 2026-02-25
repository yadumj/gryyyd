import { useState } from 'react';
import { motion } from 'motion/react';
import { Download, Trash2, Moon, Sun, Ruler } from 'lucide-react';
import type { useWorkoutStore } from '../hooks/useWorkoutStore';

type Store = ReturnType<typeof useWorkoutStore>;

interface SettingsPageProps {
  store: Store;
}

export function SettingsPage({ store }: SettingsPageProps) {
  const { settings, updateSettings, resetData, exportData, workouts } = store;
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const totalWorkouts = workouts.length;
  const totalSets = workouts.reduce(
    (sum, w) => sum + w.exercises.reduce((s, e) => s + e.sets.length, 0),
    0
  );
  const totalVolume = workouts.reduce(
    (sum, w) =>
      sum + w.exercises.reduce(
        (s, e) => s + e.sets.reduce((v, set) => v + set.weight * set.reps, 0),
        0
      ),
    0
  );

  return (
    <div className="min-h-full pb-24">
      <div className="px-5 pt-6 pb-4">
        <h1 className="text-[28px] tracking-tight text-[#f0f0f0]">Settings</h1>
        <p className="text-[13px] text-[#666]">Customize your experience</p>
      </div>

      <div className="px-5 space-y-4">
        {/* Stats Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4"
        >
          <p className="text-[13px] text-[#555] uppercase tracking-wider mb-3">Lifetime Stats</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <p className="text-[20px] text-[#CCFF00]">{totalWorkouts}</p>
              <p className="text-[10px] text-[#555] uppercase">Workouts</p>
            </div>
            <div className="text-center">
              <p className="text-[20px] text-[#CCFF00]">{totalSets}</p>
              <p className="text-[10px] text-[#555] uppercase">Sets</p>
            </div>
            <div className="text-center">
              <p className="text-[20px] text-[#CCFF00]">
                {totalVolume > 1000 ? `${(totalVolume / 1000).toFixed(0)}k` : totalVolume}
              </p>
              <p className="text-[10px] text-[#555] uppercase">Volume ({settings.units})</p>
            </div>
          </div>
        </motion.div>

        {/* Units */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <Ruler size={16} className="text-[#888]" />
            <span className="text-[14px] text-[#ddd]">Units</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => updateSettings({ units: 'kg' })}
              className={`flex-1 py-2.5 rounded-xl text-[13px] transition-all border ${
                settings.units === 'kg'
                  ? 'bg-[#CCFF00] text-[#0a0a0a] border-[#CCFF00]'
                  : 'bg-[#1a1a1a] text-[#888] border-[#2a2a2a]'
              }`}
            >
              Kilograms (kg)
            </button>
            <button
              onClick={() => updateSettings({ units: 'lbs' })}
              className={`flex-1 py-2.5 rounded-xl text-[13px] transition-all border ${
                settings.units === 'lbs'
                  ? 'bg-[#CCFF00] text-[#0a0a0a] border-[#CCFF00]'
                  : 'bg-[#1a1a1a] text-[#888] border-[#2a2a2a]'
              }`}
            >
              Pounds (lbs)
            </button>
          </div>
        </motion.div>

        {/* Theme */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {settings.darkMode ? (
                <Moon size={16} className="text-[#888]" />
              ) : (
                <Sun size={16} className="text-[#888]" />
              )}
              <span className="text-[14px] text-[#ddd]">Dark Mode</span>
            </div>
            <button
              onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              className={`w-12 h-7 rounded-full transition-colors relative ${
                settings.darkMode ? 'bg-[#CCFF00]' : 'bg-[#333]'
              }`}
            >
              <motion.div
                animate={{ x: settings.darkMode ? 20 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="w-5 h-5 rounded-full bg-[#0a0a0a] absolute top-1"
              />
            </button>
          </div>
        </motion.div>

        {/* Export */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <button
            onClick={exportData}
            className="w-full bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4 flex items-center gap-3"
          >
            <Download size={16} className="text-[#888]" />
            <span className="text-[14px] text-[#ddd]">Export Data</span>
          </button>
        </motion.div>

        {/* Reset */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4 flex items-center gap-3"
            >
              <Trash2 size={16} className="text-[#ff4444]" />
              <span className="text-[14px] text-[#ff4444]">Reset All Data</span>
            </button>
          ) : (
            <div className="bg-[#151515] rounded-2xl border border-[#ff4444]/30 p-4">
              <p className="text-[13px] text-[#ff4444] mb-3">
                This will permanently delete all your workout data. Are you sure?
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] text-[13px] text-[#888]"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    resetData();
                    setShowResetConfirm(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#ff4444] text-white text-[13px]"
                >
                  Delete Everything
                </button>
              </div>
            </div>
          )}
        </motion.div>

        {/* Footer */}
        <div className="pt-6 pb-4 space-y-2">
          <p className="text-[11px] text-[#333] text-center">
            Gryyyd v1.0 — Built for the focused
          </p>
          <p className="text-[13px] text-[#555] text-center italic">
            Made in sweat by Yadhu
          </p>
        </div>
      </div>
    </div>
  );
}
