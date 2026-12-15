import type { CardStep } from '@mimik/core/capture/card-view';
import { splitAtShortcut } from '@mimik/core/capture/split-at-shortcut';
import { i18n } from '@mimik/core/env';
import { DEFAULT_STEP_TEXT_POSITION } from '@mimik/core/guides/default-step-text-position';
import type { StepTextPosition } from '@mimik/core/guides/types';
import { Pause, Trash2 } from 'lucide-react';
import type { ReactNode, Ref } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../components/ui/tooltip';
import { StepSourceBadge } from '../../guide/components/StepSourceBadge';

interface CardStageProps {
  stageRef: Ref<HTMLDivElement>;
  previewRef: Ref<HTMLDivElement>;
  titleRef: Ref<HTMLParagraphElement>;
  step: CardStep | null;
  hidden: boolean;
  capturing: boolean;
  paused: boolean;
  armed: boolean;
  arrived: boolean;
  textPosition?: StepTextPosition;
  shotSrc: string | null;
  onShotLoad: () => void;
  onDelete: () => void;
  children: ReactNode;
}

export function CardStage({
  stageRef,
  previewRef,
  titleRef,
  step,
  hidden,
  capturing,
  paused,
  armed,
  arrived,
  textPosition = DEFAULT_STEP_TEXT_POSITION,
  shotSrc,
  onShotLoad,
  onDelete,
  children,
}: CardStageProps) {
  const title = step?.title ?? ' ';
  const split = splitAtShortcut(title, step?.action);
  const away = capturing ? 'invisible' : '';
  const first = textPosition === 'above' ? 'order-first' : '';
  const gapTitle = textPosition === 'above' ? 'mb-[5px]' : 'mt-[11px]';
  const gapMeta = textPosition === 'above' ? 'mb-[11px]' : 'mt-[5px]';
  const arrive = arrived ? 'animate-[arrive_0.26s_ease-out_both]' : '';
  const meta =
    [step ? i18n.t('export.stepLabel', [String(step.number)]) : '', step?.app ?? ''].filter(Boolean).join(' · ') || ' ';

  return (
    <div id="stage" ref={stageRef} hidden={hidden} className="relative flex flex-col">
      <div
        id="preview"
        ref={previewRef}
        className={`relative h-[calc(150px-var(--title-extra,0px))] overflow-hidden rounded-[10px] border border-lavender/50 bg-secondary ${away}`}
      >
        <img
          id="shot"
          src={shotSrc ?? undefined}
          alt=""
          hidden={!step?.src}
          onLoad={onShotLoad}
          className="block size-full object-contain"
        />
        <div
          id="veil"
          hidden={!paused || capturing}
          className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-card/55"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-scrim-badge text-white">
            <Pause size={16} />
          </span>
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              id="remove"
              type="button"
              hidden={!step || capturing || armed}
              aria-label={i18n.t('recording.deleteStep')}
              onClick={onDelete}
              className={`absolute top-2 right-2 flex size-7 items-center justify-center rounded-lg bg-card/95 text-foreground hover:text-destructive ${arrive}`}
            >
              <Trash2 size={13} />
            </button>
          </TooltipTrigger>
          <TooltipContent>{i18n.t('recording.deleteStep')}</TooltipContent>
        </Tooltip>
      </div>
      <p
        id="stepTitle"
        ref={titleRef}
        className={`${first} ${gapTitle} line-clamp-2 text-[13px] leading-[1.45] font-semibold ${away} ${arrive}`}
      >
        {split ? (
          <>
            {split[0]}
            <kbd className="rounded-[5px] border border-lavender bg-card px-1.5 py-px text-[0.85em] font-semibold whitespace-nowrap">
              {split[1]}
            </kbd>
            {split[2]}
          </>
        ) : (
          title
        )}
      </p>
      <div
        id="stepMeta"
        className={`${first} ${gapMeta} flex items-center gap-1.5 text-[11px] text-muted-foreground ${away} ${arrive}`}
      >
        <span id="source" hidden={!step} className="flex">
          <StepSourceBadge source={step?.source ?? 'heuristic'} />
        </span>
        <span id="metaText">{meta}</span>
      </div>
      {children}
    </div>
  );
}
