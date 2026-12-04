<script setup lang="ts">
import { ref } from "vue";
import { MAX_FILES } from "../utils/audio";

const openIndex = ref(-1);
const questions = [
  ["支持哪些格式？", "输入支持常见的 MP3、WAV、OGG、M4A、AAC、FLAC 和 WebM 音频，实际能否解码取决于浏览器。输出可选 WAV、MP3 或无损 FLAC。"],
  ["为什么不能转换 NCM、KGM 或 MGG？", "这些文件通常带有平台专有的加密或访问保护。本工具不提供解密或绕过保护功能，请使用对应平台提供的标准音频导出方式。"],
  ["文件会上传到服务器吗？", "不会。文件仅在当前浏览器内存中读取和转换；刷新或关闭页面后，队列和临时结果都会消失。"],
  ["转换后无法播放怎么办？", "请确认源文件本身可播放，尝试更新浏览器或换用 Chrome / Edge。某些编码格式或损坏文件可能无法由浏览器解码。"],
  ["可以一次处理多少个文件？", `一次最多添加 ${MAX_FILES} 个文件。转换耗时取决于文件大小和设备性能。`],
];
</script>

<template>
  <section class="section section-soft" id="faq">
    <div class="faq-layout">
      <div class="faq-intro">
        <span class="eyebrow"><i class="eyebrow-dot"></i>帮助中心</span>
        <h2>常见问题</h2>
        <p>关于音频格式、隐私和转换过程的常见解答。</p>
        <RouterLink class="text-link" to="/about">还有疑问？了解更多 →</RouterLink>
      </div>
      <div class="faq-list">
        <article v-for="([question, answer], index) in questions" :key="question" class="faq-item" :class="{ open: openIndex === index }">
          <button class="faq-question" type="button" :aria-expanded="openIndex === index" @click="openIndex = openIndex === index ? -1 : index">
            <span>{{ question }}</span><span>＋</span>
          </button>
          <div class="faq-answer">{{ answer }}</div>
        </article>
      </div>
    </div>
  </section>
</template>
