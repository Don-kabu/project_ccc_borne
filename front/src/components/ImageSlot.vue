<template>
  <div class="img-slot" :style="{ aspectRatio: ratio }">
    <img v-if="src" :src="src" :alt="alt" @error="erreur = true" />
    <div v-else class="img-placeholder">
      <TriangleMark :size="28" :opacity="0.15" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TriangleMark from './TriangleMark.vue'

const props = defineProps({
  src:   { type: String, default: '' },
  alt:   { type: String, default: '' },
  ratio: { type: String, default: '16/9' },
})

const erreur = ref(false)
</script>

<style scoped>
.img-slot {
  width: 100%; overflow: hidden; border-radius: var(--r-md);
  background: var(--gray);
  display: flex; align-items: center; justify-content: center;
}
.img-slot img { width: 100%; height: 100%; object-fit: cover; }
.img-placeholder { display: flex; align-items: center; justify-content: center; }
</style>
