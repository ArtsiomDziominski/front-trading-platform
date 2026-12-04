<script setup lang="ts">
const { t } = useI18n()
const auth = useAuth()
const appPath = useAppPath()

const primaryCta = computed(() =>
  auth.loggedIn.value
    ? { label: t('home.hero_cta_bots'), to: appPath('/bots') }
    : { label: t('home.hero_cta'), to: appPath('/auth/register') },
)
</script>

<template>
  <section class="scale-hero">
    <div
      class="scale-hero__atmosphere"
      aria-hidden="true"
    />

    <div class="scale-hero__shell">
      <div class="scale-hero__grid">
        <div class="scale-hero__copy">
          <h1 class="scale-hero__title">
            <span class="sr-only">{{ $t('seo.home_h1_prefix') }}</span>
            <span>{{ $t('home.scale_hero_line1') }}</span>
            <span>{{ $t('home.scale_hero_line2') }}</span>
          </h1>
          <p class="scale-hero__subtitle">
            {{ $t('home.scale_hero_subtitle') }}
          </p>
          <div class="scale-hero__actions">
            <AppButton
              variant="inverse"
              size="lg"
              :to="primaryCta.to"
            >
              {{ primaryCta.label }}
            </AppButton>
            <NuxtLink
              class="scale-hero__text-link"
              :to="appPath(auth.loggedIn.value ? '/bots/create' : '/bots/overview')"
            >
              {{ $t('home.scale_hero_secondary') }}
              <UIcon name="i-lucide-arrow-up-right" />
            </NuxtLink>
          </div>
        </div>

        <div
          class="scale-hero__visual"
          aria-hidden="true"
        >
          <img
            class="scale-hero__art"
            src="/img/home/trading-bot.webp"
            srcset="/img/home/trading-bot-mobile.webp 560w, /img/home/trading-bot.webp 1120w"
            sizes="(min-width: 1240px) 605px, (min-width: 960px) 50vw, (min-width: 480px) 440px, calc(100vw - 40px)"
            width="1120"
            height="896"
            fetchpriority="high"
            alt=""
          >
        </div>
      </div>

      <div class="scale-hero__partners">
        <p class="scale-hero__partners-label">
          {{ $t('home.scale_partners_label') }}
        </p>
        <div class="scale-hero__partners-logos">
          <ExchangeIcon
            exchange="BINANCE"
            size="compact"
          />
          <ExchangeIcon
            exchange="BYBIT"
            size="compact"
          />
          <ExchangeIcon
            exchange="OKX"
            size="compact"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.scale-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: min(100svh, 920px);
  padding: clamp(32px, 5vw, 64px) 0 0;
  background: #000;
  color: #fff;
}

.scale-hero__atmosphere {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 55% 50% at 78% 42%, rgb(124 58 237 / 28%), transparent 60%),
    radial-gradient(ellipse 40% 45% at 18% 30%, rgb(37 99 235 / 18%), transparent 55%),
    radial-gradient(ellipse 50% 40% at 50% 100%, rgb(14 165 233 / 10%), transparent 50%);
  pointer-events: none;
}

.scale-hero__shell {
  position: relative;
  width: min(1200px, calc(100% - 40px));
  margin: 0 auto;
  display: grid;
  gap: clamp(40px, 7vw, 72px);
}

.scale-hero__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: clamp(24px, 4vw, 48px);
  min-height: clamp(420px, 58vh, 620px);
}

.scale-hero__copy {
  display: grid;
  gap: 22px;
  min-width: 0;
  max-width: 560px;
  animation: heroRise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.scale-hero__title {
  display: grid;
  gap: 0.08em;
  margin: 0;
  font-size: clamp(2.75rem, 5vw, 3.75rem);
  font-weight: 700;
  line-height: 0.98;
  letter-spacing: -0.045em;
  overflow-wrap: anywhere;
}

.scale-hero__subtitle {
  margin: 0;
  max-width: 38ch;
  color: rgb(255 255 255 / 58%);
  font-size: clamp(1.02rem, 1.6vw, 1.18rem);
  line-height: 1.6;
}

.scale-hero__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
  margin-top: 6px;
}

.scale-hero__text-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: rgb(255 255 255 / 78%);
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s ease;
}

.scale-hero__text-link:hover {
  color: #fff;
}

.scale-hero__text-link :deep(svg) {
  width: 16px;
  height: 16px;
}

.scale-hero__visual {
  position: relative;
  width: 100%;
  mix-blend-mode: screen;
}

.scale-hero__art {
  display: block;
  width: 100%;
  height: auto;
}

.scale-hero__partners {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px 40px;
  padding: 28px 0 40px;
  border-top: 1px solid rgb(255 255 255 / 8%);
}

.scale-hero__partners-label {
  margin: 0;
  color: rgb(255 255 255 / 35%);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.scale-hero__partners-logos {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 36px;
  opacity: 0.45;
  filter: grayscale(1) brightness(1.6);
}

@keyframes heroRise {
  from {
    opacity: 0;
    transform: translateY(28px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (min-width: 960px) {
  .scale-hero__grid {
    grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  }
}

@media (max-width: 959px) {
  .scale-hero {
    min-height: auto;
  }

  .scale-hero__visual {
    width: min(100%, 440px);
    margin-inline: auto;
  }

  .scale-hero__copy {
    text-align: center;
    justify-items: center;
    max-width: none;
  }

  .scale-hero__title {
    font-size: clamp(1.75rem, 9.4vw, 3.7rem);
  }

  .scale-hero__subtitle {
    max-width: 42ch;
  }

  .scale-hero__actions {
    justify-content: center;
  }

  .scale-hero__partners {
    justify-content: center;
    text-align: center;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scale-hero__copy {
    animation: none;
  }
}
</style>
