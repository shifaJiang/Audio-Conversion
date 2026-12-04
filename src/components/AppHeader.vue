<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";

const menuOpen = ref(false);
const route = useRoute();
const signedIn = ref(localStorage.getItem("audio-demo-user"));

function syncUser() {
  signedIn.value = localStorage.getItem("audio-demo-user");
}

function logout() {
  localStorage.removeItem("audio-demo-user");
  syncUser();
}

watch(() => route.fullPath, () => {
  menuOpen.value = false;
});
onMounted(() => window.addEventListener("audio-auth-change", syncUser));
onBeforeUnmount(() => window.removeEventListener("audio-auth-change", syncUser));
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
        <RouterLink to="/vip">会员方案</RouterLink>
        <RouterLink to="/about">关于</RouterLink>
        <div class="nav-actions">
          <span v-if="signedIn" class="text-link">{{ signedIn }}</span>
          <el-button v-if="signedIn" class="button button-small button-outline" @click="logout">退出</el-button>
          <template v-else>
            <RouterLink class="text-link" to="/user/login">登录</RouterLink>
            <RouterLink class="button button-small" to="/user/reg">免费注册</RouterLink>
          </template>
        </div>
      </nav>
    </div>
  </header>
</template>
