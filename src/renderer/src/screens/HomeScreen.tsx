import { History, Plus } from 'lucide-react';
import { useState } from 'react';
import LanguageToggle from '../components/LanguageToggle';
import { useI18n } from '../i18n';
import NewProjectModal from './NewProjectModal';

export interface HomeScreenProps {
  onCreateProject: (name: string) => Promise<void>;
  onOpenHistory: () => void;
}

export default function HomeScreen({ onCreateProject, onOpenHistory }: HomeScreenProps) {
  const { t } = useI18n();
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  return (
    <main className="app-shell">
      <LanguageToggle className="corner-control" />
      <header className="home-hero">
        <div className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="eyebrow">{t('app.eyebrow')}</p>
        <h1>{t('app.name')}</h1>
        <p className="home-subtitle">{t('app.tagline')}</p>
      </header>

      <section className="home-actions" aria-label={t('home.actionsLabel')}>
        <button
          type="button"
          className="home-action primary"
          aria-label={t('home.new.title')}
          onClick={() => setNewProjectOpen(true)}
        >
          <span className="home-action-icon" aria-hidden="true">
            <Plus size={24} />
          </span>
          <span className="home-action-kicker">{t('home.new.kicker')}</span>
          <strong>{t('home.new.title')}</strong>
          <span>{t('home.new.description')}</span>
        </button>
        <button
          type="button"
          className="home-action"
          aria-label={t('home.history.title')}
          onClick={onOpenHistory}
        >
          <span className="home-action-icon" aria-hidden="true">
            <History size={24} />
          </span>
          <span className="home-action-kicker">{t('home.history.kicker')}</span>
          <strong>{t('home.history.title')}</strong>
          <span>{t('home.history.description')}</span>
        </button>
      </section>

      <p className="home-footnote">{t('app.localOnly')}</p>

      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
        onCreate={onCreateProject}
      />
    </main>
  );
}
