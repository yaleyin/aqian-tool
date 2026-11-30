export type ErrorParams = Record<string, string | number>;

export interface AppErrorShape {
  code: string;
  params?: ErrorParams;
  detail?: string;
}

/**
 * An error carrying a dictionary code instead of a user-visible message.
 * The renderer translates it with the active locale.
 */
export class AppError extends Error {
  readonly code: string;
  readonly params?: ErrorParams;
  readonly detail?: string;

  constructor(code: string, params?: ErrorParams, detail?: string) {
    super(code);
    this.name = 'AppError';
    this.code = code;
    this.params = params;
    this.detail = detail;
  }
}

/** Domain rule violation. Same shape as AppError, distinct for callers that care. */
export class DomainError extends AppError {
  constructor(code: string, params?: ErrorParams) {
    super(code, params);
    this.name = 'DomainError';
  }
}

function isShape(value: unknown): value is AppErrorShape {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { code?: unknown }).code === 'string' &&
    (value as { code: string }).code.length > 0
  );
}

export function toAppError(value: unknown, fallbackCode = 'errors.unexpected'): AppError {
  if (value instanceof AppError) return value;
  if (isShape(value)) {
    const params = (value as AppErrorShape).params;
    const detail = (value as AppErrorShape).detail;
    return new AppError(
      value.code,
      params && typeof params === 'object' ? params : undefined,
      typeof detail === 'string' && detail ? detail : undefined,
    );
  }
  if (value instanceof Error) {
    return new AppError(fallbackCode, undefined, value.message || undefined);
  }
  if (typeof value === 'string' && value) {
    return new AppError(fallbackCode, undefined, value);
  }
  return new AppError(fallbackCode);
}
