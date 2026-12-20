<script setup lang="ts">
/** "Send again" for the confirmation email, with the backend's cooldown shown as a countdown. */
const { t } = useI18n()
const auth = useAuth()

const sending = ref(false)
const message = ref('')
const messageColor = ref<'success' | 'error'>('success')
const waitSec = ref(0)
let timer: ReturnType<typeof setInterval> | null = null

function startCountdown(sec: number) {
  waitSec.value = sec
  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    waitSec.value = Math.max(0, waitSec.value - 1)
    if (waitSec.value === 0 && timer) {
      clearInterval(timer)
      timer = null
    }
  }, 1000)
}

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})

async function resend() {
  sending.value = true
  message.value = ''
  const res = await auth.resendVerificationEmail()
  sending.value = false
  if (res.ok) {
    messageColor.value = 'success'
    message.value = t('auth.verify_email_resent')
    startCountdown(60)
    return
  }
  messageColor.value = 'error'
  if (res.retryAfterSec) {
    startCountdown(res.retryAfterSec)
    message.value = ''
    return
  }
  message.value = res.message
}
</script>

<template>
  <div class="email-verify-resend">
    <AppButton
      size="sm"
      variant="secondary"
      :loading="sending"
      :disabled="waitSec > 0"
      @click="resend"
    >
      {{ $t('auth.verify_email_resend') }}
    </AppButton>
    <span v-if="waitSec > 0" class="email-verify-resend__note">
      {{ $t('auth.verify_email_resend_wait', { sec: waitSec }) }}
    </span>
    <span
      v-if="message"
      class="email-verify-resend__note"
      :class="`email-verify-resend__note--${messageColor}`"
    >
      {{ message }}
    </span>
  </div>
</template>

<style scoped>
.email-verify-resend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}

.email-verify-resend__note {
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.email-verify-resend__note--success {
  color: var(--color-up);
}

.email-verify-resend__note--error {
  color: var(--color-danger);
}
</style>
