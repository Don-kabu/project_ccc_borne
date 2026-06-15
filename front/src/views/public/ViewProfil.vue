<template>
  <div class="screen">
    <AppTopBar :online="true" :user-name="session.nom" />
    <div class="screen-body scroll-y">
      <div class="profil-content">
        <BgTriangles />
        <div class="profil-zone">
          <h2 class="profil-title">{{ t('qui_es_tu') }}</h2>
          <p class="profil-sub">{{ t('choisis_profil') }}</p>

          <div class="profile-grid">
            <button
              v-for="p in PROFILES"
              :key="p.id"
              :class="['profil-tile', { selected: selected === p.id }]"
              @click="selected = p.id"
            >
              <span class="profil-icon">{{ p.icon }}</span>
              <span class="profil-label">{{ p.label }}</span>
              <span class="profil-ages">{{ p.ages }}</span>
              <span v-if="selected === p.id" class="profil-check">✓</span>
            </button>
          </div>

          <AppButton
            variant="primary" lg block
            :disabled="!selected"
            :loading="loading"
            @click="suivant"
          >
            {{ t('commencer_enquete') }} →
          </AppButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppTopBar   from '../../components/AppTopBar.vue'
import BgTriangles from '../../components/BgTriangles.vue'
import AppButton   from '../../components/AppButton.vue'
import { useI18n } from '../../composables/useI18n.js'
import { useSessionStore } from '../../stores/session.js'
import { useAppStore }     from '../../stores/app.js'
import { PROFILES } from '../../data/static.js'

const router  = useRouter()
const session = useSessionStore()
const app     = useAppStore()
const { t }   = useI18n()

const selected = ref('')
const loading  = ref(false)

async function suivant() {
  if (!selected.value) return
  loading.value = true
  try {
    session.profil = selected.value
    await session.creerSession(session.nom)
    router.push('/enquete')
  } catch {
    app.pushToast({ message: t('erreur_connexion'), level: 'warning' })
    router.push('/enquete')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.profil-content {
  flex: 1; display: flex; align-items: center; justify-content: center;
  padding: 32px 24px; position: relative;
}
.profil-zone {
  position: relative; z-index: 1;
  display: flex; flex-direction: column; gap: 24px;
  align-items: center; width: 100%; max-width: 560px;
}
.profil-title { font-size: var(--fs-h1); font-weight: 700; text-align: center; }
.profil-sub   { font-size: var(--fs-body); color: var(--ink-soft); text-align: center; }
.profile-grid {
  display: grid; grid-template-columns: 1fr 1fr;
  gap: 14px; width: 100%;
}
.profil-tile {
  position: relative; display: flex; flex-direction: column; align-items: center;
  gap: 8px; padding: 22px 16px; border-radius: var(--r-lg);
  background: var(--gray); border: 2px solid transparent;
  transition: border-color .15s, background .15s, transform .12s;
}
.profil-tile:active { transform: scale(.97); }
.profil-tile.selected { border-color: var(--orange); background: var(--orange-pale); }
.profil-icon  { font-size: 36px; }
.profil-label { font-size: 16px; font-weight: 700; color: var(--ink); }
.profil-ages  { font-size: 13px; color: var(--ink-faint); font-family: var(--font-mono); }
.profil-check {
  position: absolute; top: 10px; right: 12px;
  width: 22px; height: 22px; border-radius: 50%;
  background: var(--orange); color: #fff;
  font-size: 12px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}
</style>
