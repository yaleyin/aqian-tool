import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AppError, toAppError } from '@shared/errors';
import { addPerson, deletePerson, renamePerson } from '@shared/projectOps';
import type { Person, Project } from '@shared/types';
import { errorText, useI18n } from '../i18n';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';

export interface PeopleDrawerProps {
  open: boolean;
  project: Project;
  onClose: () => void;
  mutate: (updater: (project: Project) => Project) => void;
}

function affectedActivities(project: Project, person: Person): number {
  return project.activities.filter((activity) =>
    activity.mode === 'equal'
      ? activity.participantIds.includes(person.id)
      : activity.shares.some((share) => share.personId === person.id),
  ).length;
}

function emptyActivities(project: Project, person: Person): number {
  try {
    return project.activities.length - deletePerson(project, person.id).activities.length;
  } catch {
    return 0;
  }
}

export default function PeopleDrawer({
  open,
  project,
  onClose,
  mutate,
}: PeopleDrawerProps) {
  const { t } = useI18n();
  const [addName, setAddName] = useState('');
  const [addError, setAddError] = useState<AppError | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editError, setEditError] = useState<AppError | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Person | null>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  const skipEditBlurRef = useRef(false);

  const nameRequired = () =>
    new AppError('errors.required', { fieldKey: 'fields.personName' });

  const handleAdd = () => {
    const value = addName.trim();
    if (!value) {
      setAddError(nameRequired());
      return;
    }

    try {
      const next = addPerson(project, value);
      mutate(() => next);
      setAddName('');
      setAddError(null);
      queueMicrotask(() => addInputRef.current?.focus());
    } catch (error) {
      setAddError(toAppError(error, 'people.addFailed'));
    }
  };

  const handleAddSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleAdd();
  };

  const handleAddKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      handleAdd();
    }
  };

  const startRename = (person: Person) => {
    setEditingId(person.id);
    setEditName(person.name);
    setEditError(null);
  };

  const cancelRename = () => {
    skipEditBlurRef.current = true;
    setEditingId(null);
    setEditError(null);
  };

  const commitRename = (person: Person) => {
    const value = editName.trim();
    if (!value) {
      setEditError(nameRequired());
      return;
    }
    if (value === person.name) {
      setEditingId(null);
      setEditError(null);
      return;
    }

    try {
      const next = renamePerson(project, person.id, value);
      mutate(() => next);
      setEditingId(null);
      setEditError(null);
    } catch (error) {
      setEditError(toAppError(error, 'people.renameFailed'));
    }
  };

  const handleRenameKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
    person: Person,
  ) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancelRename();
    } else if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      commitRename(person);
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    try {
      const next = deletePerson(project, deleteTarget.id);
      mutate(() => next);
      setDeleteTarget(null);
    } catch {
      setDeleteTarget(null);
    }
  };

  const affected = deleteTarget ? affectedActivities(project, deleteTarget) : 0;
  const empty = deleteTarget ? emptyActivities(project, deleteTarget) : 0;

  return (
    <>
      <Modal open={open} onClose={onClose} title={t('people.title')} variant="drawer">
        <div className="people-drawer">
          {project.people.length === 0 ? (
            <div className="drawer-empty">
              <p>{t('people.emptyTitle')}</p>
              <span>{t('people.emptyHint')}</span>
            </div>
          ) : (
            <div className="people-list">
              {project.people.map((person) => (
                <div className="person-row" key={person.id}>
                  {editingId === person.id ? (
                    <div className="person-edit-block">
                      <input
                        className="text-input"
                        aria-label={t('people.editNameAria', { name: person.name })}
                        value={editName}
                        autoFocus
                        maxLength={20}
                        aria-invalid={Boolean(editError)}
                        onChange={(event) => {
                          setEditName(event.target.value);
                          if (editError) setEditError(null);
                        }}
                        onBlur={() => {
                          if (skipEditBlurRef.current) {
                            skipEditBlurRef.current = false;
                            return;
                          }
                          commitRename(person);
                        }}
                        onKeyDown={(event) => handleRenameKeyDown(event, person)}
                      />
                      {editError ? (
                        <p className="inline-error" role="alert">
                          {errorText(editError, t)}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <span className="person-row-name">{person.name}</span>
                  )}
                  <div className="person-row-actions">
                    <Button
                      variant="ghost"
                      className="icon-button"
                      aria-label={t('people.editAria', { name: person.name })}
                      onClick={() => startRename(person)}
                    >
                      <Pencil size={16} aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      className="icon-button icon-button--danger"
                      aria-label={t('people.deleteAria', { name: person.name })}
                      onClick={() => setDeleteTarget(person)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form className="add-person-form" onSubmit={handleAddSubmit}>
            <label htmlFor="new-person-name">{t('people.nameLabel')}</label>
            <div className="add-person-row">
              <input
                ref={addInputRef}
                id="new-person-name"
                className="text-input"
                value={addName}
                autoFocus
                maxLength={20}
                placeholder={t('people.namePlaceholder')}
                aria-invalid={Boolean(addError)}
                onChange={(event) => {
                  setAddName(event.target.value);
                  if (addError) setAddError(null);
                }}
                onKeyDown={handleAddKeyDown}
              />
              <Button
                type="submit"
                variant="primary"
                className="icon-button"
                aria-label={t('people.addAria')}
              >
                <Plus size={20} aria-hidden="true" />
              </Button>
            </div>
            {addError ? (
              <p className="inline-error" role="alert">
                {errorText(addError, t)}
              </p>
            ) : null}
          </form>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('people.deleteTitle')}
        description={
          deleteTarget
            ? t('people.deleteDescription', { affected, empty })
            : ''
        }
        confirmLabel={t('people.deleteConfirm')}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}
