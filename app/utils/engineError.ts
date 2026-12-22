/**
 * Turns the engine's technical error line (`bot.engine_error`, written by the backend's
 * `describe_exception`: `BINANCE get_open_orders — AuthenticationError: binance {"code":-2015,...} | запрос: ...`)
 * into something a user can act on: what happened and what to do. The raw line stays available
 * as details for support.
 *
 * Matching is by the exchange's documented error codes first, then by the ccxt error class / words.
 * First rule that matches wins; anything unknown falls back to a generic message.
 */

export type EngineErrorKind =
  | 'ip_or_permissions'
  | 'permissions'
  | 'ip_whitelist'
  | 'key_environment'
  | 'invalid_key'
  | 'invalid_signature'
  | 'clock'
  | 'insufficient_funds'
  | 'order_too_small'
  | 'position_mode'
  | 'price_moved'
  | 'rate_limit'
  | 'exchange_unavailable'
  | 'key_missing'
  | 'unknown'

export type ExchangeName = 'Binance' | 'Bybit' | 'OKX'

export interface EngineErrorView {
  kind: EngineErrorKind
  exchange: ExchangeName | null
  /** i18n keys: `title` says what happened, `action` what the user should do. */
  titleKey: string
  actionKey: string
  /** Whether the fix is in the API key settings (the page shows a link to them). */
  keySettings: boolean
  /** The backend's raw line, for «Подробнее» / support. */
  raw: string
}

/** An exchange error code as a whole token: `-2015` must not match `-20150`, `10010` not `110010`. */
function code(...codes: string[]): RegExp {
  return new RegExp(`(?<![\\d-])(?:${codes.join('|')})(?!\\d)`)
}

const RULES: Array<{ kind: EngineErrorKind, re: RegExp, keySettings: boolean }> = [
  // Our own messages, before any exchange call
  { kind: 'key_missing', re: /API key not found|API key is not a|passphrase is required/i, keySettings: true },
  // Binance -2015 is one code for «bad key, IP or permissions»
  { kind: 'ip_or_permissions', re: code('-2015'), keySettings: true },
  { kind: 'ip_whitelist', re: /(?<![\d-])(?:10010|50110)(?!\d)|whitelist|white list/i, keySettings: true },
  { kind: 'permissions', re: code('10005'), keySettings: true },
  { kind: 'key_environment', re: code('50101', '-2008', '10003'), keySettings: true },
  { kind: 'invalid_signature', re: code('-1022', '10004', '50113'), keySettings: true },
  { kind: 'invalid_key', re: code('-2014', '50111'), keySettings: true },
  { kind: 'clock', re: /(?<![\d-])(?:-1021|10002|50102)(?!\d)|recvWindow|timestamp expired/i, keySettings: false },
  {
    kind: 'insufficient_funds',
    re: /(?<![\d-])(?:-2019|51008|110007|170131)(?!\d)|InsufficientFunds|insufficient|недостаточно/i,
    keySettings: false,
  },
  {
    kind: 'order_too_small',
    re: /(?<![\d-])(?:-4164|110094|51020)(?!\d)|MIN_NOTIONAL|notional|меньше минимума/i,
    keySettings: false,
  },
  { kind: 'position_mode', re: /(?<![\d-])(?:51000|-4061)(?!\d)|posSide|position side|position mode/i, keySettings: false },
  { kind: 'price_moved', re: /(?<![\d-])(?:110092|110093|-2021)(?!\d)|would immediately trigger/i, keySettings: false },
  { kind: 'rate_limit', re: /(?<![\d-])(?:-1003|10006|50011)(?!\d)|RateLimitExceeded|too many requests/i, keySettings: false },
  {
    kind: 'exchange_unavailable',
    re: /NetworkError|RequestTimeout|ExchangeNotAvailable|OnMaintenance|DDoSProtection|timed? ?out|ECONNRESET|ECONNREFUSED|Bad Gateway|Service Unavailable|Gateway Time/i,
    keySettings: false,
  },
  // Any other rejected key / permission the exchange reported without a code we know
  { kind: 'invalid_key', re: /AuthenticationError|PermissionDenied|invalid api|api-key/i, keySettings: true },
]

const EXCHANGES: Record<string, ExchangeName> = { BINANCE: 'Binance', BYBIT: 'Bybit', OKX: 'OKX' }

function exchangeOf(text: string): ExchangeName | null {
  const head = /^\s*(?:ошибка\s+)?(BINANCE|BYBIT|OKX)\b/i.exec(text)
  if (head?.[1]) return EXCHANGES[head[1].toUpperCase()] ?? null
  const ccxt = /\b(binance|bybit|okx)\b/i.exec(text)
  return ccxt?.[1] ? EXCHANGES[ccxt[1].toUpperCase()] ?? null : null
}

export function describeEngineError(raw: string | null | undefined): EngineErrorView | null {
  const text = raw?.trim()
  if (!text) return null
  // The hint and the request context the backend appends are for admins; match on the error itself
  const head = text.split(' | ')[0] ?? text
  const rule = RULES.find((r) => r.re.test(head))
  const kind = rule?.kind ?? 'unknown'
  return {
    kind,
    exchange: exchangeOf(text),
    titleKey: `bots.engine_error_${kind}_title`,
    actionKey: `bots.engine_error_${kind}_action`,
    keySettings: rule?.keySettings ?? false,
    raw: text,
  }
}

type TranslateFn = (key: string, values?: Record<string, unknown>) => string

/** «Биржа  не принимает» → «Биржа не принимает» when the exchange is unknown. */
function tidy(text: string): string {
  return text.replace(/\s{2,}/g, ' ').replace(/\s+([.,:])/g, '$1').trim()
}

export interface EngineErrorMessages {
  title: string
  action: string
}

export function engineErrorMessages(view: EngineErrorView, t: TranslateFn): EngineErrorMessages {
  const values = { exchange: view.exchange ?? '' }
  return { title: tidy(t(view.titleKey, values)), action: tidy(t(view.actionKey, values)) }
}
