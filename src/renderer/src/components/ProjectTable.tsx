import { Plus, ReceiptText, Users } from 'lucide-react';
import { formatYuan } from '@shared/money';
import {
  getActivityShares,
  getActivityTotalCents,
  getPersonTotalCents,
} from '@shared/projectOps';
import type { Project } from '@shared/types';
import { useI18n } from '../i18n';
import Button from './Button';
import EmptyState from './EmptyState';

export interface ProjectTableProps {
  project: Project;
  onEditActivity: (activityId: string) => void;
  onAddPerson: () => void;
  onAddActivity: () => void;
}

export default function ProjectTable({
  project,
  onEditActivity,
  onAddPerson,
  onAddActivity,
}: ProjectTableProps) {
  const { t } = useI18n();

  if (project.people.length === 0) {
    return (
      <EmptyState
        icon={<Users size={28} aria-hidden="true" />}
        title={t('table.emptyTitle')}
        description={t('table.emptyDescription')}
        action={
          <Button variant="primary" onClick={onAddPerson}>
            <Plus size={18} aria-hidden="true" />
            {t('table.addPerson')}
          </Button>
        }
      />
    );
  }

  const shareMaps = new Map(
    project.activities.map((activity) => [
      activity.id,
      new Map(
        getActivityShares(activity, project.people).map((share) => [
          share.personId,
          share.amountCents,
        ]),
      ),
    ]),
  );

  return (
    <div className="project-table-wrap">
      {project.activities.length === 0 ? (
        <div className="table-hint">
          <div>
            <strong>{t('table.noActivities')}</strong>
            <span>{t('table.noActivitiesHint')}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={onAddActivity}>
            <Plus size={16} aria-hidden="true" />
            {t('table.addActivity')}
          </Button>
        </div>
      ) : null}

      <div className="table-scroll">
        <table className="project-table" aria-label={t('table.label')}>
          <thead>
            <tr>
              <th scope="col" className="person-column">
                {t('table.personColumn')}
              </th>
              {project.activities.map((activity) => (
                <th scope="col" key={activity.id} className="activity-column">
                  <button
                    type="button"
                    className="activity-heading"
                    aria-label={t('table.editActivityAria', {
                      name: activity.name,
                      total: formatYuan(getActivityTotalCents(activity)),
                    })}
                    title={activity.name}
                    onClick={() => onEditActivity(activity.id)}
                  >
                    <span className="activity-name">{activity.name}</span>
                    <span className="activity-total">
                      {formatYuan(getActivityTotalCents(activity))}
                    </span>
                  </button>
                </th>
              ))}
              <th scope="col" className="total-column">
                {t('table.totalColumn')}
              </th>
            </tr>
          </thead>
          <tbody>
            {project.people.map((person) => (
              <tr key={person.id}>
                <th scope="row" className="person-name">
                  {person.name}
                </th>
                {project.activities.map((activity) => {
                  const amount = shareMaps.get(activity.id)?.get(person.id);
                  return (
                    <td key={activity.id} className="money-cell">
                      {amount === undefined ? (
                        <span className="dash" aria-label={t('table.notParticipating')}>
                          —
                        </span>
                      ) : (
                        formatYuan(amount)
                      )}
                    </td>
                  );
                })}
                <td className="money-cell person-total">
                  {formatYuan(getPersonTotalCents(project, person.id))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {project.activities.length === 0 ? (
        <div className="table-empty-note">
          <ReceiptText size={18} aria-hidden="true" />
          {t('table.footnote')}
        </div>
      ) : null}
    </div>
  );
}
