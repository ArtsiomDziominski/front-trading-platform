import type { FetchError } from 'ofetch'
import { getBannedDetail, parseApiError } from '~/utils/parseApiError'

export interface AuthUser {
  id: number
  email: string
  name: string | null
  role: 'USER' | 'VIP' | 'SUPPORT' | 'ADMIN' | 'SUPERADMIN'
  is_active: boolean
  telegram_notifications_enabled: boolean
  /** false until the user opens the link from the confirmation email */
  email_verified?: boolean
  /** the backend blocks adding exchange API keys until the email is confirmed */
  email_verification_required?: boolean
}

export type ResendVerificationResult =
  | { ok: true }
  | { ok: false, retryAfterSec?: number, message: string }

export interface UserUpdatePayload {
  name?: string | null
  telegram_notifications_enabled?: boolean | null
}

interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface TelegramAuthPayload {
  id: number
  first_name?: string | null
  last_name?: string | null
  username?: string | null
  photo_url?: string | null
  auth_date: number
  hash: string
}

interface GoogleAuthUrlResponse {
  authorize_url?: string
  authorization_url?: string
  url?: string
}

const cookieOptions = {
  sameSite: 'lax' as const,
  secure: !import.meta.dev,
}

export const useAuth = () => {
  const config = useRuntimeConfig()
  const baseUrl = config.public.apiBaseUrl
  const nuxtApp = useNuxtApp()
  const appPath = useAppPath()

  const accessToken = useCookie<string | null>('access_token', {
    maxAge: 60 * 15,
    ...cookieOptions,
  })

  const refreshToken = useCookie<string | null>('refresh_token', {
    maxAge: 60 * 60 * 24 * 30,
    ...cookieOptions,
  })

  const user = useState<AuthUser | null>('auth_user', () => null)
  const loading = useState<boolean>('auth_loading', () => false)
  const error = useState<string | null>('auth_error', () => null)
  /** Set when the backend says the account is banned; the login page shows it. */
  const banNotice = useState<string | null>('auth_ban_notice', () => null)

  const loggedIn = computed(() => !!user.value)

  let refreshPromise: Promise<boolean> | null = null

  function authHeaders(): Record<string, string> {
    if (!accessToken.value) return {}
    return { Authorization: `Bearer ${accessToken.value}` }
  }

  function isUnauthorized(error: unknown): boolean {
    return (error as FetchError)?.response?.status === 401
  }

  function authErrorFallback(): string {
    const i18n = nuxtApp.$i18n
    if (i18n && typeof i18n.t === 'function') {
      return i18n.t('auth.error_unknown')
    }
    return 'An error occurred'
  }

  function bannedMessage(e: unknown): string | null {
    const banned = getBannedDetail(e)
    if (!banned) return null
    const i18n = nuxtApp.$i18n
    const reason = banned.reason?.trim()
    if (i18n && typeof i18n.t === 'function') {
      return reason ? i18n.t('auth.error_banned_reason', { reason }) : i18n.t('auth.error_banned')
    }
    return reason ? `Account banned: ${reason}` : 'Account banned'
  }

  /** A banned user: drop the session and send them to the login page, which shows the reason. */
  function handleBanned(e: unknown): boolean {
    const message = bannedMessage(e)
    if (!message) return false
    banNotice.value = message
    user.value = null
    clearTokens()
    if (import.meta.client) {
      const loginPath = appPath('/auth/login')
      if (nuxtApp.$router.currentRoute.value.path !== loginPath) {
        void nuxtApp.runWithContext(() => navigateTo(loginPath))
      }
    }
    return true
  }

  function handleAuthError(e: unknown) {
    error.value = bannedMessage(e) ?? parseApiError(e, authErrorFallback())
    throw e
  }

  async function fetchUser() {
    if (!accessToken.value && !(await refreshSession())) {
      user.value = null
      return null
    }

    try {
      const data = await authFetch<AuthUser>(`${baseUrl}/user/me`)
      user.value = data
      return data
    } catch {
      user.value = null
      return null
    }
  }

  async function refreshSession(): Promise<boolean> {
    if (!refreshToken.value) return false
    if (refreshPromise) return refreshPromise

    refreshPromise = (async () => {
      try {
        const data = await $fetch<TokenResponse>(`${baseUrl}/auth/refresh`, {
          method: 'POST',
          body: { refresh_token: refreshToken.value },
        })
        setTokens(data)
        return true
      } catch (e) {
        if (!handleBanned(e)) {
          user.value = null
          clearTokens()
        }
        return false
      } finally {
        refreshPromise = null
      }
    })()

    return refreshPromise
  }

  async function authFetch<T>(url: string, options?: Parameters<typeof $fetch>[1]): Promise<T> {
    const request = () => $fetch<T>(url, {
      ...options,
      headers: {
        ...options?.headers,
        ...authHeaders(),
      },
    })

    try {
      return await request() as T
    } catch (error) {
      handleBanned(error)
      if (!isUnauthorized(error) || !refreshToken.value || url.includes('/auth/refresh')) {
        throw error
      }

      const refreshed = await refreshSession()
      if (!refreshed) throw error

      return await request() as T
    }
  }

  async function ensureSession(): Promise<boolean> {
    if (accessToken.value) return true
    return refreshSession()
  }

  function setTokens(data: TokenResponse) {
    accessToken.value = data.access_token
    refreshToken.value = data.refresh_token
  }

  function clearTokens() {
    accessToken.value = null
    refreshToken.value = null
  }

  async function login(email: string, password: string) {
    loading.value = true
    error.value = null

    try {
      const data = await $fetch<TokenResponse>(`${baseUrl}/auth/login`, {
        method: 'POST',
        body: { email, password },
      })
      setTokens(data)
      await fetchUser()
    } catch (e) {
      handleAuthError(e)
    } finally {
      loading.value = false
    }
  }

  async function register(email: string, password: string, name?: string) {
    loading.value = true
    error.value = null

    try {
      const data = await $fetch<TokenResponse>(`${baseUrl}/auth/register`, {
        method: 'POST',
        body: {
          email,
          password,
          ...(name ? { name } : {}),
        },
      })
      setTokens(data)
      await fetchUser()
    } catch (e) {
      handleAuthError(e)
    } finally {
      loading.value = false
    }
  }

  async function startGoogleLogin() {
    if (!import.meta.client) return

    loading.value = true
    error.value = null

    try {
      const data = await $fetch<GoogleAuthUrlResponse>(`${baseUrl}/auth/google`)
      const url = data.authorize_url ?? data.authorization_url ?? data.url

      if (!url) {
        throw new Error('Missing Google auth URL')
      }

      window.location.href = url
    } catch (e) {
      handleAuthError(e)
    } finally {
      loading.value = false
    }
  }

  async function completeGoogleLogin(code: string, redirectUri: string) {
    loading.value = true
    error.value = null

    try {
      const data = await $fetch<TokenResponse>(`${baseUrl}/auth/google`, {
        method: 'POST',
        body: {
          code,
          redirect_uri: redirectUri,
        },
      })
      setTokens(data)
      await fetchUser()
    } catch (e) {
      handleAuthError(e)
    } finally {
      loading.value = false
    }
  }

  async function loginWithTelegram(payload: TelegramAuthPayload) {
    loading.value = true
    error.value = null

    try {
      const data = await $fetch<TokenResponse>(`${baseUrl}/auth/telegram`, {
        method: 'POST',
        body: payload,
      })
      setTokens(data)
      await fetchUser()
    } catch (e) {
      handleAuthError(e)
    } finally {
      loading.value = false
    }
  }

  async function requestPasswordReset(email: string) {
    loading.value = true
    error.value = null

    try {
      await $fetch(`${baseUrl}/auth/reset-password`, {
        method: 'POST',
        body: { email },
      })
    } catch (e) {
      handleAuthError(e)
    } finally {
      loading.value = false
    }
  }

  async function confirmPasswordReset(token: string, newPassword: string) {
    loading.value = true
    error.value = null

    try {
      await $fetch(`${baseUrl}/auth/reset-password/confirm`, {
        method: 'POST',
        body: { token, new_password: newPassword },
      })
    } catch (e) {
      handleAuthError(e)
    } finally {
      loading.value = false
    }
  }

  /** Confirms the email by the token from the link. Throws with `error` set on an invalid or expired link. */
  async function verifyEmail(token: string) {
    loading.value = true
    error.value = null

    try {
      await $fetch(`${baseUrl}/auth/verify-email`, {
        method: 'POST',
        body: { token },
      })
      if (user.value) user.value = { ...user.value, email_verified: true }
    } catch (e) {
      handleAuthError(e)
    } finally {
      loading.value = false
    }
  }

  async function resendVerificationEmail(): Promise<ResendVerificationResult> {
    try {
      await authFetch(`${baseUrl}/auth/verify-email/resend`, { method: 'POST' })
      return { ok: true }
    } catch (e) {
      const fe = e as FetchError
      const retry = Number(fe?.response?.headers?.get?.('retry-after'))
      return {
        ok: false,
        retryAfterSec: fe?.response?.status === 429 && retry > 0 ? retry : undefined,
        message: parseApiError(e, authErrorFallback()),
      }
    }
  }

  async function updateProfile(payload: UserUpdatePayload) {
    loading.value = true
    error.value = null

    try {
      const data = await authFetch<AuthUser>(`${baseUrl}/user/update`, {
        method: 'PATCH',
        body: payload,
      })
      user.value = data
      return data
    } catch (e) {
      handleAuthError(e)
    } finally {
      loading.value = false
    }
  }

  function logout() {
    user.value = null
    clearTokens()
  }

  return {
    user,
    loading,
    error,
    banNotice,
    loggedIn,
    login,
    register,
    logout,
    fetchUser,
    startGoogleLogin,
    completeGoogleLogin,
    loginWithTelegram,
    requestPasswordReset,
    confirmPasswordReset,
    verifyEmail,
    resendVerificationEmail,
    updateProfile,
    authHeaders,
    authFetch,
    refreshSession,
    ensureSession,
  }
}
