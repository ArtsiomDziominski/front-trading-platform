<script setup lang="ts">
const { t } = useI18n()
const auth = useAuth()
const appPath = useAppPath()
const route = useRoute()

usePageSeo({
  title: () => t('auth.verify_email_title'),
  noindex: true,
})

type State = 'checking' | 'success' | 'error'

const state = ref<State>('checking')
const errorText = ref('')

function errorMessage(detail: string | null): string {
  if (detail === 'Expired token') return t('auth.verify_email_expired')
  if (detail === 'Invalid token') return t('auth.verify_email_invalid')
  return detail || t('auth.error_unknown')
}

onMounted(async () => {
  const token = typeof route.query.token === 'string' ? route.query.token : ''
  if (!token) {
    errorText.value = t('auth.verify_email_no_token')
    state.value = 'error'
    return
  }
  try {
    await auth.verifyEmail(token)
    state.value = 'success'
  } catch {
    errorText.value = errorMessage(auth.error.value)
    state.value = 'error'
  }
})
</script>

<template>
  <main class="page-section auth-page">
    <div class="container auth-container">
      <UCard class="auth-card">
        <h1 class="auth-title">{{ $t('auth.verify_email_title') }}</h1>

        <p v-if="state === 'checking'" class="auth-hint">
          {{ $t('auth.verify_email_checking') }}
        </p>

        <template v-else-if="state === 'success'">
          <UAlert color="success" variant="subtle" :title="$t('auth.verify_email_success')" />
          <AppButton
            class="mt-5 w-full justify-center"
            :to="appPath(auth.loggedIn.value ? '/bots' : '/auth/login')"
          >
            {{ auth.loggedIn.value ? $t('auth.verify_email_to_bots') : $t('auth.register_link_login') }}
          </AppButton>
        </template>

        <template v-else>
          <UAlert color="error" variant="subtle" :title="errorText" />
          <EmailVerifyResend v-if="auth.loggedIn.value && auth.user.value?.email_verified === false" class="mt-5" />
          <AppButton
            v-else
            class="mt-5 w-full justify-center"
            variant="secondary"
            :to="appPath('/auth/login')"
          >
            {{ $t('auth.register_link_login') }}
          </AppButton>
        </template>
      </UCard>
    </div>
  </main>
</template>

<style scoped>
.auth-page {
  display: flex;
  align-items: center;
  min-height: calc(100vh - 64px);
  min-height: calc(100dvh - 64px);
}

.auth-container {
  max-width: 420px;
}

.auth-card {
  padding: 40px 32px;
}

.auth-title {
  margin: 0 0 28px;
  font-size: 1.6rem;
  text-align: center;
}

.auth-hint {
  margin: 0;
  text-align: center;
  color: var(--color-text-muted);
}
</style>
