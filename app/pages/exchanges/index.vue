<script setup lang="ts">
const { t } = useI18n()
const auth = useAuth()
const appPath = useAppPath()

const settingsLink = computed(() =>
  appPath(auth.loggedIn.value ? '/settings#api-keys' : '/auth/login'),
)

usePageSeo({
  title: () => t('seo.exchanges_title'),
  description: () => t('seo.exchanges_description'),
})
</script>

<template>
  <main class="page-section">
    <div class="container">
      <header class="exchanges-header">
        <h1 class="section-title">{{ $t('exchanges.subtitle') }}</h1>
        <img
          class="exchanges-header__art"
          src="/img/pages/exchange-platforms.webp"
          width="800"
          height="640"
          decoding="async"
          alt=""
        >
      </header>

      <div class="grid-2cols">
          <ExchangeCard
            name="Binance"
            :description="$t('exchanges.binance_desc')"
            exchange="BINANCE"
            :active="true"
            :to="settingsLink"
          />
          <ExchangeCard
            name="Bybit"
            :description="$t('exchanges.bybit_desc')"
            exchange="BYBIT"
            :active="true"
            :to="settingsLink"
          />
          <ExchangeCard
            name="OKX"
            :description="$t('exchanges.okx_desc')"
            exchange="OKX"
            :active="true"
            :to="settingsLink"
          />
      </div>
    </div>
  </main>
</template>

<style scoped>
.exchanges-header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) min(44%, 390px);
  align-items: center;
  gap: clamp(16px, 5vw, 64px);
  margin-bottom: 28px;
}

.exchanges-header__art {
  display: block;
  width: 100%;
  height: auto;
  mix-blend-mode: screen;
}

@media (max-width: 620px) {
  .exchanges-header {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    gap: 8px;
    text-align: center;
  }

  .exchanges-header__art {
    width: min(100%, 256px);
  }
}
</style>
