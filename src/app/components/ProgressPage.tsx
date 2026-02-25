import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp, Trophy, Weight, ChevronDown, Ruler, Percent,
  Dumbbell,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import type { MuscleGroup } from '../data/exercises';
import { MUSCLE_GROUPS } from '../data/exercises';
import type { useWorkoutStore } from '../hooks/useWorkoutStore';

type Store = ReturnType<typeof useWorkoutStore>;

interface ProgressPageProps {
  store: Store;
}

type ProgressTab = 'workout' | 'body';

export function ProgressPage({ store }: ProgressPageProps) {
  const {
    settings,
    workouts,
    bodyweight,
    bodyMetrics: rawBodyMetrics,
    trackHeight: rawTrackHeight,
    addBodyweight,
    addBodyMetric,
    setTrackHeight,
    getExerciseHistory,
    getPersonalRecords,
  } = store;

  const bodyMetrics = rawBodyMetrics ?? [];
  const trackHeight = rawTrackHeight ?? false;

  const [activeTab, setActiveTab] = useState<ProgressTab>('workout');
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<string>('');
  const [showExerciseDropdown, setShowExerciseDropdown] = useState(false);

  // Body inputs
  const [bwInput, setBwInput] = useState('');
  const [fatInput, setFatInput] = useState('');
  const [heightInput, setHeightInput] = useState('');

  const personalRecords = getPersonalRecords();
  const exerciseData = selectedExercise ? getExerciseHistory(selectedExercise) : [];

  // Get exercises grouped by muscle group from logged workouts
  const exercisesByMuscle = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    for (const w of workouts) {
      for (const ex of w.exercises) {
        const mg = ex.muscleGroup;
        if (!map[mg]) map[mg] = new Set();
        map[mg].add(ex.name);
      }
    }
    return map;
  }, [workouts]);

  // Volume by muscle group over time for the bar chart
  const muscleVolumeData = useMemo(() => {
    const target = selectedMuscle;
    if (!target) return [];
    return workouts
      .filter(w => w.exercises.some(e => e.muscleGroup === target))
      .map(w => {
        const vol = w.exercises
          .filter(e => e.muscleGroup === target)
          .reduce((s, e) => s + e.sets.reduce((v, set) => v + set.weight * set.reps, 0), 0);
        const d = new Date(w.date);
        return {
          date: `${d.getMonth() + 1}/${d.getDate()}`,
          volume: vol,
        };
      })
      .slice(-12);
  }, [workouts, selectedMuscle]);

  // Filtered exercise names for currently selected muscle group
  const filteredExerciseNames = useMemo(() => {
    if (!selectedMuscle) return [];
    return Array.from(exercisesByMuscle[selectedMuscle] || []);
  }, [selectedMuscle, exercisesByMuscle]);

  const handleAddBw = () => {
    const val = parseFloat(bwInput);
    if (val > 0) {
      addBodyweight(val);
      setBwInput('');
    }
  };

  const handleAddFat = () => {
    const val = parseFloat(fatInput);
    if (val > 0 && val <= 100) {
      addBodyMetric({ fatPercentage: val });
      setFatInput('');
    }
  };

  const handleAddHeight = () => {
    const val = parseFloat(heightInput);
    if (val > 0) {
      addBodyMetric({ height: val });
      setHeightInput('');
    }
  };

  // Fat % chart data
  const fatData = useMemo(() => {
    return bodyMetrics
      .filter(b => b.fatPercentage !== undefined)
      .map(b => ({ date: b.date, fatPercentage: b.fatPercentage }))
      .slice(-14);
  }, [bodyMetrics]);

  // Height chart data
  const heightData = useMemo(() => {
    return bodyMetrics
      .filter(b => b.height !== undefined)
      .map(b => ({ date: b.date, height: b.height }))
      .slice(-14);
  }, [bodyMetrics]);

  return (
    <div className="min-h-full pb-24">
      <div className="px-5 pt-6 pb-4">
        <h1 className="text-[28px] tracking-tight text-[#f0f0f0]">Progress</h1>
        <p className="text-[13px] text-[#666]">Track your gains</p>
      </div>

      {/* Tab Switcher */}
      <div className="px-5 mb-5">
        <div className="flex bg-[#151515] rounded-xl border border-[#2a2a2a] p-1">
          {(['workout', 'body'] as ProgressTab[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-lg text-[13px] transition-all relative ${
                activeTab === tab ? 'text-[#0a0a0a]' : 'text-[#666]'
              }`}
            >
              {activeTab === tab && (
                <motion.div
                  layoutId="progress-tab"
                  className="absolute inset-0 bg-[#CCFF00] rounded-lg"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">
                {tab === 'workout' ? 'Workout' : 'Body'}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 space-y-5">
        <AnimatePresence mode="wait">
          {activeTab === 'workout' ? (
            <motion.div
              key="workout"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* Muscle Group Filter */}
              <div>
                <p className="text-[11px] text-[#555] uppercase tracking-wider mb-2">By Muscle Group</p>
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none -mx-5 px-5">
                  {MUSCLE_GROUPS.map(mg => {
                    const hasData = !!exercisesByMuscle[mg];
                    return (
                      <motion.button
                        key={mg}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setSelectedMuscle(selectedMuscle === mg ? null : mg);
                          setSelectedExercise('');
                          setShowExerciseDropdown(false);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-[12px] whitespace-nowrap transition-all border ${
                          selectedMuscle === mg
                            ? 'bg-[#CCFF00] text-[#0a0a0a] border-[#CCFF00] shadow-[0_0_12px_rgba(204,255,0,0.2)]'
                            : hasData
                            ? 'bg-[#1a1a1a] text-[#888] border-[#2a2a2a] hover:border-[#444]'
                            : 'bg-[#111] text-[#444] border-[#1e1e1e]'
                        }`}
                      >
                        {mg}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Muscle group volume chart */}
              {selectedMuscle && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp size={16} className="text-[#CCFF00]" />
                    <span className="text-[14px] text-[#ddd]">{selectedMuscle} Volume</span>
                  </div>
                  {muscleVolumeData.length > 0 ? (
                    <div className="h-40">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={muscleVolumeData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                          <XAxis dataKey="date" tick={{ fill: '#555', fontSize: 10 }} stroke="#333" />
                          <YAxis tick={{ fill: '#555', fontSize: 10 }} stroke="#333" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#1a1a1a',
                              border: '1px solid #2a2a2a',
                              borderRadius: '12px',
                              fontSize: '12px',
                            }}
                            labelStyle={{ color: '#888' }}
                            itemStyle={{ color: '#CCFF00' }}
                          />
                          <Bar dataKey="volume" fill="#CCFF00" radius={[4, 4, 0, 0]} name={`Volume (${settings.units})`} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-24 flex items-center justify-center text-[13px] text-[#444]">
                      No data for {selectedMuscle} yet
                    </div>
                  )}
                </motion.div>
              )}

              {/* Exercise-specific progress */}
              {selectedMuscle && filteredExerciseNames.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Dumbbell size={16} className="text-[#CCFF00]" />
                    <span className="text-[14px] text-[#ddd]">Exercise Progress</span>
                  </div>

                  {/* Exercise Selector */}
                  <div className="relative mb-4">
                    <button
                      onClick={() => setShowExerciseDropdown(!showExerciseDropdown)}
                      className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-2.5 text-[13px] text-left flex items-center justify-between"
                    >
                      <span className={selectedExercise ? 'text-[#ddd]' : 'text-[#555]'}>
                        {selectedExercise || 'Select exercise'}
                      </span>
                      <ChevronDown size={14} className="text-[#555]" />
                    </button>
                    {showExerciseDropdown && (
                      <div className="absolute z-10 top-full mt-1 left-0 right-0 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden shadow-lg max-h-48 overflow-y-auto">
                        {filteredExerciseNames.map(name => (
                          <button
                            key={name}
                            onClick={() => {
                              setSelectedExercise(name);
                              setShowExerciseDropdown(false);
                            }}
                            className="w-full text-left px-4 py-2.5 text-[13px] text-[#ddd] hover:bg-[#222] transition-colors border-b border-[#222] last:border-0"
                          >
                            {name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Chart */}
                  {exerciseData.length > 0 ? (
                    <div className="h-44">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={exerciseData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                          <XAxis
                            dataKey="date"
                            tick={{ fill: '#555', fontSize: 10 }}
                            tickFormatter={(v) => {
                              const d = new Date(v);
                              return `${d.getMonth() + 1}/${d.getDate()}`;
                            }}
                            stroke="#333"
                          />
                          <YAxis tick={{ fill: '#555', fontSize: 10 }} stroke="#333" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#1a1a1a',
                              border: '1px solid #2a2a2a',
                              borderRadius: '12px',
                              fontSize: '12px',
                            }}
                            labelStyle={{ color: '#888' }}
                            itemStyle={{ color: '#CCFF00' }}
                          />
                          <Line
                            type="monotone"
                            dataKey="maxWeight"
                            stroke="#CCFF00"
                            strokeWidth={2}
                            dot={{ r: 3, fill: '#CCFF00' }}
                            activeDot={{ r: 5, fill: '#CCFF00', stroke: '#0a0a0a', strokeWidth: 2 }}
                            name={`Max (${settings.units})`}
                          />
                          <Line
                            type="monotone"
                            dataKey="volume"
                            stroke="#555"
                            strokeWidth={1}
                            strokeDasharray="4 4"
                            dot={false}
                            name="Volume"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-24 flex items-center justify-center text-[13px] text-[#444]">
                      {selectedExercise ? 'Not enough data yet' : 'Select an exercise'}
                    </div>
                  )}
                </motion.div>
              )}

              {/* No muscle selected — show PRs */}
              {!selectedMuscle && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy size={16} className="text-[#CCFF00]" />
                    <span className="text-[14px] text-[#ddd]">Personal Records</span>
                  </div>

                  {Object.keys(personalRecords).length === 0 ? (
                    <p className="text-[12px] text-[#444] text-center py-4">
                      Complete workouts to set records
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {Object.entries(personalRecords).map(([name, record]) => (
                        <div
                          key={name}
                          className="flex items-center justify-between py-2 border-b border-[#1e1e1e] last:border-0"
                        >
                          <div>
                            <p className="text-[13px] text-[#ddd]">{name}</p>
                            <p className="text-[10px] text-[#555]">{record.date}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[14px] text-[#CCFF00]">
                              {record.weight} {settings.units}
                            </p>
                            <p className="text-[10px] text-[#555]">x {record.reps} reps</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {/* Muscle group PR summary when a group is selected */}
              {selectedMuscle && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy size={16} className="text-[#CCFF00]" />
                    <span className="text-[14px] text-[#ddd]">{selectedMuscle} PRs</span>
                  </div>
                  {(() => {
                    const groupPRs = Object.entries(personalRecords).filter(([name]) => {
                      return workouts.some(w =>
                        w.exercises.some(e => e.name === name && e.muscleGroup === selectedMuscle)
                      );
                    });
                    if (groupPRs.length === 0) {
                      return (
                        <p className="text-[12px] text-[#444] text-center py-3">
                          No PRs for {selectedMuscle} yet
                        </p>
                      );
                    }
                    return (
                      <div className="space-y-2">
                        {groupPRs.map(([name, record]) => (
                          <div
                            key={name}
                            className="flex items-center justify-between py-2 border-b border-[#1e1e1e] last:border-0"
                          >
                            <div>
                              <p className="text-[13px] text-[#ddd]">{name}</p>
                              <p className="text-[10px] text-[#555]">{record.date}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-[14px] text-[#CCFF00]">
                                {record.weight} {settings.units}
                              </p>
                              <p className="text-[10px] text-[#555]">x {record.reps} reps</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="body"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* Bodyweight */}
              <div className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Weight size={16} className="text-[#CCFF00]" />
                  <span className="text-[14px] text-[#ddd]">Body Weight</span>
                </div>

                <div className="flex gap-2 mb-3">
                  <input
                    type="number"
                    inputMode="decimal"
                    value={bwInput}
                    onChange={(e) => setBwInput(e.target.value)}
                    placeholder={`Today's weight (${settings.units})`}
                    className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-3 py-3 text-[14px] text-[#f0f0f0] placeholder-[#444] outline-none focus:border-[#CCFF00]/30 transition-colors"
                  />
                  <button
                    onClick={handleAddBw}
                    className="px-5 py-3 bg-[#CCFF00] text-[#0a0a0a] rounded-xl text-[14px]"
                  >
                    Log
                  </button>
                </div>

                {bodyweight.length > 1 ? (
                  <div className="h-36">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={bodyweight.slice(-14)}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis
                          dataKey="date"
                          tick={{ fill: '#555', fontSize: 10 }}
                          tickFormatter={(v) => {
                            const d = new Date(v);
                            return `${d.getMonth() + 1}/${d.getDate()}`;
                          }}
                          stroke="#333"
                        />
                        <YAxis tick={{ fill: '#555', fontSize: 10 }} stroke="#333" domain={['auto', 'auto']} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1a1a1a',
                            border: '1px solid #2a2a2a',
                            borderRadius: '12px',
                            fontSize: '12px',
                          }}
                          labelStyle={{ color: '#888' }}
                          itemStyle={{ color: '#CCFF00' }}
                        />
                        <Line
                          type="monotone"
                          dataKey="weight"
                          stroke="#CCFF00"
                          strokeWidth={2}
                          dot={{ r: 3, fill: '#CCFF00' }}
                          name={settings.units}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-[12px] text-[#444] text-center py-4">
                    {bodyweight.length === 1 ? 'Log one more to see your trend' : 'Start logging to track your weight'}
                  </p>
                )}
              </div>

              {/* Body Fat % */}
              <div className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Percent size={16} className="text-[#CCFF00]" />
                  <span className="text-[14px] text-[#ddd]">Body Fat %</span>
                </div>

                <div className="flex gap-2 mb-3">
                  <input
                    type="number"
                    inputMode="decimal"
                    value={fatInput}
                    onChange={(e) => setFatInput(e.target.value)}
                    placeholder="Fat percentage"
                    className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-3 py-3 text-[14px] text-[#f0f0f0] placeholder-[#444] outline-none focus:border-[#CCFF00]/30 transition-colors"
                  />
                  <button
                    onClick={handleAddFat}
                    className="px-5 py-3 bg-[#CCFF00] text-[#0a0a0a] rounded-xl text-[14px]"
                  >
                    Log
                  </button>
                </div>

                {fatData.length > 1 ? (
                  <div className="h-36">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={fatData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                        <XAxis
                          dataKey="date"
                          tick={{ fill: '#555', fontSize: 10 }}
                          tickFormatter={(v) => {
                            const d = new Date(v);
                            return `${d.getMonth() + 1}/${d.getDate()}`;
                          }}
                          stroke="#333"
                        />
                        <YAxis tick={{ fill: '#555', fontSize: 10 }} stroke="#333" domain={['auto', 'auto']} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1a1a1a',
                            border: '1px solid #2a2a2a',
                            borderRadius: '12px',
                            fontSize: '12px',
                          }}
                          labelStyle={{ color: '#888' }}
                          itemStyle={{ color: '#CCFF00' }}
                        />
                        <Line
                          type="monotone"
                          dataKey="fatPercentage"
                          stroke="#CCFF00"
                          strokeWidth={2}
                          dot={{ r: 3, fill: '#CCFF00' }}
                          name="Fat %"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-[12px] text-[#444] text-center py-4">
                    {fatData.length === 1 ? 'Log one more to see your trend' : 'Start logging to track body fat'}
                  </p>
                )}
              </div>

              {/* Height */}
              <div className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Ruler size={16} className="text-[#CCFF00]" />
                    <span className="text-[14px] text-[#ddd]">Height</span>
                  </div>
                  <button
                    onClick={() => setTrackHeight(!trackHeight)}
                    className={`w-11 h-6 rounded-full transition-colors relative ${
                      trackHeight ? 'bg-[#CCFF00]' : 'bg-[#333]'
                    }`}
                  >
                    <motion.div
                      animate={{ x: trackHeight ? 20 : 2 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      className="w-4.5 h-4.5 rounded-full bg-[#0a0a0a] absolute top-[3px] w-[18px] h-[18px]"
                    />
                  </button>
                </div>

                {!trackHeight ? (
                  <p className="text-[12px] text-[#444] text-center py-3">
                    Enable to track height changes over time
                  </p>
                ) : (
                  <>
                    <div className="flex gap-2 mb-3">
                      <input
                        type="number"
                        inputMode="decimal"
                        value={heightInput}
                        onChange={(e) => setHeightInput(e.target.value)}
                        placeholder="Height (cm)"
                        className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-3 py-3 text-[14px] text-[#f0f0f0] placeholder-[#444] outline-none focus:border-[#CCFF00]/30 transition-colors"
                      />
                      <button
                        onClick={handleAddHeight}
                        className="px-5 py-3 bg-[#CCFF00] text-[#0a0a0a] rounded-xl text-[14px]"
                      >
                        Log
                      </button>
                    </div>

                    {heightData.length > 1 ? (
                      <div className="h-36">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={heightData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                            <XAxis
                              dataKey="date"
                              tick={{ fill: '#555', fontSize: 10 }}
                              tickFormatter={(v) => {
                                const d = new Date(v);
                                return `${d.getMonth() + 1}/${d.getDate()}`;
                              }}
                              stroke="#333"
                            />
                            <YAxis tick={{ fill: '#555', fontSize: 10 }} stroke="#333" domain={['auto', 'auto']} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#1a1a1a',
                                border: '1px solid #2a2a2a',
                                borderRadius: '12px',
                                fontSize: '12px',
                              }}
                              labelStyle={{ color: '#888' }}
                              itemStyle={{ color: '#CCFF00' }}
                            />
                            <Line
                              type="monotone"
                              dataKey="height"
                              stroke="#CCFF00"
                              strokeWidth={2}
                              dot={{ r: 3, fill: '#CCFF00' }}
                              name="Height (cm)"
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-[12px] text-[#444] text-center py-4">
                        {heightData.length === 1 ? 'Log one more to see changes' : 'Start logging your height'}
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Quick Stats Summary */}
              {(bodyweight.length > 0 || fatData.length > 0) && (
                <div className="bg-[#151515] rounded-2xl border border-[#2a2a2a] p-4">
                  <p className="text-[11px] text-[#555] uppercase tracking-wider mb-3">Current</p>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center">
                      <p className="text-[18px] text-[#CCFF00]">
                        {bodyweight.length > 0 ? bodyweight[bodyweight.length - 1].weight : '--'}
                      </p>
                      <p className="text-[10px] text-[#555] uppercase">{settings.units}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[18px] text-[#CCFF00]">
                        {fatData.length > 0 ? `${fatData[fatData.length - 1].fatPercentage}%` : '--'}
                      </p>
                      <p className="text-[10px] text-[#555] uppercase">Body Fat</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[18px] text-[#CCFF00]">
                        {heightData.length > 0 ? `${heightData[heightData.length - 1].height}` : '--'}
                      </p>
                      <p className="text-[10px] text-[#555] uppercase">cm</p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}