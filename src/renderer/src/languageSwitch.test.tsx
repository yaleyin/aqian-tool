import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HomeScreen from './screens/HomeScreen';
import { LocaleProvider } from './i18n';

function renderHome(locale: 'zh-CN' | 'en-US') {
  return render(
    <LocaleProvider initialLocale={locale}>
      <HomeScreen onCreateProject={vi.fn(async () => undefined)} onOpenHistory={vi.fn()} />
    </LocaleProvider>,
  );
}

describe('language switching', () => {
  afterEach(cleanup);

  beforeEach(() => {
    localStorage.clear();
  });

  it('starts in Chinese and switches the whole screen to English', async () => {
    const user = userEvent.setup();
    renderHome('zh-CN');

    expect(screen.getByRole('heading', { name: 'Aqian' })).toBeInTheDocument();
    expect(screen.getByText('新建消费项目')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('zh-CN');

    await user.click(screen.getByRole('button', { name: '切换到英文' }));

    expect(screen.getByText('New trip')).toBeInTheDocument();
    expect(screen.queryByText('新建消费项目')).not.toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en-US');
    expect(localStorage.getItem('aqian.locale')).toBe('en-US');
  });

  it('starts in English and switches back to Chinese', async () => {
    const user = userEvent.setup();
    renderHome('en-US');

    expect(screen.getByText('Saved trips', { selector: 'strong' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Switch to Chinese' }));

    expect(screen.getByText('历史消费项目', { selector: 'strong' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('zh-CN');
  });

  it('sets the document title', () => {
    renderHome('en-US');
    expect(document.title).toBe('Aqian');
  });
});
