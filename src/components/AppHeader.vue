<script setup lang="ts">
import { ref, watch } from "vue";
import { useRoute } from "vue-router";

const menuOpen = ref(false);
const route = useRoute();

watch(() => route.fullPath, () => {
  menuOpen.value = false;
});
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <RouterLink class="brand" to="/" aria-label="声屿首页">
        <span class="brand-mark" aria-hidden="true">♫</span>
        <span>声屿<small>AUDIO STUDIO</small></span>
      </RouterLink>
      <button class="menu-toggle" type="button" aria-label="打开导航" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">☰</button>
      <nav class="nav-links" :class="{ open: menuOpen }" aria-label="主导航">
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/faq">使用帮助</RouterLink>
        <RouterLink to="/about">关于</RouterLink>
      </nav>
    </div>
  </header>
</template>
