<script setup lang="ts">
import AppFooter from "./components/AppFooter.vue";
import AppHeader from "./components/AppHeader.vue";
</script>

<template>
  <AppHeader />
  <RouterView />
  <AppFooter />
  <div class="toast-region" aria-live="polite"></div>
</template>
