import { describe, expect, it } from 'vitest';
import { localeMessage, renderMessage } from './read-locale';

describe('Russian step counts', () => {
  it.each([
    ['guidemeCompletion.stepsCompleted', ['1'], 'Выполнен 1 шаг.'],
    ['guidemeCompletion.stepsCompletedPlural', ['1'], 'Выполнено шагов: 1.'],
    ['recording.recordingPlural', ['0'], 'Запись · шагов: 0'],
    ['guide.stepCountPlural', ['2'], 'Шагов: 2'],
    ['exportPreview.videoReady', ['22', '3'], 'Шагов: 22 · примерно 3 мин видео'],
    ['videoPlayer.stepCount', ['1'], 'Шагов: 1'],
    ['export.stepsCount', ['21'], 'Шагов: 21'],
    ['voice.narratedPlural', ['11'], 'Шагов с добавленными комментариями: 11.'],
  ] as const)('%s renders the count in context', (key, values, expected) => {
    expect(renderMessage('ru', key, [...values])).toBe(expected);
  });
});

describe('Russian voice labels', () => {
  it('uses the same recording label in onboarding and settings', () => {
    expect(localeMessage('ru', 'settings.voiceNarration')).toBe('Голосовые комментарии');
    expect(localeMessage('ru', 'onboarding.voiceToggleTitle')).toBe(localeMessage('ru', 'settings.voiceNarration'));
  });

  it('uses the same video voice-over label in settings and export', () => {
    expect(localeMessage('ru', 'settings.voiceover')).toBe('Озвучивание видео');
    expect(localeMessage('ru', 'exportPreview.voiceover')).toBe(localeMessage('ru', 'settings.voiceover'));
  });
});
