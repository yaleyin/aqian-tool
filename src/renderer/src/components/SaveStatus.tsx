import { AlertCircle, Check, LoaderCircle, RotateCcw } from 'lucide-react';
import { errorText, useI18n } from '../i18n';
import type { AppError } from '@shared/errors';
import Button from './Button';

export interface SaveStatusProps {
  state: 'idle' | 'saving' | 'saved' | 'error';
  savedAt: string | null;
  error: AppError | null;
  onRetry: () => void;
  onRestore?: () => void;
}

function formatSavedAt(value: string | null, locale: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(date);
}

export default function SaveStatus({
  state,
  savedAt,
  error,
  onRetry,
  onRestore,
}: SaveStatusProps) {
  const { locale, t } = useI18n();

  if (state === 'idle') {
    return <span className="save-status" aria-live="polite" />;
  }

  if (state === 'saving') {
    return (
      <span className="save-status save-status--saving" role="status" aria-live="polite">
        <LoaderCircle className="spin" size={16} aria-hidden="true" />
        {t('save.saving')}
      </span>
    );
  }

  if (state === 'error') {
    return (
      <span className="save-status save-status--error" role="status" aria-live="polite">
        <AlertCircle size={16} aria-hidden="true" />
        <span>
          {error ? t('save.failedWithDetail', { detail: errorText(error, t) }) : t('save.failed')}
        </span>
        <Button variant="ghost" size="sm" onClick={onRetry}>
          <RotateCcw size={14} aria-hidden="true" />
          {t('save.retry')}
        </Button>
        {onRestore ? (
          <Button variant="secondary" size="sm" onClick={onRestore}>
            {t('save.restore')}
          </Button>
        ) : null}
      </span>
    );
  }

  const time = formatSavedAt(savedAt, locale);
  return (
    <span className="save-status save-status--saved" role="status" aria-live="polite">
      <Check size={16} aria-hidden="true" />
      {time ? t('save.savedAt', { time }) : t('save.saved')}
    </span>
  );
}
