import { ProgressPage } from './ProgressPage';
import { useStore } from './StoreContext';

export function ProgressWrapper() {
  const store = useStore();
  return <ProgressPage store={store} />;
}
