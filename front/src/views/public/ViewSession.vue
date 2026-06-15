<template>
  <div class="screen">
    <AppTopBar :online="true" :user-name="session.nom" />
    <div class="screen-body scroll-y">
      <div class="session-body">
        <AppLoader v-if="loading" :message="t('chargement_session')" />
        <div v-else class="session-info">
          <h2>{{ t('session_active') }}</h2>
          <p class="session-id">ID : <code>{{ session.sessionId }}</code></p>
          <AppButton variant="primary" @click="$router.push('/enquete')">{{ t('continuer') }}</AppButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import AppTopBar from '../../components/AppTopBar.vue'
import AppLoader from '../../components/AppLoader.vue'
import AppButton from '../../components/AppButton.vue'
import { useI18n } from '../../composables/useI18n.js'
import { useSessionStore } from '../../stores/session.js'

const router  = useRouter()
const session = useSessionStore()
const { t }   = useI18n()
const loading = ref(true)

onMounted(async () => {
  if (!session.sessionId) {
    router.push('/profil')
    return
  }
  await session.charger()
  loading.value = false
})
</script>

<style scoped>
.session-body {
  flex: 1; display: flex; align-items: center; justify-content: center;
  padding: 32px 24px; flex-direction: column; gap: 20px;
}
.session-info { display: flex; flex-direction: column; gap: 16px; align-items: center; text-align: center; }
.session-id   { font-family: var(--font-mono); font-size: 13px; color: var(--ink-soft); }
code { background: var(--gray); padding: 2px 6px; border-radius: 4px; }
</style>
