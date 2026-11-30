import { ArrowLeft, FolderOpen, Pencil, ReceiptText, Users } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AppError, toAppError } from '@shared/errors';
import { formatYuan } from '@shared/money';
import {
  addActivity,
  deleteActivity,
  getProjectTotalCents,
  renameProject,
  updateActivity,
  type ActivityInput,
} from '@shared/projectOps';
import type { Activity, Project } from '@shared/types';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import LanguageToggle from '../components/LanguageToggle';
import ProjectTable from '../components/ProjectTable';
import SaveStatus from '../components/SaveStatus';
import { errorText, useI18n } from '../i18n';
import { useProjectEditor } from '../hooks/useProjectEditor';
import ActivityModal from './ActivityModal';
import PeopleDrawer from './PeopleDrawer';

export interface ProjectScreenProps {
  projectId: string;
  onBack: () => void;
}

function TitleEditor({
  project,
  mutate,
  saveState,
  saveError,
  onClose,
  onRestore,
}: {
  project: Project;
  mutate: (updater: (project: Project) => Project) => void;
  saveState: 'idle' | 'saving' | 'saved' | 'error';
  saveError: AppError | null;
  onClose: () => void;
  onRestore: () => void;
}) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(project.name);
  const [error, setError] = useState<AppError | null>(null);
  const [pending, setPending] = useState(false);
  const skipBlurRef = useRef(false);

  useEffect(() => {
    if (!pending) return;
    if (saveState === 'saved') {
      setEditing(false);
      setPending(false);
      setError(null);
    } else if (saveState === 'error' && saveError) {
      setError(saveError);
      setPending(false);
    }
  }, [pending, saveState, saveError]);

  const startEditing = () => {
    setDraft(project.name);
    setError(null);
    setPending(false);
    setEditing(true);
  };

  const commit = () => {
    if (pending) return;
    const value = draft.trim();
    if (!value) {
      setError(new AppError('project.nameEmpty'));
      return;
    }
    if (value === project.name) {
      setEditing(false);
      setError(null);
      return;
    }

    setError(null);
    setPending(true);
    try {
      mutate((current) => renameProject(current, value));
    } catch (renameError) {
      setPending(false);
      setError(toAppError(renameError, 'project.renameFailed'));
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      skipBlurRef.current = true;
      if (error) onRestore();
      setEditing(false);
      setPending(false);
      setError(null);
      setDraft(project.name);
      onClose();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    commit();
  };

  if (!editing) {
    return (
      <div className="project-title-block">
        <button
          type="button"
          className="project-title"
          aria-label={t('project.editTitleAria')}
          onClick={startEditing}
        >
          <span>{project.name}</span>
          <Pencil size={16} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="project-title-block">
      <form className="project-title-form" onSubmit={handleSubmit}>
        <input
          className="text-input project-title-input"
          aria-label={t('project.nameLabel')}
          value={draft}
          autoFocus
          maxLength={40}
          readOnly={pending}
          aria-invalid={Boolean(error)}
          onChange={(event) => {
            setDraft(event.target.value);
            if (error) setError(null);
          }}
          onBlur={() => {
            if (skipBlurRef.current) {
              skipBlurRef.current = false;
              return;
            }
            if (error) return;
            commit();
          }}
          onKeyDown={handleKeyDown}
        />
        {pending ? <span className="title-pending">{t('project.saving')}</span> : null}
      </form>
      {error ? (
        <p className="inline-error" role="alert">
          {errorText(error, t)}
        </p>
      ) : null}
    </div>
  );
}

export default function ProjectScreen({ projectId, onBack }: ProjectScreenProps) {
  const { t } = useI18n();
  const editor = useProjectEditor(projectId);
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [deleteActivityTarget, setDeleteActivityTarget] = useState<Activity | null>(null);
  const [titleEditorKey, setTitleEditorKey] = useState(0);
  const [navigationError, setNavigationError] = useState<AppError | null>(null);

  useEffect(() => {
    if (editor.saveState === 'saved') {
      setNavigationError(null);
    }
  }, [editor.saveState]);

  const restore = () => {
    editor.rollbackToSaved();
    setTitleEditorKey((key) => key + 1);
    setNavigationError(null);
  };

  const handleBack = async () => {
    const result = await editor.flushSaves();
    if (!result.ok) {
      setNavigationError(result.error ?? new AppError('project.backBlocked'));
      return;
    }
    setNavigationError(null);
    onBack();
  };

  if (editor.loading) {
    return (
      <main className="app-shell app-shell--wide">
        <p className="page-status" role="status">
          {t('project.loading')}
        </p>
      </main>
    );
  }

  if (editor.loadError || !editor.project) {
    return (
      <main className="app-shell app-shell--wide">
        <EmptyState
          icon={<FolderOpen size={28} aria-hidden="true" />}
          title={t('project.loadFailedTitle')}
          description={
            editor.loadError
              ? errorText(editor.loadError, t)
              : t('project.loadFailedFallback')
          }
          action={
            <div className="empty-state-actions">
              <Button variant="primary" onClick={onBack}>
                {t('project.backToHistory')}
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  void window.aqian.openDataFolder().catch(() => undefined);
                }}
              >
                <FolderOpen size={18} aria-hidden="true" />
                {t('project.openFolder')}
              </Button>
            </div>
          }
        />
      </main>
    );
  }

  const { project } = editor;
  const totalCents = getProjectTotalCents(project);
  const selectedActivity =
    project.activities.find((activity) => activity.id === editingActivityId) ?? null;

  const openFolder = () => {
    void window.aqian.openDataFolder().catch(() => undefined);
  };

  const openNewActivity = () => {
    setEditingActivityId(null);
    setActivityOpen(true);
  };

  const openEditActivity = (activityId: string) => {
    setEditingActivityId(activityId);
    setActivityOpen(true);
  };

  const handleActivitySubmit = (input: ActivityInput) => {
    const next = selectedActivity
      ? updateActivity(project, selectedActivity.id, input)
      : addActivity(project, input);
    editor.mutate(() => next);
    setActivityOpen(false);
    setEditingActivityId(null);
  };

  const requestDeleteActivity = () => {
    const target = selectedActivity;
    setActivityOpen(false);
    setEditingActivityId(null);
    if (target) setDeleteActivityTarget(target);
  };

  const confirmDeleteActivity = () => {
    if (!deleteActivityTarget) return;
    try {
      const next = deleteActivity(project, deleteActivityTarget.id);
      editor.mutate(() => next);
    } catch {
      // The activity is already gone or the project changed; close the confirmation.
    } finally {
      setDeleteActivityTarget(null);
    }
  };

  return (
    <main className="app-shell app-shell--wide project-screen">
      <header className="project-header">
        <Button
          variant="ghost"
          className="icon-button"
          aria-label={t('project.backAria')}
          onClick={() => void handleBack()}
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Button>
        <TitleEditor
          key={titleEditorKey}
          project={project}
          mutate={editor.mutate}
          saveState={editor.saveState}
          saveError={editor.saveError}
          onClose={() => undefined}
          onRestore={restore}
        />
        <div className="project-header-status">
          <SaveStatus
            state={editor.saveState}
            savedAt={editor.savedAt}
            error={editor.saveError}
            onRetry={editor.retrySave}
            onRestore={restore}
          />
          <LanguageToggle />
        </div>
      </header>

      {navigationError ? (
        <p className="inline-error banner-error" role="alert">
          {t('project.backBlockedDetail', { detail: errorText(navigationError, t) })}
        </p>
      ) : null}

      {editor.recoveredFromBackup ? (
        <div className="notice-banner" role="status">
          {t('project.recovered')}
        </div>
      ) : null}

      <p className="project-summary">
        <span>{t('common.peopleCount', { count: project.people.length })}</span>
        <span aria-hidden="true"> · </span>
        <span>{t('common.activityCount', { count: project.activities.length })}</span>
        <span aria-hidden="true"> · </span>
        <span>{t('project.summaryTotal')} </span>
        <strong className="project-summary-total">{formatYuan(totalCents)}</strong>
      </p>

      <div className="project-actions">
        <Button variant="primary" onClick={() => setPeopleOpen(true)}>
          <Users size={18} aria-hidden="true" />
          {t('project.addPerson')}
        </Button>
        <Button
          variant="secondary"
          onClick={openNewActivity}
          disabled={project.people.length === 0}
          title={project.people.length === 0 ? t('project.addPersonFirst') : undefined}
        >
          <ReceiptText size={18} aria-hidden="true" />
          {t('project.addActivity')}
        </Button>
        <Button variant="ghost" onClick={openFolder}>
          <FolderOpen size={18} aria-hidden="true" />
          {t('project.openFolder')}
        </Button>
      </div>

      <ProjectTable
        project={project}
        onEditActivity={openEditActivity}
        onAddPerson={() => setPeopleOpen(true)}
        onAddActivity={openNewActivity}
      />

      <PeopleDrawer
        open={peopleOpen}
        project={project}
        onClose={() => setPeopleOpen(false)}
        mutate={editor.mutate}
      />

      <ActivityModal
        open={activityOpen}
        people={project.people}
        activity={selectedActivity}
        onClose={() => {
          setActivityOpen(false);
          setEditingActivityId(null);
        }}
        onSubmit={handleActivitySubmit}
        onDelete={selectedActivity ? requestDeleteActivity : undefined}
      />

      <ConfirmDialog
        open={Boolean(deleteActivityTarget)}
        title={t('project.deleteActivityTitle')}
        description={
          deleteActivityTarget
            ? t('project.deleteActivityDescription', { name: deleteActivityTarget.name })
            : ''
        }
        confirmLabel={t('project.deleteActivityConfirm')}
        onConfirm={confirmDeleteActivity}
        onClose={() => setDeleteActivityTarget(null)}
      />
    </main>
  );
}
