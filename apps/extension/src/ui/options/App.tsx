import { useCardOnIcon } from '@/ui/shared/hooks/use-card-on-icon';
import { openDashboard } from '@/ui/shared/lib/open-dashboard';
import { SettingsView } from '@/ui/shared/SettingsView';

export function App() {
  useCardOnIcon();
  return <SettingsView layout="sections" onHome={() => void openDashboard()} />;
}
