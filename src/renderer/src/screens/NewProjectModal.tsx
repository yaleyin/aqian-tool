import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useState, type FormEvent } from 'react';
import { AppError, toAppError } from '@shared/errors';
import { errorText, useI18n } from '../i18n';
import Button from '../components/Button';
import Modal from '../components/Modal';

export interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string) => Promise<void>;
}

export default function NewProjectModal({ open, onClose, onCreate }: NewProjectModalProps) {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [error, setError] = useState<AppError | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName('');
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = name.trim();
    if (!value) {
      setError(new AppError('newProject.nameRequired'));
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onCreate(value);
      onClose();
    } catch (createError) {
      setError(toAppError(createError, 'newProject.failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('newProject.title')}
      footer={
        <>
          <Dialog.Close asChild>
            <Button variant="secondary">{t('common.cancel')}</Button>
          </Dialog.Close>
          <Button type="submit" form="new-project-form" variant="primary" disabled={submitting}>
            {submitting ? t('newProject.submitting') : t('newProject.submit')}
          </Button>
        </>
      }
    >
      <form id="new-project-form" className="form-stack" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="project-name">{t('newProject.nameLabel')}</label>
          <input
            id="project-name"
            className="text-input"
            value={name}
            autoFocus
            maxLength={40}
            placeholder={t('newProject.namePlaceholder')}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'project-name-error' : undefined}
          />
          <p className="field-hint">{t('newProject.hint')}</p>
          {error ? (
            <p id="project-name-error" className="inline-error" role="alert">
              {errorText(error, t)}
            </p>
          ) : null}
        </div>
      </form>
    </Modal>
  );
}
