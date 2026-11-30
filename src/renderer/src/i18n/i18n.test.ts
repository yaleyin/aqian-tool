import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '@shared/errors';
import { detectLocale, errorText, formatMessage, translate } from './index';
import { enUS } from './locales/en-US';
import { zhCN } from './locales/zh-CN';

describe('dictionaries', () => {
  it('defines exactly the same keys in both languages', () => {
    expect(Object.keys(enUS).sort()).toEqual(Object.keys(zhCN).sort());
  });

  it('has no empty values', () => {
    for (const [key, value] of Object.entries(zhCN)) {
      expect(value, key).not.toBe('');
    }
    for (const [key, value] of Object.entries(enUS)) {
      expect(value, key).not.toBe('');
    }
  });
});

describe('formatMessage', () => {
  it('interpolates named parameters', () => {
    expect(formatMessage('{field}不能为空', { field: '项目名称' })).toBe('项目名称不能为空');
  });

  it('keeps unknown placeholders intact', () => {
    expect(formatMessage('hello {name}')).toBe('hello {name}');
  });

  it('picks singular and plural forms for English', () => {
    expect(formatMessage(enUS['common.peopleCount'], { count: 1 })).toBe('1 person');
    expect(formatMessage(enUS['common.peopleCount'], { count: 3 })).toBe('3 people');
    expect(formatMessage(enUS['common.activityCount'], { count: 2 })).toBe('2 activities');
  });

  it('does not split Chinese strings', () => {
    expect(formatMessage(zhCN['common.peopleCount'], { count: 1 })).toBe('1 人');
  });
});

describe('translate', () => {
  it('returns English copy for en-US', () => {
    expect(translate('en-US', 'project.addPerson')).toBe('Add people');
  });

  it('returns Chinese copy for zh-CN', () => {
    expect(translate('zh-CN', 'project.addPerson')).toBe('添加人员');
  });
});

describe('detectLocale', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('prefers the stored choice', () => {
    localStorage.setItem('aqian.locale', 'en-US');
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('zh-CN');
    expect(detectLocale()).toBe('en-US');
  });

  it('falls back to Chinese for zh systems', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('zh-Hans-CN');
    expect(detectLocale()).toBe('zh-CN');
  });

  it('falls back to English for other systems', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('de-DE');
    expect(detectLocale()).toBe('en-US');
  });

  it('ignores an invalid stored value', () => {
    localStorage.setItem('aqian.locale', 'fr-FR');
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-GB');
    expect(detectLocale()).toBe('en-US');
  });
});

describe('errorText', () => {
  const t = (key: string, params?: Record<string, string | number>) =>
    translate('en-US', key as Parameters<typeof translate>[1], params);

  it('translates a coded error', () => {
    expect(errorText(new AppError('errors.personNotFound'), t)).toBe('Person not found');
  });

  it('passes parameters through', () => {
    expect(
      errorText(new AppError('errors.required', { field: 'Person name' }), t),
    ).toBe("Person name can't be empty");
  });

  it('appends the technical detail when present', () => {
    expect(errorText(new AppError('errors.saveFailed', undefined, 'disk full'), t)).toBe(
      "Couldn't save (disk full)",
    );
  });

  it('falls back for unknown values', () => {
    expect(errorText(undefined, t)).toBe('Something went wrong');
  });
});
