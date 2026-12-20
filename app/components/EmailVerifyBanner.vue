<script setup lang="ts">
/** Strip under the header while the signed-in user has not confirmed the email. */
const auth = useAuth()
const route = useRoute()

const visible = computed(() =>
  auth.loggedIn.value
  && auth.user.value?.email_verified === false
  && !route.path.includes('/auth/verify-email'),
)
</script>

<template>
  <div v-if="visible" class="email-verify-banner" role="status">
    <div class="container email-verify-banner__inner">
      <UIcon name="i-lucide-mail-warning" class="email-verify-banner__icon" />
      <span class="email-verify-banner__text">
        {{
          auth.user.value?.email_verification_required
            ? $t('auth.verify_email_banner_required', { email: auth.user.value?.email })
            : $t('auth.verify_email_banner', { email: auth.user.value?.email })
        }}
      </span>
      <EmailVerifyResend />
    </div>
  </div>
</template>

<style scoped>
.email-verify-banner {
  border-bottom: 1px solid var(--color-border);
  background: color-mix(in srgb, var(--color-warning) 10%, transparent);
}

.email-verify-banner__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  padding-top: 10px;
  padding-bottom: 10px;
}

.email-verify-banner__icon {
  flex-shrink: 0;
  color: var(--color-warning);
}

.email-verify-banner__text {
  flex: 1 1 240px;
  font-size: 0.9rem;
}
</style>
