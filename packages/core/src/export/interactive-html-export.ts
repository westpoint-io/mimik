import { i18n } from '@/core/env';
import { type Branding, fitLogo, loadBranding } from '@/core/export/branding';
import { POPPINS_FONT_FACES } from '@/core/export/poppins';
import { blobToBase64, escapeHtml, extractDomain, formatDate, stepContext } from '@/core/export/utils';
import { actionSteps, calloutAccent, isBlock, stepNumbers, tint, variantLabel } from '@/core/guides/blocks';
import { sanitizeGuideTitle } from '@/core/guides/title';
import type { Guide, Screenshot, ScreenshotBounds, Step } from '@/core/guides/types';
import { contrastRatio } from '@/core/screenshot/color';
import { clamp, resolveTarget, resolveViewport } from '@/core/screenshot/geometry';
import { renderScreenshot } from '@/core/screenshot/render';
import { DEFAULT_TARGET_COLOR } from '@/core/screenshot/types';

interface HotspotRect {
  left: number;
  top: number;
  width: number;
  height: number;
  color: string;
}

const PCT_PRECISION = 4;
const LOGO_MAX_W = 132;
const LOGO_MAX_H = 42;
const INK = '#1E1B4B';

function fmtPct(value: number): string {
  return `${Number(value.toFixed(PCT_PRECISION))}%`;
}

function escapeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

function computeHotspot(screenshot: Screenshot, viewport: ScreenshotBounds): HotspotRect | null {
  if (!(viewport.width > 0) || !(viewport.height > 0)) return null;
  const target = resolveTarget(screenshot);
  if (!target) return null;

  const left = clamp(((target.x - viewport.x) / viewport.width) * 100, 0, 100);
  const top = clamp(((target.y - viewport.y) / viewport.height) * 100, 0, 100);
  const right = clamp(((target.x + target.width - viewport.x) / viewport.width) * 100, 0, 100);
  const bottom = clamp(((target.y + target.height - viewport.y) / viewport.height) * 100, 0, 100);
  const width = right - left;
  const height = bottom - top;
  if (!(width > 0) || !(height > 0)) return null;

  return { left, top, width, height, color: target.color || DEFAULT_TARGET_COLOR };
}

function tooltipStyle(hotspot: HotspotRect | null): string {
  if (!hotspot) return 'left:50%;bottom:16px;transform:translateX(-50%);';
  const centerX = clamp(hotspot.left + hotspot.width / 2, 18, 82);
  const below = hotspot.top + hotspot.height < 64;
  const yRule = below
    ? `top:${fmtPct(Math.min(hotspot.top + hotspot.height + 2.5, 82))};`
    : `bottom:${fmtPct(Math.min(100 - hotspot.top + 2.5, 82))};`;
  return `left:${fmtPct(centerX)};${yRule}transform:translateX(-50%);`;
}

function renderBlockSlide(step: Step, slideIndex: number, continueLabel: string): string {
  const hidden = slideIndex === 0 ? '' : ' hidden';
  const active = slideIndex === 0 ? ' data-active="true"' : '';
  if (step.blockType === 'heading') {
    return `<section class="slide slide-card" data-slide="${slideIndex}" data-block="heading"${active}${hidden}>
      <div class="interstitial">
        <h2 class="interstitial-heading">${escapeHtml(step.description)}</h2>
        <button type="button" class="btn btn-primary" data-action="continue">${escapeHtml(continueLabel)}</button>
      </div>
    </section>`;
  }

  const accent = calloutAccent(step);
  const label = variantLabel(step.calloutVariant ?? 'info');
  return `<section class="slide slide-card" data-slide="${slideIndex}" data-block="callout" role="note" aria-label="${escapeHtml(label)}"${active}${hidden}>
    <div class="interstitial callout-box" style="border-left-color:${accent};background:${tint(accent)};">
      <span class="callout-badge" style="color:${accent};">${escapeHtml(label)}</span>
      <p class="interstitial-body">${escapeHtml(step.description)}</p>
      <button type="button" class="btn btn-primary" data-action="continue">${escapeHtml(continueLabel)}</button>
    </div>
  </section>`;
}

async function renderStepSlide(
  step: Step,
  slideIndex: number,
  stepNum: number,
  screenshot: Screenshot | undefined,
): Promise<string> {
  const hidden = slideIndex === 0 ? '' : ' hidden';
  const active = slideIndex === 0 ? ' data-active="true"' : '';
  const padded = String(stepNum).padStart(2, '0');
  const title = step.description || i18n.t('export.stepLabel', [String(stepNum)]);
  const ctx = stepContext(step);
  const ctxHtml = ctx
    ? ctx.href
      ? `<a class="step-link" href="${escapeHtml(ctx.href)}" target="_blank" rel="noopener">${escapeHtml(ctx.label)}</a>`
      : `<span class="step-link">${escapeHtml(ctx.label)}</span>`
    : '';

  if (!screenshot) {
    return `<section class="slide slide-card" data-slide="${slideIndex}" data-step="${stepNum}"${active}${hidden}>
      <div class="interstitial">
        <span class="step-pill">${padded}</span>
        <p class="step-title-card">${escapeHtml(title)}</p>
        ${ctxHtml}
      </div>
    </section>`;
  }

  const rendered = await renderScreenshot(screenshot, { target: false });
  const b64 = await blobToBase64(rendered);
  const viewport = resolveViewport(screenshot);
  const hotspot = computeHotspot(screenshot, viewport);
  const alt = screenshot.edits?.alt || i18n.t('export.stepLabel', [String(stepNum)]);
  const ratio = viewport.width > 0 && viewport.height > 0 ? viewport.width / viewport.height : 16 / 9;

  const hotspotHtml = hotspot
    ? `<button type="button" class="hotspot" data-hotspot="true" aria-label="${escapeHtml(title)}" style="left:${fmtPct(hotspot.left)};top:${fmtPct(hotspot.top)};width:${fmtPct(hotspot.width)};height:${fmtPct(hotspot.height)};--hotspot:${hotspot.color};"></button>`
    : '';

  return `<section class="slide" data-slide="${slideIndex}" data-step="${stepNum}"${active}${hidden}>
    <div class="shot-stage" style="aspect-ratio:${ratio};">
      <img class="shot-img" src="data:${rendered.type};base64,${b64}" alt="${escapeHtml(alt)}" />
      ${hotspotHtml}
      <div class="tooltip" data-tooltip="true" style="${tooltipStyle(hotspot)}">
        <span class="tooltip-num">${padded}</span>
        <div class="tooltip-copy">
          <p class="tooltip-text">${escapeHtml(title)}</p>
          ${ctxHtml}
        </div>
      </div>
    </div>
  </section>`;
}

function renderCompletionSlide(
  slideIndex: number,
  totalSlides: number,
  guideTitle: string,
  actionCount: number,
  restartLabel: string,
): string {
  const hidden = totalSlides === 0 ? '' : ' hidden';
  const active = totalSlides === 0 ? ' data-active="true"' : '';
  const summaryKey = actionCount === 1 ? 'guidemeCompletion.stepsCompleted' : 'guidemeCompletion.stepsCompletedPlural';
  const summary = i18n.t(summaryKey, [String(actionCount)]);

  return `<section class="slide slide-card" data-slide="${slideIndex}" data-completion="true"${active}${hidden}>
    <div class="completion">
      <div class="completion-icon" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
      </div>
      <span class="completion-eyebrow">${escapeHtml(i18n.t('export.endLabel'))}</span>
      <h2 class="completion-title">${escapeHtml(i18n.t('guidemeCompletion.title'))}</h2>
      <p class="completion-sub">${escapeHtml(guideTitle)} · ${escapeHtml(summary)}</p>
      <button type="button" class="btn btn-primary" data-action="restart">${escapeHtml(restartLabel)}</button>
    </div>
  </section>`;
}

function buildHeader(guide: Guide, brand: Branding, domain: string | null, initialCounter: string): string {
  const title = sanitizeGuideTitle(guide.title) || i18n.t('guide.untitled');
  const logoHtml = brand.logo
    ? (() => {
        const { width, height } = fitLogo(brand.logo, LOGO_MAX_W, LOGO_MAX_H);
        return `<img src="${brand.logo.dataUrl}" width="${width}" height="${height}" alt="" class="brand-logo" />`;
      })()
    : '';
  const metaParts = [formatDate(guide.createdAt), ...(domain ? [domain] : [])];

  return `<header class="player-header">
    <div class="header-main">
      <div class="header-text">
        <span class="eyebrow">${escapeHtml(i18n.t('export.guideLabel'))}</span>
        <h1 class="guide-title">${escapeHtml(title)}</h1>
        ${guide.description ? `<p class="guide-desc">${escapeHtml(guide.description)}</p>` : ''}
        <p class="guide-meta">${escapeHtml(metaParts.join(' · '))}</p>
      </div>
      ${logoHtml}
    </div>
    <div class="progress-row">
      <div class="progress-track" data-progress-track="true"><div class="progress-bar" data-progress-bar="true"></div></div>
      <span class="step-counter" data-step-counter="true">${escapeHtml(initialCounter)}</span>
    </div>
  </header>`;
}

function buildFooter(brand: Branding): string {
  const right = brand.attribution ? i18n.t('export.madeWith') : '';
  if (!brand.footer && !right) return '';
  return `<footer class="player-footer"><span>${escapeHtml(brand.footer)}</span><span>${escapeHtml(right)}</span></footer>`;
}

function playerStyles(accent: string): string {
  return `${POPPINS_FONT_FACES}
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Poppins', sans-serif; background: #fafafc; color: ${INK}; min-height: 100vh; padding: 28px 20px 44px; }
  .player { max-width: 1040px; margin: 0 auto; display: flex; flex-direction: column; gap: 18px; }
  .player-header { background: #fff; border: 1px solid #C7D2FE; border-radius: 14px; padding: 20px 24px; display: flex; flex-direction: column; gap: 14px; }
  .header-main { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; }
  .header-text { min-width: 0; flex: 1; }
  .eyebrow { display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: #6B7280; margin-bottom: 4px; }
  .guide-title { font-size: 24px; font-weight: 700; line-height: 1.25; color: ${INK}; overflow-wrap: anywhere; }
  .guide-desc { font-size: 14px; color: #6B7280; margin-top: 4px; line-height: 1.5; }
  .guide-meta { font-size: 12px; color: #6B7280; margin-top: 6px; }
  .brand-logo { flex-shrink: 0; object-fit: contain; }
  .progress-row { display: flex; align-items: center; gap: 14px; }
  .progress-track { flex: 1; height: 8px; border-radius: 999px; background: #EEF2FF; overflow: hidden; }
  .progress-bar { height: 100%; width: 0%; background: ${accent}; border-radius: 999px; transition: width 0.25s ease; }
  .step-counter { font-size: 13px; font-weight: 600; color: ${INK}; white-space: nowrap; }
  .stage { background: #fff; border: 1px solid #C7D2FE; border-radius: 14px; overflow: hidden; box-shadow: 0 12px 32px rgba(30, 27, 75, 0.08); }
  .slide[hidden] { display: none; }
  .shot-stage { position: relative; width: 100%; background: #0B0A1F; display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .shot-img { display: block; width: 100%; height: 100%; object-fit: contain; user-select: none; }
  .hotspot { position: absolute; border: 2.5px solid var(--hotspot, ${DEFAULT_TARGET_COLOR}); border-radius: 10px; background: rgba(79, 70, 229, 0.12); cursor: pointer; padding: 0; transition: transform 0.15s ease, background 0.15s ease; animation: hotspot-pulse 1.8s ease-in-out infinite; }
  .hotspot:hover { background: rgba(79, 70, 229, 0.22); transform: scale(1.03); }
  .hotspot:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
  @keyframes hotspot-pulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.55); }
    55% { box-shadow: 0 0 0 10px rgba(79, 70, 229, 0); }
  }
  .tooltip { position: absolute; z-index: 4; max-width: min(420px, calc(100% - 24px)); background: rgba(17, 15, 43, 0.94); color: #fff; border: 1px solid rgba(199, 210, 254, 0.28); border-radius: 12px; padding: 10px 14px; display: flex; align-items: flex-start; gap: 10px; box-shadow: 0 10px 26px rgba(11, 10, 31, 0.35); pointer-events: auto; }
  .tooltip-num { flex-shrink: 0; font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: ${accent}; color: #fff; }
  .tooltip-copy { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .tooltip-text { font-size: 14px; font-weight: 600; line-height: 1.4; color: #fff; overflow-wrap: anywhere; }
  .step-link { font-size: 12px; color: #C7D2FE; text-decoration: none; overflow-wrap: anywhere; }
  .step-link:hover { text-decoration: underline; }
  .slide-card { padding: 52px 28px; display: flex; align-items: center; justify-content: center; min-height: 320px; }
  .interstitial { max-width: 600px; width: 100%; display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
  .interstitial-heading { font-size: 26px; font-weight: 700; line-height: 1.3; color: ${INK}; padding-bottom: 12px; border-bottom: 2px solid ${INK}; width: 100%; white-space: pre-wrap; }
  .callout-box { padding: 20px 22px; border-left: 4px solid ${DEFAULT_TARGET_COLOR}; border-radius: 10px; }
  .callout-badge { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
  .interstitial-body { font-size: 16px; line-height: 1.6; color: ${INK}; white-space: pre-wrap; }
  .step-pill { font-size: 13px; font-weight: 700; padding: 4px 12px; border-radius: 999px; background: #EEF2FF; color: ${INK}; }
  .step-title-card { font-size: 20px; font-weight: 700; color: ${INK}; line-height: 1.4; }
  .completion { max-width: 480px; width: 100%; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; }
  .completion-icon { width: 56px; height: 56px; border-radius: 999px; background: #ECFDF5; color: #059669; display: flex; align-items: center; justify-content: center; }
  .completion-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: #6B7280; }
  .completion-title { font-size: 26px; font-weight: 700; color: ${INK}; }
  .completion-sub { font-size: 14px; color: #6B7280; margin-bottom: 8px; }
  .controls { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .controls-group { display: flex; align-items: center; gap: 10px; }
  .btn { font: inherit; font-size: 14px; font-weight: 600; border-radius: 10px; padding: 9px 16px; cursor: pointer; border: 1px solid #C7D2FE; background: #fff; color: ${INK}; transition: background 0.15s ease, opacity 0.15s ease; }
  .btn:hover:not(:disabled) { background: #EEF2FF; }
  .btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .btn-primary { background: ${accent}; color: #fff; border-color: ${accent}; }
  .btn-primary:hover:not(:disabled) { opacity: 0.92; background: ${accent}; }
  .player-footer { display: flex; justify-content: space-between; gap: 16px; font-size: 13px; color: #6B7280; padding-top: 8px; }
  @media (prefers-reduced-motion: reduce) { .hotspot, .progress-bar { animation: none; transition: none; } }`;
}

function playerScript(total: number, stepTemplate: string, completeLabel: string): string {
  return `<script>
(function(){
  var total=${total};
  var template=${escapeJson(stepTemplate)};
  var completeLabel=${escapeJson(completeLabel)};
  var slides=Array.prototype.slice.call(document.querySelectorAll('[data-slide]'));
  var bar=document.querySelector('[data-progress-bar]');
  var counter=document.querySelector('[data-step-counter]');
  var prevBtn=document.querySelector('[data-action="prev"]');
  var nextBtn=document.querySelector('[data-action="next"]');
  var index=0;
  function render(){
    for(var i=0;i<slides.length;i++){
      var active=i===index;
      slides[i].hidden=!active;
      if(active){slides[i].setAttribute('data-active','true');}else{slides[i].removeAttribute('data-active');}
    }
    var done=index>=total;
    var pct=total===0?100:done?100:Math.round(((index+1)/total)*100);
    if(bar){bar.style.width=pct+'%';}
    if(counter){counter.textContent=done?completeLabel:template.replace('__CUR__',String(index+1)).replace('__TOT__',String(total));}
    if(prevBtn){prevBtn.disabled=index<=0;}
    if(nextBtn){nextBtn.disabled=done;}
  }
  function go(next){
    if(next<0){next=0;}
    if(next>total){next=total;}
    index=next;
    render();
  }
  document.addEventListener('click',function(e){
    var target=e.target&&e.target.closest?e.target.closest('[data-hotspot],[data-action]'):null;
    if(!target){return;}
    if(target.hasAttribute('data-hotspot')){go(index+1);return;}
    var action=target.getAttribute('data-action');
    if(action==='prev'){go(index-1);}
    else if(action==='next'||action==='continue'){go(index+1);}
    else if(action==='restart'){go(0);}
  });
  document.addEventListener('keydown',function(e){
    if(e.metaKey||e.ctrlKey||e.altKey){return;}
    if(e.key==='ArrowRight'){go(index+1);}
    else if(e.key==='ArrowLeft'){go(index-1);}
  });
  render();
})();
</script>`;
}

export async function exportGuideAsInteractiveHTML(
  guide: Guide,
  steps: Step[],
  screenshots: Map<string, Screenshot>,
): Promise<string> {
  const brand = await loadBranding();
  const buttonAccent = contrastRatio(brand.accent, '#FFFFFF') >= 4.5 ? brand.accent : INK;
  const domain = extractDomain(steps);
  const numbers = stepNumbers(steps);
  const continueLabel = i18n.t('common.continue');
  const prevLabel = i18n.t('videoPlayer.previousStep');
  const nextLabel = i18n.t('videoPlayer.nextStep');
  const restartLabel = i18n.t('guidemeCompletion.runAgain');
  const completeLabel = i18n.t('export.endLabel');
  const stepTemplate = i18n.t('export.stepOf', ['__CUR__', '__TOT__']);

  const slideHtml: string[] = [];
  for (const [index, step] of steps.entries()) {
    if (isBlock(step)) {
      slideHtml.push(renderBlockSlide(step, index, continueLabel));
    } else {
      slideHtml.push(await renderStepSlide(step, index, numbers.get(step.id) ?? 0, screenshots.get(step.id)));
    }
  }

  const total = steps.length;
  const title = sanitizeGuideTitle(guide.title) || i18n.t('guide.untitled');
  const actionCount = actionSteps(steps).length;
  slideHtml.push(renderCompletionSlide(total, total, title, actionCount, restartLabel));

  const initialCounter =
    total === 0 ? completeLabel : stepTemplate.replace('__CUR__', '1').replace('__TOT__', String(total));

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  ${guide.description ? `<meta name="description" content="${escapeHtml(guide.description)}">` : ''}
  <style>${playerStyles(buttonAccent)}</style>
</head>
<body>
  <main class="player">
    ${buildHeader(guide, brand, domain, initialCounter)}
    <div class="stage" data-stage="true">${slideHtml.join('\n')}</div>
    <nav class="controls" aria-label="${escapeHtml(i18n.t('export.guideLabel'))}">
      <div class="controls-group">
        <button type="button" class="btn" data-action="prev"${total === 0 ? ' disabled' : ''}>${escapeHtml(prevLabel)}</button>
        <button type="button" class="btn btn-primary" data-action="next"${total === 0 ? ' disabled' : ''}>${escapeHtml(nextLabel)}</button>
      </div>
      <button type="button" class="btn" data-action="restart">${escapeHtml(restartLabel)}</button>
    </nav>
    ${buildFooter(brand)}
  </main>
  ${playerScript(total, stepTemplate, completeLabel)}
</body>
</html>`;
}
