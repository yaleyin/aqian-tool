import { Languages } from 'lucide-react';
import { useI18n } from '../i18n';

export default function LanguageToggle({ className = '' }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const next = locale === 'zh-CN' ? 'en-US' : 'zh-CN';
  const label = next === 'zh-CN' ? t('app.switchToChinese') : t('app.switchToEnglish');

  return (
    <button
      type="button"
      className={`language-toggle ${className}`.trim()}
      onClick={() => setLocale(next)}
      aria-label={label}
      title={label}
    >
      <Languages size={16} aria-hidden="true" />
      <span>{next === 'zh-CN' ? '中文' : 'EN'}</span>
    </button>
  );
}
