<script setup lang="ts">
import type { BotEventOut, BotListItem, CandleOut } from '#shared/types/bot'
import { isTrendFuturesBot } from '~/utils/botView'

/** Everything known about one bot, laid out for `/bots/:id`. */
const props = defineProps<{
  bot: BotListItem
  candles: CandleOut[]
  events: BotEventOut[]
  eventsLoading: boolean
  eventsLoaded: boolean
  eventsError: string | null
}>()

const emit = defineEmits<{
  retryEvents: []
  /** True while this page removes the bot, so the page keeps it on screen until the redirect. */
  removing: [value: boolean]
}>()

const router = useRouter()
const appPath = useAppPath()

const actions = useBotActions(() => props.bot, {
  onRemoving: (value) => emit('removing', value),
  onRemoved: async () => {
    await router.replace(appPath('/bots'))
  },
})

const { t } = useI18n()
/** A key problem is fixed in the API key settings: link there from the error. */
const engineErrorActions = computed(() =>
  actions.engineErrorView?.keySettings
    ? [{ label: t('bots.engine_error_open_keys'), to: appPath('/settings#api-keys'), color: 'error' as const, variant: 'outline' as const }]
    : undefined,
)

const isAntiMartingale = computed(() => props.bot.bot_type === 'ANTI_MARTINGALE_FUTURES')
const isTrend = computed(() => isTrendFuturesBot(props.bot))
const isDcaSpot = computed(() => props.bot.bot_type === 'DCA_SPOT')
const isRecurringSpot = computed(() => props.bot.bot_type === 'RECURRING_SPOT')
const isGridSpot = computed(() => props.bot.bot_type === 'GRID_SPOT')
const isTrendSpot = computed(() => props.bot.bot_type === 'TREND_SPOT')
const isGridFutures = computed(() => props.bot.bot_type === 'GRID_FUTURES')
const hasGridCycles = computed(() => isGridFutures.value && props.bot.cycle_state != null)
</script>

<template>
  <div class="bot-detail-view">
    <BotDetailHeader :bot="bot" :actions="actions" />

    <UAlert
      v-if="actions.engineErrorHuman"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="actions.engineErrorHuman.title"
      :actions="engineErrorActions"
      class="bot-detail-view__alert"
    >
      <template #description>
        <p class="bot-detail-view__error-action">{{ actions.engineErrorHuman.action }}</p>
        <p v-if="bot.lifecycle_status === 'ACTIVE'" class="bot-detail-view__error-retry">
          {{ $t('bots.engine_error_retrying') }}
        </p>
        <details class="bot-detail-view__error-details">
          <summary>{{ $t('bots.engine_error_details') }}</summary>
          <p>{{ actions.engineError }}</p>
        </details>
      </template>
    </UAlert>
    <UAlert
      v-if="actions.actionError"
      color="error"
      variant="subtle"
      :title="actions.actionError"
      class="bot-detail-view__alert"
      role="alert"
    />

    <BotDetailPosition :bot="bot" />

    <BotDetailAntiMartingale
      v-if="isAntiMartingale"
      :bot="bot"
      :candles="candles"
      :events="events"
      :events-loaded="eventsLoaded"
      :events-error="eventsError"
    />

    <BotDetailGridChart v-if="isGridFutures" :bot="bot" :events="events" />

    <BotDetailTrend v-if="isTrend" :bot="bot" />

    <BotDetailDcaSpot v-if="isDcaSpot" :bot="bot" />

    <BotDetailRecurringSpot v-if="isRecurringSpot" :bot="bot" />

    <BotDetailGridSpot v-if="isGridSpot" :bot="bot" />

    <BotDetailTrendSpot v-if="isTrendSpot" :bot="bot" />

    <div class="bot-detail-view__columns">
      <div class="bot-detail-view__main">
        <BotDetailGrid v-if="hasGridCycles" :bot="bot" :events="events" />
        <BotDetailEvents
          :bot-id="bot.id"
          :events="events"
          :loading="eventsLoading"
          :loaded="eventsLoaded"
          :error="eventsError"
          @retry="emit('retryEvents')"
        />
      </div>
      <aside class="bot-detail-view__side">
        <BotDetailSettings
          :bot="bot"
          :take-profit-value="actions.takeProfitValue"
          :stop-loss-value="actions.stopLossValue"
        />
        <BotDetailInfo :bot="bot" />
      </aside>
    </div>

    <BotActionModals
      v-model:confirm-open="actions.confirmOpen"
      v-model:take-profit-open="actions.takeProfitOpen"
      v-model:stop-loss-open="actions.stopLossOpen"
      v-model:mixed-grid-open="actions.mixedGridOpen"
      :bot="bot"
      :confirm-copy="actions.confirmCopy"
      :confirm-loading="actions.confirmLoading"
      :confirm-error="actions.confirmError"
      :can-edit-grid-config="actions.canEditGridConfig"
      :can-edit-mixed-grid="actions.canEditMixedGrid"
      @confirm="actions.confirmAction"
      @cancel="actions.cancelConfirm"
    />
  </div>
</template>

<style scoped>
.bot-detail-view__error-action,
.bot-detail-view__error-retry {
  margin: 0 0 6px;
}

.bot-detail-view__error-retry {
  opacity: 0.8;
}

.bot-detail-view__error-details summary {
  cursor: pointer;
  opacity: 0.8;
}

.bot-detail-view__error-details p {
  margin: 6px 0 0;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.78rem;
  overflow-wrap: anywhere;
  opacity: 0.85;
}

.bot-detail-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.bot-detail-view__alert :deep([data-slot="description"]) {
  overflow-wrap: anywhere;
  white-space: pre-line;
}

.bot-detail-view__columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(280px, 360px);
  gap: 16px;
  align-items: start;
}

.bot-detail-view__main,
.bot-detail-view__side {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

@media (max-width: 1023px) {
  .bot-detail-view__columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
