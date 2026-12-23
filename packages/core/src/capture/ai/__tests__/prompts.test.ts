import { describe, expect, it } from 'vitest';
import { composePrompt } from '../custom-prompts';
import { AI_LANGUAGES, GUIDE_META_PROMPT, getLanguageSuffix } from '../prompts';

describe('GUIDE_META_PROMPT', () => {
  it('leaves the steps to composePrompt', () => {
    expect(GUIDE_META_PROMPT).not.toContain('{{steps}}');
    expect(composePrompt('guide', undefined, 'en', '1. Click Save')).toContain('Steps:\n1. Click Save');
  });

  it('keeps the 60-character title constraint', () => {
    expect(GUIDE_META_PROMPT).toContain('60 characters');
  });

  it('asks for a description of one or two sentences', () => {
    expect(GUIDE_META_PROMPT.toLowerCase()).toContain('description');
    expect(GUIDE_META_PROMPT).toMatch(/one or two sentences/i);
  });
});

describe('getLanguageSuffix', () => {
  it('returns empty string for English', () => {
    expect(getLanguageSuffix('en')).toBe('');
  });

  it('returns empty string for en-US', () => {
    expect(getLanguageSuffix('en-US')).toBe('');
  });

  it('writes the Spanish instruction in Spanish', () => {
    expect(getLanguageSuffix('es')).toContain('en español');
  });

  it('writes the French instruction in French', () => {
    expect(getLanguageSuffix('fr')).toContain('en français');
  });

  it('writes the Chinese instruction in Chinese', () => {
    expect(getLanguageSuffix('zh-CN')).toContain('请用中文输出');
  });

  it('writes the Brazilian Portuguese instruction in Portuguese', () => {
    expect(getLanguageSuffix('pt-BR')).toContain('português do Brasil');
  });

  it('writes the Russian instruction in Russian', () => {
    expect(getLanguageSuffix('ru')).toContain('на русском языке');
  });

  it('writes the Japanese, Korean and Traditional Chinese instructions in their own language', () => {
    expect(getLanguageSuffix('ja')).toContain('日本語で');
    expect(getLanguageSuffix('ko')).toContain('한국어로');
    expect(getLanguageSuffix('zh-TW')).toContain('台灣繁體中文');
  });

  it('gives Hong Kong the Traditional Chinese instruction, not the Simplified one', () => {
    expect(getLanguageSuffix('zh-HK')).toBe(getLanguageSuffix('zh-TW'));
    expect(getLanguageSuffix('zh')).toBe(getLanguageSuffix('zh-CN'));
  });

  it('matches a regional locale to its base language', () => {
    expect(getLanguageSuffix('fr-CA')).toBe(getLanguageSuffix('fr'));
  });

  it('falls back to the English instruction and the locale code for unknown languages', () => {
    const suffix = getLanguageSuffix('sv');
    expect(suffix).toContain('sv');
    expect(suffix).toContain('Write the output in');
  });

  it('writes every offered language its own instruction, never the English fallback', () => {
    for (const { code } of AI_LANGUAGES) {
      if (code === 'en') continue;
      expect(getLanguageSuffix(code)).not.toContain('Write the output in');
    }
  });

  it('writes the German instruction in German', () => {
    expect(getLanguageSuffix('de')).toContain('auf Deutsch');
  });

  it('tells every language to leave UI labels alone', () => {
    expect(getLanguageSuffix('es')).toContain('No traduzcas');
    expect(getLanguageSuffix('de')).toContain('Übersetze keine');
    expect(getLanguageSuffix('sv')).toContain('Never translate');
  });
});

describe('AI_LANGUAGES', () => {
  it('has 11 supported languages', () => {
    expect(AI_LANGUAGES).toHaveLength(11);
  });

  it('includes English as first entry', () => {
    expect(AI_LANGUAGES[0]).toEqual({ code: 'en', label: 'English' });
  });

  it('names both Chinese scripts', () => {
    expect(AI_LANGUAGES).toContainEqual({ code: 'zh-CN', label: '简体中文' });
    expect(AI_LANGUAGES).toContainEqual({ code: 'zh-TW', label: '繁體中文', beta: true });
  });

  it('marks only the languages a native speaker has not reviewed as beta', () => {
    expect(AI_LANGUAGES.filter((language) => 'beta' in language).map((language) => language.code)).toEqual([
      'zh-TW',
      'ja',
      'ko',
      'ar',
    ]);
  });

  it('includes Russian', () => {
    expect(AI_LANGUAGES).toContainEqual({ code: 'ru', label: 'Русский' });
  });

  it('each entry has code and label', () => {
    for (const lang of AI_LANGUAGES) {
      expect(lang.code).toBeTruthy();
      expect(lang.label).toBeTruthy();
    }
  });
});
