import { i18n } from '@mimik/core/env';
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@mimik/ui';
import { Globe } from 'lucide-react';
import { useEffect, useState } from 'react';
import { browser } from '#imports';
import { getRecordableTabs, type RecordableTab } from '@/capture/recordable-tabs';

interface CaptureTabDialogProps {
  open: boolean;
  inserting: boolean;
  onCancel: () => void;
  onStart: (tabId: number) => void;
}

export function CaptureTabDialog({ open, inserting, onCancel, onStart }: CaptureTabDialogProps) {
  const [tabs, setTabs] = useState<RecordableTab[]>([]);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let latest = 0;
    setSelected(null);
    const sync = (reset: boolean) => {
      const run = ++latest;
      return getRecordableTabs().then((next) => {
        if (cancelled || run !== latest) return;
        setTabs(next);
        setSelected((current) =>
          !reset && current !== null && next.some((tab) => tab.id === current)
            ? current
            : (next.find((tab) => tab.active)?.id ?? null),
        );
      });
    };

    void sync(true);
    const refresh = () => void sync(false);
    browser.tabs.onCreated.addListener(refresh);
    browser.tabs.onRemoved.addListener(refresh);
    browser.tabs.onUpdated.addListener(refresh);
    browser.tabs.onActivated.addListener(refresh);
    return () => {
      cancelled = true;
      browser.tabs.onCreated.removeListener(refresh);
      browser.tabs.onRemoved.removeListener(refresh);
      browser.tabs.onUpdated.removeListener(refresh);
      browser.tabs.onActivated.removeListener(refresh);
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onCancel()}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{i18n.t(inserting ? 'capture.moreStepsTitle' : 'capture.startCapture')}</DialogTitle>
          <DialogDescription>
            {i18n.t(inserting ? 'capture.moreStepsBody' : 'capture.newCaptureBody')}
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[240px] overflow-y-auto flex flex-col gap-1.5">
          {tabs.length === 0 ? (
            <p className="text-[13px] text-muted-foreground py-2">{i18n.t('capture.noRecordableTabs')}</p>
          ) : (
            tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelected(tab.id)}
                aria-pressed={selected === tab.id}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                  selected === tab.id ? 'border-accent bg-secondary' : 'border-border hover:bg-secondary'
                }`}
              >
                {tab.favIconUrl ? (
                  <img src={tab.favIconUrl} alt="" width={16} height={16} className="shrink-0 rounded" />
                ) : (
                  <Globe size={16} className="shrink-0 text-muted-foreground" />
                )}
                <span className="truncate text-[13px] text-foreground">{tab.title}</span>
                {tab.active && tabs.length > 1 && (
                  <span className="ml-auto shrink-0 leading-none text-[10px] font-bold tracking-wide text-violet-dark">
                    {i18n.t('capture.thisTab')}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onCancel}>
            {i18n.t('common.cancel')}
          </Button>
          <Button size="sm" disabled={selected === null} onClick={() => selected !== null && onStart(selected)}>
            {i18n.t('capture.startCapture')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
