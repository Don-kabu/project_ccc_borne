<template>
  <form class="add-q-form" @submit.prevent="submit">
    <h3 class="form-title">Ajouter une question</h3>

    <div class="field">
      <label>Texte FR <span style="color:var(--term-red)">*</span></label>
      <textarea v-model="form.texte_fr" required maxlength="500" rows="2" placeholder="As-tu déjà utilisé un ordinateur ?" />
    </div>

    <div class="field-row">
      <div class="field">
        <label>Texte EN</label>
        <input v-model="form.texte_en" placeholder="Have you ever used a computer?" />
      </div>
      <div class="field">
        <label>Texte LN</label>
        <input v-model="form.texte_ln" placeholder="Lingala…" />
      </div>
    </div>
    <div class="field">
      <label>Texte SW</label>
      <input v-model="form.texte_sw" placeholder="Swahili…" />
    </div>

    <div class="field-row">
      <div class="field">
        <label>Catégorie <span style="color:var(--term-red)">*</span></label>
        <input v-model="form.categorie" required placeholder="cybersécurité" maxlength="50" />
      </div>
      <div class="field">
        <label>Type</label>
        <select v-model="form.type">
          <option value="fermee">Fermée</option>
          <option value="libre">Libre</option>
          <option value="echelle">Échelle</option>
        </select>
      </div>
    </div>

    <div class="field-row">
      <div class="field">
        <label>Poids</label>
        <input v-model.number="form.poids" type="number" min="1" max="100" placeholder="20" />
      </div>
      <div class="field">
        <label>Ordre</label>
        <input v-model.number="form.ordre" type="number" min="1" placeholder="11" />
      </div>
      <div class="field">
        <label>Niv. min</label>
        <input v-model.number="form.niveau_min" type="number" placeholder="0" />
      </div>
      <div class="field">
        <label>Niv. max</label>
        <input v-model.number="form.niveau_max" type="number" placeholder="120" />
      </div>
    </div>

    <p v-if="error" class="form-error">{{ error }}</p>

    <div class="form-actions">
      <AppButton type="submit" variant="primary" :loading="loading">Ajouter</AppButton>
      <AppButton type="button" variant="secondary" @click="$emit('cancel')">Annuler</AppButton>
    </div>
  </form>
</template>

<script setup>
import { reactive } from 'vue'
import AppButton from './AppButton.vue'

const emit = defineEmits(['submit', 'cancel'])
defineProps({ loading: Boolean, error: { type: String, default: '' } })

const form = reactive({
  texte_fr:   '',
  texte_en:   '',
  texte_ln:   '',
  texte_sw:   '',
  categorie:  '',
  type:       'fermee',
  poids:      20,
  ordre:      null,
  niveau_min: 0,
  niveau_max: 100,
})

function submit() {
  if (!form.texte_fr.trim() || !form.categorie.trim()) return
  const payload = {
    texte_fr:  form.texte_fr.trim(),
    categorie: form.categorie.trim(),
    type:      form.type,
    poids:     form.poids ?? 20,
  }
  if (form.texte_en) payload.texte_en = form.texte_en
  if (form.texte_ln) payload.texte_ln = form.texte_ln
  if (form.texte_sw) payload.texte_sw = form.texte_sw
  if (form.ordre)    payload.ordre    = form.ordre
  if (form.niveau_min != null) payload.niveau_min = form.niveau_min
  if (form.niveau_max != null) payload.niveau_max = form.niveau_max
  emit('submit', payload)
}
</script>

<style scoped>
.add-q-form { display: flex; flex-direction: column; gap: 14px; padding: 20px 22px; background: var(--term-line); border-radius: var(--r-md); }
.form-title { font-size: 15px; font-weight: 700; color: var(--term-cyan); font-family: var(--font-mono); margin-bottom: 2px; }
.field-row  { display: flex; gap: 10px; }
.field-row .field { flex: 1; }
.field { display: flex; flex-direction: column; gap: 5px; }
label { font-size: 11px; font-weight: 600; color: var(--term-muted); text-transform: uppercase; letter-spacing: .05em; font-family: var(--font-mono); }
input, select, textarea {
  background: rgba(255,255,255,.05); border: 1.5px solid rgba(255,255,255,.1);
  color: #e0e0e0; border-radius: var(--r-sm); padding: 8px 10px;
  font-family: var(--font-mono); font-size: 13px; resize: vertical;
  min-width: 0;
}
input:focus, select:focus, textarea:focus { outline: none; border-color: var(--term-cyan); }
.form-actions { display: flex; gap: 10px; }
.form-error { color: var(--term-red); font-family: var(--font-mono); font-size: 12px; }
</style>
