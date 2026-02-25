import { SettingsPage } from './SettingsPage';
import { useStore } from './StoreContext';

export function SettingsWrapper() {
  const store = useStore();
  return <SettingsPage store={store} />;
}
