type ValidationErrorItem = {
  msg?: string
  loc?: unknown[]
}

export function getApiErrorStatus(error: unknown): number | undefined {
  const err = error as { statusCode?: number, status?: number, response?: { status?: number } } | null

  return err?.statusCode ?? err?.status ?? err?.response?.status
}

export interface BannedErrorDetail {
  code: 'USER_BANNED'
  message?: string
  reason?: string | null
}

/** The backend answers 403 `{ detail: { code: 'USER_BANNED', reason } }` to a banned user (login and any API call). */
export function getBannedDetail(error: unknown): BannedErrorDetail | null {
  const detail = (error as { data?: { detail?: unknown } })?.data?.detail
  if (detail && typeof detail === 'object' && !Array.isArray(detail) && (detail as { code?: unknown }).code === 'USER_BANNED') {
    return detail as BannedErrorDetail
  }
  return null
}

export function parseApiError(error: unknown, fallback: string): string {
  const err = error as { data?: { detail?: string | ValidationErrorItem[] | { message?: string } } }
  const detail = err?.data?.detail

  if (!detail) {
    return fallback
  }

  if (typeof detail === 'string') {
    return detail
  }

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => (typeof item === 'string' ? item : item?.msg))
      .filter(Boolean)

    return messages.length > 0 ? messages.join(', ') : fallback
  }

  if (typeof detail === 'object' && typeof detail.message === 'string') {
    return detail.message
  }

  return fallback
}
