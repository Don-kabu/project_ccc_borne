<template>
  <div class="stage">
    <div class="app-frame">
      <router-view v-slot="{ Component }">
        <Transition name="fade-up" mode="out-in">
          <component :is="Component" />
        </Transition>
      </router-view>
    </div>
  </div>
</template>

<script setup>
</script>

<style>
.fade-up-enter-active,
.fade-up-leave-active { transition: opacity .32s ease, transform .32s cubic-bezier(.2,.7,.2,1); }
.fade-up-enter-from   { opacity: 0; transform: translateY(14px); }
.fade-up-leave-to     { opacity: 0; transform: translateY(-8px); }
</style>
