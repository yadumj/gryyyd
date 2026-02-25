import { HomePage } from './HomePage';
import { useStore } from './StoreContext';

export function HomeWrapper() {
  const store = useStore();
  return <HomePage store={store} />;
}
