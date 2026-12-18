import { i18n, localStorage } from '@mimik/core/env';
import type { StepTextPosition } from '@mimik/core/guides/types';
import { ArrowDownToLine, ArrowUpToLine, PanelTop } from 'lucide-react';
import { useStepTextPosition } from '../hooks/use-step-text-position';
import { Segmented } from './Segmented';
import { SettingsCard } from './SettingsCard';

export function StepTextSettings() {
  const position = useStepTextPosition();

  const change = (next: StepTextPosition) => {
    void localStorage.set({ stepTextPosition: next });
  };

  return (
    <SettingsCard
      icon={PanelTop}
      title={i18n.t('settings.stepText')}
      hint={i18n.t('settings.stepTextHint')}
      action={
        <Segmented
          label={i18n.t('settings.stepText')}
          value={position}
          options={[
            { value: 'above', label: i18n.t('settings.stepTextAbove'), Icon: ArrowUpToLine },
            { value: 'below', label: i18n.t('settings.stepTextBelow'), Icon: ArrowDownToLine },
          ]}
          onChange={change}
        />
      }
    />
  );
}
