<script setup lang="ts">
const steps = [
  { titleKey: 'home.lifecycle_connect', artworkPosition: '0% 0%' },
  { titleKey: 'home.lifecycle_configure', artworkPosition: '50% 0%' },
  { titleKey: 'home.lifecycle_create', artworkPosition: '100% 0%' },
  { titleKey: 'home.lifecycle_monitor', artworkPosition: '0% 100%' },
  { titleKey: 'home.lifecycle_trade', artworkPosition: '50% 100%' },
] as const
</script>

<template>
  <section class="scale-lifecycle">
    <div class="scale-lifecycle__shell">
      <header class="scale-lifecycle__header">
        <h2>{{ $t('home.lifecycle_title') }}</h2>
      </header>

      <ol class="scale-lifecycle__rail">
        <li
          v-for="step in steps"
          :key="step.titleKey"
          class="scale-lifecycle__step"
        >
          <div
            class="scale-lifecycle__art"
            :style="{ backgroundPosition: step.artworkPosition }"
            aria-hidden="true"
          />
          <span>{{ $t(step.titleKey) }}</span>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.scale-lifecycle {
  padding: clamp(64px, 9vw, 112px) 0;
  background: #000;
  color: #fff;
}

.scale-lifecycle__shell {
  width: min(1200px, calc(100% - 40px));
  margin: 0 auto;
}

.scale-lifecycle__header {
  margin-bottom: 48px;
  text-align: center;
}

.scale-lifecycle__header h2 {
  margin: 0;
  font-size: clamp(1.85rem, 3.8vw, 2.75rem);
  font-weight: 700;
  letter-spacing: -0.03em;
}

.scale-lifecycle__rail {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.scale-lifecycle__step {
  position: relative;
  display: grid;
  gap: 4px;
  justify-items: center;
  padding: 14px 12px 20px;
  clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 0 100%, 18px 50%);
  background:
    linear-gradient(180deg, rgb(255 255 255 / 6%), rgb(255 255 255 / 2%));
  border: 1px solid rgb(255 255 255 / 8%);
  text-align: center;
}

.scale-lifecycle__step:first-child {
  clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 0 100%);
}

.scale-lifecycle__step:last-child {
  clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 18px 50%);
}

.scale-lifecycle__art {
  width: clamp(100px, 12vw, 144px);
  aspect-ratio: 1;
  background-image: url('/img/home/trading-lifecycle.webp');
  background-repeat: no-repeat;
  background-size: 300% 200%;
  mix-blend-mode: screen;
}

.scale-lifecycle__step span {
  font-size: 0.88rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}

@media (max-width: 900px) {
  .scale-lifecycle__rail {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .scale-lifecycle__step,
  .scale-lifecycle__step:first-child,
  .scale-lifecycle__step:last-child {
    clip-path: none;
    border-radius: 16px;
    grid-template-columns: auto 1fr;
    gap: 14px;
    justify-items: start;
    align-items: center;
    padding: 8px 18px;
    text-align: left;
  }

  .scale-lifecycle__art {
    width: 80px;
  }
}
</style>
