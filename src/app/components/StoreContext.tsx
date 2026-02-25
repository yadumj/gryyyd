import { createContext, useContext, type ReactNode } from 'react';
import { useWorkoutStore } from '../hooks/useWorkoutStore';

type StoreType = ReturnType<typeof useWorkoutStore>;

const StoreContext = createContext<StoreType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const store = useWorkoutStore();
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreType {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
