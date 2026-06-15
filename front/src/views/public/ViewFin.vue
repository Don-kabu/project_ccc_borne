<template>
  <div class="screen" style="background:#100f0e">
    <BgTriangles dark />
    <div class="fin-body">
      <TriangleMark :size="40" color="#FFA24D" />
      <h1 class="fin-title">{{ t('merci') }}, {{ session.nom }} 👋</h1>
      <p class="fin-sub">{{ t('session_terminee') }}</p>
      <p class="fin-countdown">{{ t('retour_dans') }} {{ countdown }}s…</p>
      <AppButton variant="cyan" @click="quitter">{{ t('retour_accueil') }}</AppButton>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import BgTriangles  from '../../components/BgTriangles.vue'
import TriangleMark from '../../components/TriangleMark.vue'
import AppButton    from '../../components/AppButton.vue'
import { useI18n }  from '../../composables/useI18n.js'
import { useSessionStore } from '../../stores/session.js'

const router  = useRouter()
const session = useSessionStore()
const { t }   = useI18n()

const countdown = ref(15)
let timer

onMounted(() => {
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) quitter()
  }, 1000)
})

onUnmounted(() => clearInterval(timer))

function quitter() {
  clearInterval(timer)
  session.reset()
  router.push('/')
}
</script>

<style scoped>
.fin-body {
  flex: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 20px; padding: 40px; text-align: center;
  color: #fff; position: relative; z-index: 1;
}
.fin-title     { font-size: var(--fs-h1); font-weight: 800; }
.fin-sub       { font-size: var(--fs-body); color: rgba(255,255,255,.6); max-width: 300px; }
.fin-countdown { font-family: var(--font-mono); font-size: 14px; color: rgba(255,255,255,.4); }
</style>
