<template>
  <div class="screen accueil-screen">
    <!-- Canvas pour particules / rayons -->
    <canvas ref="canvasEl" class="particles-canvas" />

    <!-- Triangles décoratifs animés -->
    <div class="floaters" aria-hidden="true">
      <span v-for="f in floaters" :key="f.id" class="floater" :style="f.style">▲</span>
    </div>

    <!-- Halo central lumineux -->
    <div class="halo" />

    <!-- Contenu principal -->
    <div class="accueil-body">
      <!-- Logo avec animation d'entrée -->
      <div class="logo-zone" :class="{ visible: showLogo }">
        <div class="logo-mark">
          <span class="logo-tri">▲</span>
          <span class="logo-tri small">▲</span>
        </div>
        <h1 class="accueil-title">
          <span class="title-keba">Keba</span><span class="title-code">Code</span>
        </h1>
        <div class="typewriter-wrap">
          <span class="typewriter">{{ typewritten }}</span><span class="tw-cursor">|</span>
        </div>
        <div class="ccc-badge">Children's Coding Club · Kinshasa</div>
      </div>

      <!-- Reprise de session -->
      <Transition name="slide-up">
        <div v-if="sessionResumable" class="resume-card">
          <span class="resume-ico">🔄</span>
          <div>
            <p class="resume-title">{{ t('reprendre_session') }}</p>
          </div>
          <div class="resume-actions">
            <AppButton variant="cyan" @click="reprendre">{{ t('reprendre') }}</AppButton>
            <AppButton variant="ghost" style="color:rgba(255,255,255,.5)" @click="sessionResumable = false">{{ t('nouvelle') }}</AppButton>
          </div>
        </div>
      </Transition>

      <!-- CTA principal -->
      <div class="accueil-actions" :class="{ visible: showActions }">
        <button class="cta-btn" @click="commencer">
          <span class="cta-label">{{ t('commencer') }}</span>
          <span class="cta-arrow">→</span>
          <span class="cta-glow" />
        </button>
        <button class="formateur-link" @click="$router.push('/login')">
          {{ t('mode_formateur') }}
        </button>
      </div>

      <!-- Sélecteur de langue -->
      <div class="accueil-langs" :class="{ visible: showActions }">
        <LangSelector :is-dark="true" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import AppButton   from '../../components/AppButton.vue'
import LangSelector from '../../components/LangSelector.vue'
import { useI18n }  from '../../composables/useI18n.js'
import { useSessionStore } from '../../stores/session.js'

const router  = useRouter()
const session = useSessionStore()
const { t }   = useI18n()

const canvasEl        = ref(null)
const showLogo        = ref(false)
const showActions     = ref(false)
const sessionResumable = ref(false)
const typewritten     = ref('')

const TAGLINE = 'Trouve ton parcours pour apprendre à coder.'

// ─── Triangles flottants ──────────────────────────────────────────────────────
const floaters = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  style: {
    left:            Math.random() * 92 + '%',
    top:             Math.random() * 90 + '%',
    fontSize:        (18 + Math.random() * 60) + 'px',
    opacity:         (0.04 + Math.random() * 0.10).toFixed(3),
    color:           i % 3 === 0 ? '#FFA24D' : i % 3 === 1 ? '#4FD8F0' : '#ffffff',
    animationDelay:  (Math.random() * 8) + 's',
    animationDuration: (6 + Math.random() * 8) + 's',
  },
}))

// ─── Canvas particules / rayons ───────────────────────────────────────────────
let animId, ctx, W, H, particles = []

function initCanvas() {
  const el = canvasEl.value
  if (!el) return
  W = el.width  = el.offsetWidth
  H = el.height = el.offsetHeight

  particles = Array.from({ length: 40 }, () => ({
    x:  Math.random() * W,
    y:  Math.random() * H,
    vx: (Math.random() - .5) * .4,
    vy: (Math.random() - .5) * .4,
    r:  1 + Math.random() * 2,
    a:  Math.random(),
  }))
  ctx = el.getContext('2d')
  animate()
}

function animate() {
  ctx.clearRect(0, 0, W, H)
  // Lignes entre particules proches
  particles.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy
    if (p.x < 0) p.x = W; if (p.x > W) p.x = 0
    if (p.y < 0) p.y = H; if (p.y > H) p.y = 0
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(255,162,77,${p.a * .5})`
    ctx.fill()
    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j]
      const d = Math.hypot(p.x - q.x, p.y - q.y)
      if (d < 120) {
        ctx.beginPath()
        ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y)
        ctx.strokeStyle = `rgba(255,162,77,${(.12 * (1 - d / 120)).toFixed(3)})`
        ctx.lineWidth = .6
        ctx.stroke()
      }
    }
  })
  animId = requestAnimationFrame(animate)
}

// ─── Typewriter ───────────────────────────────────────────────────────────────
let twTimer
function startTypewriter() {
  let i = 0
  twTimer = setInterval(() => {
    typewritten.value = TAGLINE.slice(0, i + 1)
    i++
    if (i >= TAGLINE.length) clearInterval(twTimer)
  }, 35)
}

// ─── Montage ─────────────────────────────────────────────────────────────────
onMounted(() => {
  if (session.peutReprendre) sessionResumable.value = true

  // Entrée échelonnée
  setTimeout(() => { showLogo.value = true;    startTypewriter() }, 200)
  setTimeout(() => { showActions.value = true  }, 900)

  initCanvas()
  window.addEventListener('resize', initCanvas)
})

onUnmounted(() => {
  cancelAnimationFrame(animId)
  clearInterval(twTimer)
  window.removeEventListener('resize', initCanvas)
})

function commencer() { router.push('/nom') }
function reprendre() {
  session.reprendreSession()
  router.push('/enquete')
}
</script>

<style scoped>
/* ─── Fond ───────────────────────────────────────────────────────────────── */
.accueil-screen {
  background: radial-gradient(ellipse 120% 80% at 50% 20%, #1e1a14, #100f0e 70%);
  overflow: hidden;
  position: relative;
}

.particles-canvas {
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; z-index: 0;
}

/* ─── Triangles flottants ───────────────────────────────────────────────── */
.floaters { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.floater {
  position: absolute; line-height: 1; user-select: none;
  animation: floatUp linear infinite;
}
@keyframes floatUp {
  0%   { transform: translateY(0)   rotate(0deg)   scale(1);    }
  33%  { transform: translateY(-22px) rotate(8deg) scale(1.05); }
  66%  { transform: translateY(10px)  rotate(-4deg) scale(.95); }
  100% { transform: translateY(0)   rotate(0deg)   scale(1);    }
}

/* ─── Halo central ──────────────────────────────────────────────────────── */
.halo {
  position: absolute; top: 15%; left: 50%; transform: translateX(-50%);
  width: 480px; height: 480px; border-radius: 50%;
  background: radial-gradient(circle, rgba(232,119,34,.12) 0%, transparent 70%);
  animation: pulse 4s ease-in-out infinite;
  pointer-events: none; z-index: 0;
}
@keyframes pulse {
  0%, 100% { transform: translateX(-50%) scale(1);    opacity: 1; }
  50%       { transform: translateX(-50%) scale(1.12); opacity: .7; }
}

/* ─── Contenu ────────────────────────────────────────────────────────────── */
.accueil-body {
  position: relative; z-index: 1;
  flex: 1; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 36px; padding: 40px 32px;
  text-align: center;
}

/* ─── Logo ────────────────────────────────────────────────────────────────── */
.logo-zone {
  display: flex; flex-direction: column; align-items: center; gap: 14px;
  opacity: 0; transform: translateY(24px);
  transition: opacity .7s cubic-bezier(.2,.7,.2,1), transform .7s cubic-bezier(.2,.7,.2,1);
}
.logo-zone.visible { opacity: 1; transform: translateY(0); }

.logo-mark { position: relative; width: 60px; height: 60px; display: flex; align-items: center; justify-content: center; }
.logo-tri {
  position: absolute; font-size: 52px; color: #FFA24D;
  animation: spin-slow 12s linear infinite;
  filter: drop-shadow(0 0 14px rgba(255,162,77,.5));
}
.logo-tri.small {
  font-size: 24px; color: #4FD8F0;
  animation: spin-slow 8s linear infinite reverse;
  filter: drop-shadow(0 0 8px rgba(79,216,240,.4));
}
@keyframes spin-slow { to { transform: rotate(360deg); } }

.accueil-title {
  font-size: clamp(44px, 7vw, 64px);
  font-weight: 900; letter-spacing: -.04em;
  line-height: 1; color: #fff;
}
.title-keba { color: #FFA24D; }
.title-code { color: #fff; }

.typewriter-wrap {
  font-size: 17px; color: rgba(255,255,255,.6);
  min-height: 24px; display: flex; align-items: center; gap: 1px;
  max-width: 380px; line-height: 1.5;
}
.tw-cursor {
  color: #FFA24D; font-weight: 200;
  animation: blink .9s step-end infinite;
}
@keyframes blink { 50% { opacity: 0; } }

.ccc-badge {
  font-family: var(--font-mono); font-size: 11px; letter-spacing: .1em;
  color: rgba(255,255,255,.3); text-transform: uppercase; margin-top: -4px;
}

/* ─── Reprise ─────────────────────────────────────────────────────────────── */
.resume-card {
  display: flex; align-items: center; gap: 14px;
  background: rgba(79,216,240,.08); border: 1px solid rgba(79,216,240,.25);
  border-radius: var(--r-lg); padding: 16px 20px; max-width: 420px; width: 100%;
  text-align: left; flex-wrap: wrap;
}
.resume-ico { font-size: 26px; flex-shrink: 0; }
.resume-title { font-size: 15px; color: rgba(255,255,255,.7); flex: 1; }
.resume-actions { display: flex; gap: 10px; flex-wrap: wrap; }

/* ─── Actions ────────────────────────────────────────────────────────────── */
.accueil-actions {
  display: flex; flex-direction: column; align-items: center; gap: 14px;
  width: 100%; max-width: 380px;
  opacity: 0; transform: translateY(16px);
  transition: opacity .6s .3s cubic-bezier(.2,.7,.2,1), transform .6s .3s cubic-bezier(.2,.7,.2,1);
}
.accueil-actions.visible, .accueil-langs.visible { opacity: 1; transform: translateY(0); }

/* Bouton CTA */
.cta-btn {
  position: relative; width: 100%;
  min-height: 72px; border-radius: var(--r-lg);
  background: var(--orange); color: #fff;
  font-size: 22px; font-weight: 700; letter-spacing: -.01em;
  display: flex; align-items: center; justify-content: center; gap: 14px;
  cursor: pointer; overflow: hidden;
  box-shadow: 0 8px 28px rgba(232,119,34,.45), 0 0 0 0 rgba(232,119,34,.3);
  animation: ctaPulse 2.5s ease-in-out 1.2s infinite;
  transition: transform .12s;
}
.cta-btn:active { transform: scale(.97); }
@keyframes ctaPulse {
  0%, 100% { box-shadow: 0 8px 28px rgba(232,119,34,.45), 0 0 0 0 rgba(232,119,34,.3); }
  50%       { box-shadow: 0 8px 28px rgba(232,119,34,.55), 0 0 0 16px rgba(232,119,34,.0); }
}

.cta-glow {
  position: absolute; inset: -2px; border-radius: inherit;
  background: linear-gradient(135deg, rgba(255,255,255,.15) 0%, transparent 60%);
  pointer-events: none;
}
.cta-arrow { font-size: 26px; font-weight: 300; }

.formateur-link {
  font-family: var(--font-mono); font-size: 13px;
  color: rgba(255,255,255,.3); letter-spacing: .04em;
  cursor: pointer; padding: 8px 16px; border-radius: 8px;
  transition: color .2s, background .2s;
}
.formateur-link:hover { color: rgba(255,255,255,.6); background: rgba(255,255,255,.05); }

/* ─── Langue ─────────────────────────────────────────────────────────────── */
.accueil-langs {
  opacity: 0; transform: translateY(10px);
  transition: opacity .5s .5s ease, transform .5s .5s ease;
}

/* ─── Transitions ─────────────────────────────────────────────────────────── */
.slide-up-enter-active { animation: slideUp .4s both; }
.slide-up-leave-active { animation: slideUp .25s reverse both; }
@keyframes slideUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
</style>
