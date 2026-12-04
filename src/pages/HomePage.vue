<script setup lang="ts">
import AudioConverter from "../components/AudioConverter.vue";
import FaqSection from "../components/FaqSection.vue";
import HeroSection from "../components/HeroSection.vue";

defineProps<{ converterFormat?: string }>();
</script>

<template>
  <main v-scroll-reveal>
    <HeroSection :converter-format="converterFormat" />
    <AudioConverter />
    <section class="section section-soft">
      <div class="section-heading"><h2>三步完成音频转换</h2><p>简单直观的工作流程，不需要安装额外软件。</p></div>
      <div class="steps-grid">
        <article class="step-card"><span class="step-number">01</span><h3>添加文件</h3><p>从设备选择音频，或直接拖放到上传区域。支持一次添加多个文件。</p></article>
        <article class="step-card"><span class="step-number">02</span><h3>选择格式和命名</h3><p>选择 WAV、MP3 或 FLAC 输出格式及文件名排列方式，转换列表会即时显示处理状态。</p></article>
        <article class="step-card"><span class="step-number">03</span><h3>转换并保存</h3><p>在本地浏览器完成解码并导出 WAV、MP3 或 FLAC，可逐个下载已完成的文件。</p></article>
      </div>
    </section>
    <section class="section">
      <div class="section-heading"><h2>为你的音乐文件而设计</h2><p>将常用工具放在一起，让日常整理更轻松。</p></div>
      <div class="feature-grid">
        <article id="privacy" class="feature-card"><span class="feature-icon">◈</span><h3>隐私优先</h3><p>音频在你的设备上处理，不会上传或保存在云端。</p></article>
        <article class="feature-card"><span class="feature-icon">↗</span><h3>批量队列</h3><p>最多同时管理 20 个文件，逐个查看状态并下载结果。</p></article>
        <article class="feature-card"><span class="feature-icon">◎</span><h3>无需安装</h3><p>使用现代桌面或移动浏览器即可开始，不需要安装桌面程序。</p></article>
      </div>
    </section>
    <FaqSection />
  </main>
</template>
