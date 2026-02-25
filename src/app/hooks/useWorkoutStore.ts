import { useState, useEffect, useCallback } from 'react';
import type { MuscleGroup } from '../data/exercises';

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup | 'Custom';
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  date: string; // ISO date string
  exercises: WorkoutExercise[];
  duration?: number; // minutes
  startTime: string;
  endTime?: string;
}

export interface Settings {
  units: 'kg' | 'lbs';
  darkMode: boolean;
}

export interface BodyweightEntry {
  date: string;
  weight: number;
}

export interface BodyMetricEntry {
  date: string;
  fatPercentage?: number;
  height?: number;
}

interface StoreData {
  workouts: Workout[];
  currentWorkout: Workout | null;
  settings: Settings;
  bodyweight: BodyweightEntry[];
  bodyMetrics: BodyMetricEntry[];
  trackHeight: boolean;
  streak: number;
  lastWorkoutDate: string | null;
}

const DEFAULT_SETTINGS: Settings = {
  units: 'kg',
  darkMode: true,
};

const DEFAULT_STORE: StoreData = {
  workouts: [],
  currentWorkout: null,
  settings: DEFAULT_SETTINGS,
  bodyweight: [],
  bodyMetrics: [],
  trackHeight: false,
  streak: 0,
  lastWorkoutDate: null,
};

function loadStore(): StoreData {
  try {
    const raw = localStorage.getItem('gryyyd_data');
    if (raw) {
      const parsed = JSON.parse(raw);
      // Merge with defaults so new fields are always present
      return { ...DEFAULT_STORE, ...parsed };
    }
  } catch {}
  return { ...DEFAULT_STORE };
}

function saveStore(data: StoreData) {
  localStorage.setItem('gryyyd_data', JSON.stringify(data));
}

function generateId() {
  return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

function calculateStreak(workouts: Workout[], lastDate: string | null): number {
  if (!lastDate || workouts.length === 0) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const last = new Date(lastDate);
  last.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays > 1) return 0;

  let streak = 1;
  const sortedDates = [...new Set(workouts.map(w => {
    const d = new Date(w.date);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }))].sort((a, b) => b - a);

  for (let i = 1; i < sortedDates.length; i++) {
    const diff = (sortedDates[i - 1] - sortedDates[i]) / (1000 * 60 * 60 * 24);
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

export function useWorkoutStore() {
  const [data, setData] = useState<StoreData>(loadStore);

  useEffect(() => {
    saveStore(data);
  }, [data]);

  const startWorkout = useCallback(() => {
    const workout: Workout = {
      id: generateId(),
      date: new Date().toISOString(),
      exercises: [],
      startTime: new Date().toISOString(),
    };
    setData(prev => ({ ...prev, currentWorkout: workout }));
  }, []);

  const addExercise = useCallback((name: string, muscleGroup: MuscleGroup | 'Custom') => {
    setData(prev => {
      if (!prev.currentWorkout) return prev;
      const exercise: WorkoutExercise = {
        id: generateId(),
        name,
        muscleGroup,
        sets: [],
      };
      return {
        ...prev,
        currentWorkout: {
          ...prev.currentWorkout,
          exercises: [...prev.currentWorkout.exercises, exercise],
        },
      };
    });
  }, []);

  const addSet = useCallback((exerciseId: string) => {
    setData(prev => {
      if (!prev.currentWorkout) return prev;
      return {
        ...prev,
        currentWorkout: {
          ...prev.currentWorkout,
          exercises: prev.currentWorkout.exercises.map(ex => {
            if (ex.id !== exerciseId) return ex;
            // Auto-fill from last set or previous session
            const lastSet = ex.sets[ex.sets.length - 1];
            let prefillWeight = 0;
            let prefillReps = 0;
            if (lastSet) {
              prefillWeight = lastSet.weight;
              prefillReps = lastSet.reps;
            } else {
              // Try previous session
              for (let i = prev.workouts.length - 1; i >= 0; i--) {
                const prevEx = prev.workouts[i].exercises.find(e => e.name === ex.name);
                if (prevEx && prevEx.sets.length > 0) {
                  prefillWeight = prevEx.sets[0].weight;
                  prefillReps = prevEx.sets[0].reps;
                  break;
                }
              }
            }
            const newSet: WorkoutSet = {
              id: generateId(),
              weight: prefillWeight,
              reps: prefillReps,
              completed: false,
            };
            return { ...ex, sets: [...ex.sets, newSet] };
          }),
        },
      };
    });
  }, []);

  const updateSet = useCallback((exerciseId: string, setId: string, updates: Partial<WorkoutSet>) => {
    setData(prev => {
      if (!prev.currentWorkout) return prev;
      return {
        ...prev,
        currentWorkout: {
          ...prev.currentWorkout,
          exercises: prev.currentWorkout.exercises.map(ex => {
            if (ex.id !== exerciseId) return ex;
            return {
              ...ex,
              sets: ex.sets.map(s => s.id === setId ? { ...s, ...updates } : s),
            };
          }),
        },
      };
    });
  }, []);

  const removeSet = useCallback((exerciseId: string, setId: string) => {
    setData(prev => {
      if (!prev.currentWorkout) return prev;
      return {
        ...prev,
        currentWorkout: {
          ...prev.currentWorkout,
          exercises: prev.currentWorkout.exercises.map(ex => {
            if (ex.id !== exerciseId) return ex;
            return { ...ex, sets: ex.sets.filter(s => s.id !== setId) };
          }),
        },
      };
    });
  }, []);

  const removeExercise = useCallback((exerciseId: string) => {
    setData(prev => {
      if (!prev.currentWorkout) return prev;
      return {
        ...prev,
        currentWorkout: {
          ...prev.currentWorkout,
          exercises: prev.currentWorkout.exercises.filter(ex => ex.id !== exerciseId),
        },
      };
    });
  }, []);

  const finishWorkout = useCallback(() => {
    setData(prev => {
      if (!prev.currentWorkout) return prev;
      const finished: Workout = {
        ...prev.currentWorkout,
        endTime: new Date().toISOString(),
      };
      const newWorkouts = [...prev.workouts, finished];
      const todayStr = new Date().toISOString().split('T')[0];
      const newStreak = calculateStreak(newWorkouts, todayStr);
      return {
        ...prev,
        workouts: newWorkouts,
        currentWorkout: null,
        streak: newStreak,
        lastWorkoutDate: todayStr,
      };
    });
  }, []);

  const cancelWorkout = useCallback(() => {
    setData(prev => ({ ...prev, currentWorkout: null }));
  }, []);

  const deleteWorkout = useCallback((workoutId: string) => {
    setData(prev => {
      const newWorkouts = prev.workouts.filter(w => w.id !== workoutId);
      const newStreak = newWorkouts.length > 0
        ? calculateStreak(newWorkouts, prev.lastWorkoutDate)
        : 0;
      return { ...prev, workouts: newWorkouts, streak: newStreak };
    });
  }, []);

  const updateSettings = useCallback((updates: Partial<Settings>) => {
    setData(prev => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  }, []);

  const addBodyweight = useCallback((weight: number) => {
    const today = new Date().toISOString().split('T')[0];
    setData(prev => ({
      ...prev,
      bodyweight: [
        ...prev.bodyweight.filter(b => b.date !== today),
        { date: today, weight },
      ],
    }));
  }, []);

  const addBodyMetric = useCallback((metric: Omit<BodyMetricEntry, 'date'>) => {
    const today = new Date().toISOString().split('T')[0];
    setData(prev => {
      const existing = prev.bodyMetrics.find(b => b.date === today);
      const updated = existing ? { ...existing, ...metric } : { date: today, ...metric };
      return {
        ...prev,
        bodyMetrics: [
          ...prev.bodyMetrics.filter(b => b.date !== today),
          updated,
        ],
      };
    });
  }, []);

  const setTrackHeight = useCallback((track: boolean) => {
    setData(prev => ({ ...prev, trackHeight: track }));
  }, []);

  const resetData = useCallback(() => {
    const fresh: StoreData = {
      workouts: [],
      currentWorkout: null,
      settings: data.settings,
      bodyweight: [],
      bodyMetrics: [],
      trackHeight: false,
      streak: 0,
      lastWorkoutDate: null,
    };
    setData(fresh);
  }, [data.settings]);

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gryyyd_export_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [data]);

  const getPreviousBest = useCallback((exerciseName: string): { weight: number; reps: number } | null => {
    for (let i = data.workouts.length - 1; i >= 0; i--) {
      const ex = data.workouts[i].exercises.find(e => e.name === exerciseName);
      if (ex && ex.sets.length > 0) {
        let best = ex.sets[0];
        for (const s of ex.sets) {
          if (s.weight * s.reps > best.weight * best.reps) best = s;
        }
        return { weight: best.weight, reps: best.reps };
      }
    }
    return null;
  }, [data.workouts]);

  const getExerciseHistory = useCallback((exerciseName: string) => {
    return data.workouts
      .filter(w => w.exercises.some(e => e.name === exerciseName))
      .map(w => {
        const ex = w.exercises.find(e => e.name === exerciseName)!;
        const totalVolume = ex.sets.reduce((sum, s) => sum + s.weight * s.reps, 0);
        const maxWeight = Math.max(...ex.sets.map(s => s.weight), 0);
        return {
          date: w.date.split('T')[0],
          volume: totalVolume,
          maxWeight,
        };
      });
  }, [data.workouts]);

  const getPersonalRecords = useCallback(() => {
    const records: Record<string, { weight: number; reps: number; date: string }> = {};
    for (const w of data.workouts) {
      for (const ex of w.exercises) {
        for (const s of ex.sets) {
          if (!records[ex.name] || s.weight > records[ex.name].weight) {
            records[ex.name] = { weight: s.weight, reps: s.reps, date: w.date.split('T')[0] };
          }
        }
      }
    }
    return records;
  }, [data.workouts]);

  const getAllExerciseNames = useCallback(() => {
    const names = new Set<string>();
    for (const w of data.workouts) {
      for (const ex of w.exercises) {
        names.add(ex.name);
      }
    }
    return Array.from(names);
  }, [data.workouts]);

  return {
    workouts: data.workouts,
    currentWorkout: data.currentWorkout,
    settings: data.settings,
    bodyweight: data.bodyweight,
    bodyMetrics: data.bodyMetrics ?? [],
    trackHeight: data.trackHeight ?? false,
    streak: data.streak,
    startWorkout,
    addExercise,
    addSet,
    updateSet,
    removeSet,
    removeExercise,
    finishWorkout,
    cancelWorkout,
    deleteWorkout,
    updateSettings,
    addBodyweight,
    addBodyMetric,
    setTrackHeight,
    resetData,
    exportData,
    getPreviousBest,
    getExerciseHistory,
    getPersonalRecords,
    getAllExerciseNames,
  };
}