import { z } from 'zod';
import { AppError } from './errors';
import { nameKey, normalizeName } from './names';
import type { Activity, Person, Project, Share } from './types';

// Validation messages below are developer-facing only. User-facing text lives in
// the i18n dictionaries and is attached by parseProject as a single error code.
const NonEmptyName = (max: number, label: string) =>
  z
    .string()
    .transform(normalizeName)
    .refine((value) => value.length > 0, `${label} must not be empty`)
    .refine((value) => value.length <= max, `${label} must be at most ${max} characters`);

const PersonSchema = z.object({
  id: z.string().min(1),
  name: NonEmptyName(20, 'Person name'),
  createdAt: z.string().min(1),
});

const ShareSchema = z.object({
  personId: z.string().min(1),
  amountCents: z.number().int().nonnegative(),
});

const EqualActivitySchema = z.object({
  id: z.string().min(1),
  name: NonEmptyName(40, 'Activity name'),
  createdAt: z.string().min(1),
  mode: z.literal('equal'),
  totalCents: z.number().int().positive(),
  participantIds: z.array(z.string().min(1)).min(1, 'Select at least one participant'),
});

const CustomActivitySchema = z
  .object({
    id: z.string().min(1),
    name: NonEmptyName(40, 'Activity name'),
    createdAt: z.string().min(1),
    mode: z.literal('custom'),
    shares: z.array(ShareSchema).min(1, 'Enter at least one amount'),
  })
  .superRefine((value, context) => {
    if (!value.shares.some((share) => share.amountCents > 0)) {
      context.addIssue({
        code: 'custom',
        message: 'Enter at least one amount greater than 0',
        path: ['shares'],
      });
    }

    const personIds = new Set<string>();
    for (const share of value.shares) {
      if (personIds.has(share.personId)) {
        context.addIssue({
          code: 'custom',
          message: 'A person can only appear once',
          path: ['shares'],
        });
        break;
      }
      personIds.add(share.personId);
    }
  });

const ActivitySchema = z.discriminatedUnion('mode', [EqualActivitySchema, CustomActivitySchema]);

const ProjectSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: z.string().min(1),
    name: NonEmptyName(40, 'Project name'),
    createdAt: z.string().min(1),
    updatedAt: z.string().min(1),
    people: z.array(PersonSchema),
    activities: z.array(ActivitySchema),
  })
  .superRefine((project, context) => {
    const personIds = new Set<string>();
    const personNameKeys = new Set<string>();

    for (const person of project.people) {
      if (personIds.has(person.id)) {
        context.addIssue({
          code: 'custom',
          message: 'Duplicate person id',
          path: ['people'],
        });
      }
      personIds.add(person.id);

      const key = nameKey(person.name);
      if (personNameKeys.has(key)) {
        context.addIssue({
          code: 'custom',
          message: 'Duplicate person name',
          path: ['people'],
        });
      }
      personNameKeys.add(key);
    }

    const activityIds = new Set<string>();
    for (const activity of project.activities) {
      if (activityIds.has(activity.id)) {
        context.addIssue({
          code: 'custom',
          message: 'Duplicate activity id',
          path: ['activities'],
        });
      }
      activityIds.add(activity.id);

      if (activity.mode === 'equal') {
        const participantIds = new Set<string>();
        for (const personId of activity.participantIds) {
          if (!personIds.has(personId)) {
            context.addIssue({
              code: 'custom',
              message: 'Activity references a missing person',
              path: ['activities'],
            });
          }
          if (participantIds.has(personId)) {
            context.addIssue({
              code: 'custom',
              message: 'Duplicate activity participant',
              path: ['activities'],
            });
          }
          participantIds.add(personId);
        }
      } else {
        for (const share of activity.shares) {
          if (!personIds.has(share.personId)) {
            context.addIssue({
              code: 'custom',
              message: 'Activity references a missing person',
              path: ['activities'],
            });
          }
        }
      }
    }
  });

export function parseProject(input: unknown): Project {
  const result = ProjectSchema.safeParse(input);
  if (!result.success) {
    throw new AppError('errors.invalidProjectData');
  }
  return result.data as Project;
}

export type { Activity, Person, Project, Share };
