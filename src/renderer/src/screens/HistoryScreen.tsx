import { ArrowLeft, FolderOpen, History, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toAppError, type AppError } from '@shared/errors';
import { formatYuan } from '@shared/money';
import type { ProjectSummary } from '@shared/types';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import LanguageToggle from '../components/LanguageToggle';
import { errorText, useI18n } from '../i18n';

export interface HistoryScreenProps {
  onBack: () => void;
  onOpenProject: (id: string) => void;
}

function formatDateTime(value: string, locale: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function HistoryScreen({ onBack, onOpenProject }: HistoryScreenProps) {
  const { locale, t } = useI18n();
  const [summaries, setSummaries] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<AppError | null>(null);
  const [actionError, setActionError] = useState<AppError | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectSummary | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setSummaries(await window.aqian.listProjects());
    } catch (error) {
      setLoadError(toAppError(error, 'history.loadError'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionError(null);
    try {
      await window.aqian.deleteProject(deleteTarget.id);
      setDeleteTarget(null);
      await loadProjects();
    } catch (error) {
      setActionError(toAppError(error, 'history.deleteTitle'));
      setDeleteTarget(null);
    }
  };

  const handleOpenFolder = async () => {
    setActionError(null);
    try {
      await window.aqian.openDataFolder();
    } catch (error) {
      setActionError(toAppError(error, 'errors.openFolderFailed'));
    }
  };

  return (
    <main className="app-shell app-shell--wide">
      <header className="page-header">
        <Button
          variant="ghost"
          className="icon-button"
          aria-label={t('project.backAria')}
          onClick={onBack}
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Button>
        <div className="page-heading">
          <p className="eyebrow">{t('history.eyebrow')}</p>
          <h1>{t('history.title')}</h1>
        </div>
        <div className="page-header-actions">
          <LanguageToggle />
          <Button variant="secondary" onClick={handleOpenFolder}>
            <FolderOpen size={18} aria-hidden="true" />
            {t('history.openFolder')}
          </Button>
        </div>
      </header>

      {actionError ? (
        <p className="inline-error banner-error" role="alert">
          {errorText(actionError, t)}
        </p>
      ) : null}

      {loading ? (
        <p className="page-status" role="status">
          {t('history.loading')}
        </p>
      ) : loadError ? (
        <EmptyState
          icon={<History size={28} aria-hidden="true" />}
          title={t('history.loadError')}
          description={errorText(loadError, t)}
          action={
            <Button variant="primary" onClick={() => void loadProjects()}>
              {t('common.retry')}
            </Button>
          }
        />
      ) : summaries.length === 0 ? (
        <EmptyState
          icon={<History size={28} aria-hidden="true" />}
          title={t('history.emptyTitle')}
          description={t('history.emptyDescription')}
          action={
            <Button variant="primary" onClick={onBack}>
              {t('history.newProject')}
            </Button>
          }
        />
      ) : (
        <section className="history-list" aria-label={t('history.listLabel')}>
          {summaries.map((summary) => {
            const unreadable = summary.status === 'unreadable';
            return (
              <article
                key={summary.id}
                className={`history-card${unreadable ? ' history-card--unreadable' : ''}`}
              >
                {unreadable ? (
                  <button
                    type="button"
                    className="history-card-main"
                    aria-label={t('history.openAria', { name: summary.name })}
                    onClick={() => onOpenProject(summary.id)}
                  >
                    <div className="history-card-heading">
                      <h2>{summary.name}</h2>
                      <span className="badge badge--danger">{t('history.unreadable')}</span>
                    </div>
                    <p className="history-meta">
                      {summary.error ? errorText(summary.error, t) : t('errors.projectUnreadable')}
                    </p>
                    <p className="history-date">{t('history.unreadableHint')}</p>
                    <p className="history-date">
                      {t('history.lastModified', {
                        date: formatDateTime(summary.updatedAt, locale),
                      })}
                    </p>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="history-card-main"
                    aria-label={t('history.openAria', { name: summary.name })}
                    onClick={() => onOpenProject(summary.id)}
                  >
                    <div className="history-card-heading">
                      <h2>{summary.name}</h2>
                      <span className="history-total">{formatYuan(summary.totalCents)}</span>
                    </div>
                    <p className="history-meta">
                      {t('common.peopleCount', { count: summary.peopleCount })} ·{' '}
                      {t('common.activityCount', { count: summary.activityCount })}
                    </p>
                    <p className="history-date">
                      {t('history.lastModified', {
                        date: formatDateTime(summary.updatedAt, locale),
                      })}
                    </p>
                  </button>
                )}
                <div className="history-card-actions">
                  <Button
                    variant="ghost"
                    className="icon-button icon-button--danger"
                    aria-label={t('history.deleteAria', { name: summary.name })}
                    onClick={() => setDeleteTarget(summary)}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </Button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('history.deleteTitle')}
        description={
          deleteTarget ? t('history.deleteDescription', { name: deleteTarget.name }) : ''
        }
        confirmLabel={t('history.deleteConfirm')}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </main>
  );
}
