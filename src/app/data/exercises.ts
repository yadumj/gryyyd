export type MuscleGroup = 'Chest' | 'Back' | 'Shoulders' | 'Arms' | 'Legs' | 'Core';

export interface Exercise {
  name: string;
  muscleGroup: MuscleGroup;
}

export const EXERCISES: Exercise[] = [
  // Chest
  { name: 'Bench Press', muscleGroup: 'Chest' },
  { name: 'Incline Bench Press', muscleGroup: 'Chest' },
  { name: 'Decline Bench Press', muscleGroup: 'Chest' },
  { name: 'Dumbbell Flyes', muscleGroup: 'Chest' },
  { name: 'Cable Crossover', muscleGroup: 'Chest' },
  { name: 'Push Ups', muscleGroup: 'Chest' },
  { name: 'Chest Dips', muscleGroup: 'Chest' },
  { name: 'Incline Dumbbell Press', muscleGroup: 'Chest' },
  { name: 'Machine Chest Press', muscleGroup: 'Chest' },
  { name: 'Pec Deck', muscleGroup: 'Chest' },

  // Back
  { name: 'Deadlift', muscleGroup: 'Back' },
  { name: 'Pull Ups', muscleGroup: 'Back' },
  { name: 'Barbell Row', muscleGroup: 'Back' },
  { name: 'Lat Pulldown', muscleGroup: 'Back' },
  { name: 'Seated Cable Row', muscleGroup: 'Back' },
  { name: 'T-Bar Row', muscleGroup: 'Back' },
  { name: 'Dumbbell Row', muscleGroup: 'Back' },
  { name: 'Face Pull', muscleGroup: 'Back' },
  { name: 'Chin Ups', muscleGroup: 'Back' },
  { name: 'Hyperextension', muscleGroup: 'Back' },

  // Shoulders
  { name: 'Overhead Press', muscleGroup: 'Shoulders' },
  { name: 'Lateral Raise', muscleGroup: 'Shoulders' },
  { name: 'Front Raise', muscleGroup: 'Shoulders' },
  { name: 'Arnold Press', muscleGroup: 'Shoulders' },
  { name: 'Reverse Flyes', muscleGroup: 'Shoulders' },
  { name: 'Upright Row', muscleGroup: 'Shoulders' },
  { name: 'Military Press', muscleGroup: 'Shoulders' },
  { name: 'Cable Lateral Raise', muscleGroup: 'Shoulders' },
  { name: 'Dumbbell Shoulder Press', muscleGroup: 'Shoulders' },
  { name: 'Shrugs', muscleGroup: 'Shoulders' },

  // Arms
  { name: 'Barbell Curl', muscleGroup: 'Arms' },
  { name: 'Tricep Pushdown', muscleGroup: 'Arms' },
  { name: 'Hammer Curl', muscleGroup: 'Arms' },
  { name: 'Skull Crushers', muscleGroup: 'Arms' },
  { name: 'Preacher Curl', muscleGroup: 'Arms' },
  { name: 'Tricep Dips', muscleGroup: 'Arms' },
  { name: 'Concentration Curl', muscleGroup: 'Arms' },
  { name: 'Overhead Tricep Extension', muscleGroup: 'Arms' },
  { name: 'Cable Curl', muscleGroup: 'Arms' },
  { name: 'Close Grip Bench Press', muscleGroup: 'Arms' },

  // Legs
  { name: 'Squat', muscleGroup: 'Legs' },
  { name: 'Leg Press', muscleGroup: 'Legs' },
  { name: 'Romanian Deadlift', muscleGroup: 'Legs' },
  { name: 'Leg Curl', muscleGroup: 'Legs' },
  { name: 'Leg Extension', muscleGroup: 'Legs' },
  { name: 'Bulgarian Split Squat', muscleGroup: 'Legs' },
  { name: 'Calf Raise', muscleGroup: 'Legs' },
  { name: 'Hip Thrust', muscleGroup: 'Legs' },
  { name: 'Lunges', muscleGroup: 'Legs' },
  { name: 'Hack Squat', muscleGroup: 'Legs' },

  // Core
  { name: 'Plank', muscleGroup: 'Core' },
  { name: 'Hanging Leg Raise', muscleGroup: 'Core' },
  { name: 'Cable Crunch', muscleGroup: 'Core' },
  { name: 'Ab Wheel Rollout', muscleGroup: 'Core' },
  { name: 'Russian Twist', muscleGroup: 'Core' },
  { name: 'Bicycle Crunch', muscleGroup: 'Core' },
  { name: 'Dragon Flag', muscleGroup: 'Core' },
  { name: 'Dead Bug', muscleGroup: 'Core' },
  { name: 'Pallof Press', muscleGroup: 'Core' },
  { name: 'Decline Sit Up', muscleGroup: 'Core' },
];

export const MUSCLE_GROUPS: MuscleGroup[] = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core'];

// Icon names from lucide-react mapped to muscle groups
export const MUSCLE_GROUP_ICONS: Record<MuscleGroup, string> = {
  Chest: 'heart-pulse',
  Back: 'arrow-up-from-line',
  Shoulders: 'mountain',
  Arms: 'biceps-flexed',
  Legs: 'footprints',
  Core: 'circle-dot',
};