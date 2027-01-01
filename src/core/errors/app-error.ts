export type AppErrorKind =
  | "network"
  | "timeout"
  | "not_found"
  | "validation"
  | "playback"
  | "auth"
  | "unknown"

export class AppError extends Error {
  readonly kind: AppErrorKind
  readonly status?: number
  readonly details?: string

  constructor(
    message: string,
    kind: AppErrorKind = "unknown",
    opts?: { status?: number; details?: string; cause?: unknown }
  ) {
    super(message, { cause: opts?.cause })
    this.name = "AppError"
    this.kind = kind
    this.status = opts?.status
    this.details = opts?.details
  }
}

export function toAppError(err: unknown, fallback = "Unexpected error"): AppError {
  if (err instanceof AppError) return err
  if (err instanceof Error) {
    return new AppError(err.message || fallback, "unknown", { cause: err })
  }
  return new AppError(fallback, "unknown", { cause: err })
}
