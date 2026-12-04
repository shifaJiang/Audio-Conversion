<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ converterFormat?: string }>();
const protectedFormats = ["NCM", "KGM", "KGMA", "MGG", "MFLAC", "KWM", "KGG"];
const displayFormat = computed(() => props.converterFormat?.replace(/ToMp3\.html$/i, "").toUpperCase());
const protectedFormat = computed(() => displayFormat.value && protectedFormats.includes(displayFormat.value));

function scrollToConverter() {
  document.querySelector("#converter")?.scrollIntoView({ behavior: "smooth" });
}
</script>

<template>
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-copy">
        <span class="eyebrow"><i class="eyebrow-dot"></i>{{ protectedFormat ? "格式说明 · 尊重媒体访问保护" : "安全 · 快速 · 浏览器本地处理" }}</span>
        <h1>{{ protectedFormat ? `受保护的 ${displayFormat} 音频，` : "让每一段声音，" }}<strong>{{ protectedFormat ? "请使用平台官方导出。" : "都能自在播放。" }}</strong></h1>
        <p>{{ protectedFormat ? "NCM、KGM、MGG 等格式可能包含平台加密或访问保护。本工具不解密或绕过保护；可在下方转换未加密的常见音频文件。" : "整理你的音乐文件，轻松转换常见音频格式。文件只在本机处理，不会上传到服务器。" }}</p>
        <div class="hero-buttons">
          <RouterLink v-if="protectedFormat" class="button button-blue" to="/faq">查看格式说明 <span aria-hidden="true">→</span></RouterLink>
          <button v-else class="button button-blue" type="button" @click="scrollToConverter">开始转换 <span aria-hidden="true">→</span></button>
          <button v-if="protectedFormat" class="button button-outline" type="button" @click="scrollToConverter">转换普通音频</button>
          <RouterLink v-else class="button button-outline" to="/faq">了解支持格式</RouterLink>
        </div>
        <div class="hero-note"><span>无需安装</span><span>批量处理</span><span>本地隐私保护</span></div>
      </div>
      <div class="hero-art" aria-label="音频播放器插画">
        <div class="art-orbit"></div>
        <div class="player-card">
          <div class="player-top"><span>9:41</span><span>● ● ●</span></div>
          <div class="player-title">A little daydream</div>
          <div class="player-subtitle">AUDIO STUDIO · LOCAL PLAYER</div>
          <div class="album-art" aria-hidden="true">♫</div>
          <div class="waveform" aria-hidden="true"><i v-for="index in 28" :key="index"></i></div>
          <div class="player-controls"><span>◀</span><b>▶</b><span>▶|</span></div>
        </div>
      </div>
    </div>
  </section>
</template>
