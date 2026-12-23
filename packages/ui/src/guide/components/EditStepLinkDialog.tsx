import { i18n } from '@mimik/core/env';
import { updateStepUrl } from '@mimik/core/guides/service';
import { logger } from '@mimik/core/logger';
import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Input } from '../../components/ui/input';

interface EditStepLinkDialogProps {
  stepId: string;
  url: string;
  onSaved: () => void;
  onCancel: () => void;
}

export function EditStepLinkDialog({ stepId, url, onSaved, onCancel }: EditStepLinkDialogProps) {
  const [value, setValue] = useState(url);
  const [invalid, setInvalid] = useState(false);
  const [saving, setSaving] = useState(false);
  const typed = value.trim();
  const unchanged = !typed || typed === url;

  const save = () => {
    if (unchanged || saving) return;
    setSaving(true);
    updateStepUrl(stepId, typed)
      .then(onSaved)
      .catch((err) => {
        setSaving(false);
        setInvalid(true);
        logger.error('Step link change failed', err);
      });
  };

  return (
    <Dialog open onOpenChange={(next) => !next && onCancel()}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>{i18n.t('editor.editStepLink')}</DialogTitle>
          <DialogDescription>{i18n.t('editor.editStepLinkHint')}</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="flex flex-col gap-3"
        >
          <Input
            value={value}
            aria-label={i18n.t('editor.editStepLink')}
            aria-invalid={invalid}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              setValue(e.target.value);
              setInvalid(false);
            }}
          />
          {invalid && (
            <p role="alert" className="text-[11px] text-destructive">
              {i18n.t('editor.editStepLinkInvalid')}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onCancel}>
              {i18n.t('common.cancel')}
            </Button>
            <Button type="submit" size="sm" disabled={unchanged || saving}>
              {i18n.t('common.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
