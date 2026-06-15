<template>
  <div class="screen" style="background:#100f0e">
    <BgTriangles dark />

    <div class="login-body">
      <div class="login-card">
        <div class="login-brand">
          <TriangleMark :size="22" color="#FFA24D" />
          <span class="brand-name"><b>Keba</b>Code — <span style="color:var(--term-cyan)">Formateur</span></span>
        </div>

        <form class="login-form" @submit.prevent="submit">
          <div class="lf-field">
            <label for="login-user">Identifiant</label>
            <input
              id="login-user" v-model="form.username"
              type="text" autocomplete="username"
              placeholder="formateur@ccc.cd" required
            />
          </div>
          <div class="lf-field">
            <label for="login-pass">Mot de passe</label>
            <input
              id="login-pass" v-model="form.password"
              :type="showPwd ? 'text' : 'password'"
              autocomplete="current-password" required
            />
            <button type="button" class="pwd-toggle" @click="showPwd = !showPwd">
              {{ showPwd ? '🙈' : '👁' }}
            </button>
          </div>

          <p v-if="error" class="lf-error">{{ error }}</p>

          <AppButton type="submit" variant="cyan" block :loading="loading">
            Connexion
          </AppButton>
        </form>

        <button class="lf-back" @click="$router.push('/')">← Retour borne publique</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import BgTriangles  from '../../components/BgTriangles.vue'
import TriangleMark from '../../components/TriangleMark.vue'
import AppButton    from '../../components/AppButton.vue'
import { useFormateurStore } from '../../stores/formateur.js'

const router    = useRouter()
const formateur = useFormateurStore()

const form    = reactive({ username: '', password: '' })
const loading = ref(false)
const error   = ref('')
const showPwd = ref(false)

async function submit() {
  if (!form.username || !form.password) return
  loading.value = true
  error.value   = ''
  try {
    await formateur.seConnecter(form.username, form.password)
    router.push('/formateur')
  } catch (e) {
    error.value = e?.message ?? 'Identifiants incorrects'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-body {
  flex: 1; display: flex; align-items: center; justify-content: center;
  padding: 32px; position: relative; z-index: 1;
}
.login-card {
  background: #1a1815; border: 1.5px solid rgba(255,255,255,.08);
  border-radius: var(--r-xl); padding: 36px 32px;
  width: 100%; max-width: 400px;
  display: flex; flex-direction: column; gap: 24px;
}
.login-brand { display: flex; align-items: center; gap: 10px; color: #fff; }
.brand-name  { font-size: 17px; font-weight: 600; }
.login-form  { display: flex; flex-direction: column; gap: 16px; }
.lf-field    { display: flex; flex-direction: column; gap: 6px; position: relative; }
label { font-size: 12px; font-weight: 600; color: var(--term-muted); text-transform: uppercase; letter-spacing: .05em; font-family: var(--font-mono); }
input {
  background: rgba(255,255,255,.05); border: 1.5px solid rgba(255,255,255,.1);
  color: #e0e0e0; border-radius: var(--r-sm); padding: 12px 14px;
  font-size: 15px; transition: border-color .15s;
}
input:focus { outline: none; border-color: var(--term-cyan); }
.pwd-toggle { position: absolute; right: 10px; bottom: 10px; font-size: 18px; color: var(--term-muted); }
.lf-error { font-family: var(--font-mono); font-size: 13px; color: var(--term-red); }
.lf-back  { font-family: var(--font-mono); font-size: 13px; color: var(--term-muted); text-align: center; margin-top: 8px; }
.lf-back:hover { color: var(--term-cyan); }
</style>
