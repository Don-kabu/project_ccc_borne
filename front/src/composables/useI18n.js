import { ref, computed, watch } from 'vue'
import { useAppStore } from '../stores/app.js'
import { chargerLangue, t as translate, fr as frDict } from '../i18n/loader.js'

export function useI18n() {
  const app = useAppStore()

  // Initialiser avec FR bundlé → jamais de rendu à vide lors du premier tick
  const dict = ref(frDict)

  async function charger(code) {
    dict.value = await chargerLangue(code)
  }

  // Chargement initial + réactivité sur changement de langue
  charger(app.langue)
  watch(() => app.langue, charger)

  // computed(() => fn) : quand dict.value change, t.value change → re-render
  // Dans le template : {{ t('cle') }}  fonctionne car Vue auto-unwrap computed
  const t = computed(() => (cle) => translate(dict.value, cle))

  return { t }
}
