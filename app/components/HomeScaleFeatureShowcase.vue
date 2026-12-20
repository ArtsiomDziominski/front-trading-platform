<script setup lang="ts">
const auth = useAuth()
const appPath = useAppPath()

const features = computed(() => [
  {
    iconImage: '/img/home/bot-mascot.webp',
    titleKey: 'home.scale_feature_bots_title',
    descKey: 'home.scale_feature_bots_desc',
    linkKey: 'home.scale_learn_more',
    to: appPath(auth.loggedIn.value ? '/bots' : '/bots/overview'),
    image: '/img/home/bot-control.webp',
    reverse: false,
  },
  {
    icon: 'i-lucide-grid-3x3',
    titleKey: 'home.scale_feature_strategies_title',
    descKey: 'home.scale_feature_strategies_desc',
    linkKey: 'home.scale_learn_more',
    to: appPath(auth.loggedIn.value ? '/bots/create' : '/auth/register'),
    image: '/img/home/grid-strategies.webp',
    reverse: true,
  },
  {
    icon: 'i-lucide-building-2',
    titleKey: 'home.scale_feature_exchanges_title',
    descKey: 'home.scale_feature_exchanges_desc',
    linkKey: 'home.scale_learn_more',
    to: appPath('/exchanges'),
    image: '/img/home/exchange-links.webp',
    reverse: false,
  },
  {
    icon: 'i-lucide-shield-check',
    titleKey: 'home.scale_feature_security_title',
    descKey: 'home.scale_feature_security_desc',
    linkKey: 'home.scale_learn_more',
    to: appPath(auth.loggedIn.value ? '/settings#api-keys' : '/auth/login'),
    image: '/img/home/key-security.webp',
    reverse: true,
  },
  {
    icon: 'i-lucide-send',
    titleKey: 'home.scale_feature_telegram_title',
    descKey: 'home.scale_feature_telegram_desc',
    linkKey: 'home.scale_learn_more',
    to: appPath(auth.loggedIn.value ? '/settings#telegram' : '/auth/login'),
    image: '/img/home/telegram-alerts.webp',
    reverse: false,
  },
  {
    icon: 'i-lucide-line-chart',
    titleKey: 'home.scale_feature_market_title',
    descKey: 'home.scale_feature_market_desc',
    linkKey: 'home.scale_learn_more',
    to: appPath(auth.loggedIn.value ? '/bots' : '/bots/overview'),
    image: '/img/home/market-performance.webp',
    reverse: true,
  },
])
</script>

<template>
  <section class="scale-features">
    <ScrollReveal
      v-for="feature in features"
      :key="feature.titleKey"
      :distance="36"
    >
      <article
        class="scale-feature"
        :class="{ 'scale-feature--reverse': feature.reverse }"
      >
        <div class="scale-feature__shell">
          <div class="scale-feature__copy">
            <div class="scale-feature__icon">
              <img
                v-if="feature.iconImage"
                :src="feature.iconImage"
                width="34"
                height="34"
                loading="lazy"
                alt=""
              >
              <UIcon v-else :name="feature.icon" />
            </div>
            <h2>{{ $t(feature.titleKey) }}</h2>
            <p>{{ $t(feature.descKey) }}</p>
            <NuxtLink
              :to="feature.to"
              class="scale-feature__link"
            >
              {{ $t(feature.linkKey) }}
              <UIcon name="i-lucide-arrow-right" />
            </NuxtLink>
          </div>

          <div class="scale-feature__visual">
            <img
              class="scale-feature__art"
              :src="feature.image"
              width="960"
              height="768"
              loading="lazy"
              decoding="async"
              alt=""
            >
          </div>
        </div>
      </article>
    </ScrollReveal>
  </section>
</template>

<style scoped>
.scale-features {
  background: #000;
  color: #fff;
}

.scale-feature {
  padding: clamp(72px, 10vw, 120px) 0;
}

.scale-feature__shell {
  width: min(1200px, calc(100% - 40px));
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: clamp(40px, 6vw, 80px);
}

.scale-feature__copy {
  display: grid;
  gap: 18px;
  max-width: 460px;
}

.scale-feature__icon {
  display: inline-grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(145deg, rgb(129 140 248 / 35%), rgb(168 85 247 / 20%));
  border: 1px solid rgb(255 255 255 / 10%);
  color: #c4b5fd;
  box-shadow: 0 0 24px rgb(129 140 248 / 18%);
}

.scale-feature__icon :deep(svg) {
  width: 20px;
  height: 20px;
}

.scale-feature__copy h2 {
  margin: 0;
  font-size: clamp(1.75rem, 3.4vw, 2.45rem);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.03em;
}

.scale-feature__copy p {
  margin: 0;
  color: rgb(255 255 255 / 55%);
  font-size: 1.05rem;
  line-height: 1.65;
}

.scale-feature__link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: fit-content;
  margin-top: 4px;
  color: #c4b5fd;
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none;
  transition: gap 0.2s ease, color 0.2s ease;
}

.scale-feature__link:hover {
  gap: 12px;
  color: #ddd6fe;
}

.scale-feature__link :deep(svg) {
  width: 16px;
  height: 16px;
}

.scale-feature__art {
  display: block;
  width: 100%;
  max-width: 520px;
  height: auto;
  margin-inline: auto;
}

@media (min-width: 960px) {
  .scale-feature__shell {
    grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  }

  .scale-feature--reverse .scale-feature__shell {
    grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  }

  .scale-feature--reverse .scale-feature__copy {
    order: 2;
  }

  .scale-feature--reverse .scale-feature__visual {
    order: 1;
  }
}
</style>
