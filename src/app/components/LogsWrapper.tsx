import { LogsPage } from './LogsPage';
import { useStore } from './StoreContext';

export function LogsWrapper() {
  const store = useStore();
  return <LogsPage store={store} />;
}
