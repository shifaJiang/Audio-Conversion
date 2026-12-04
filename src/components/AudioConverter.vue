<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import AudioFileRow from "./AudioFileRow.vue";
import type { AudioFileEntry, OutputFormat, RenameMode } from "../types/audio";
import { ACCEPTED_EXTENSIONS, createAudioEntry, getOutputName, MAX_FILES, RENAME_MODES, audioBufferToWav } from "../utils/audio";
import { identifyProtectedFormat, protectedFormatError, safeFilename } from "../utils/mediaFormats";

const files = reactive<AudioFileEntry[]>([]);
const renameMode = ref<RenameMode>("artist-title");
const outputFormat = ref<OutputFormat>("auto");
const input = ref<HTMLInputElement>();
const isOver = ref(false);
const converting = computed(() => files.some((file) => file.status === "working"));
let activePreview: { audio: HTMLAudioElement; url: string } | null = null;

function stopPreview() {
  if (!activePreview) return;
  const preview = activePreview;
  activePreview = null;
  preview.audio.pause();
  preview.audio.removeAttribute("src");
  preview.audio.load();
  URL.revokeObjectURL(preview.url);
}

function updateOutputNames() {
  files.forEach((file) => {
    file.outputName = getOutputName(file, renameMode.value, outputFormat.value);
  });
}

function updateOutputFormat() {
  const hasCompletedFiles = files.some((file) => file.status === "ready");
  stopPreview();
  files.forEach((file) => {
    if (file.status === "ready") {
      file.blob = null;
      file.status = "pending";
    }
    file.outputName = getOutputName(file, renameMode.value, outputFormat.value);
  });
  if (hasCompletedFiles) ElMessage.info("输出格式已更改，已完成文件需要重新转换。");
}

function addFiles(incoming: File[]) {
  if (!incoming.length) return;
  const available = MAX_FILES - files.length;
  if (available <= 0) {
    ElMessage.warning(`列表最多添加 ${MAX_FILES} 个文件。`);
    return;
  }
  const selected = incoming.slice(0, available);
  if (incoming.length > available) ElMessage.warning(`已添加前 ${available} 个文件，列表上限为 ${MAX_FILES} 个。`);
  stopPreview();
  const additions = selected.map((file) => {
    const entry = createAudioEntry(file);
    const protectedFormat = identifyProtectedFormat(file.name);
    const supported = ACCEPTED_EXTENSIONS.has(entry.extension) || file.type.startsWith("audio/");
    if (protectedFormat || !supported) {
      entry.status = "error";
      entry.error = protectedFormat
        ? protectedFormatError(protectedFormat)
        : "不支持此文件格式，请选择常见音频文件。";
    }
    entry.outputName = getOutputName(entry, renameMode.value, outputFormat.value);
    return entry;
  });
  files.push(...additions);
  const unsupportedCount = additions.filter((item) => item.status === "error").length;
  if (unsupportedCount) ElMessage.warning(`${unsupportedCount} 个文件无法处理，查看列表中的错误提示。`);
}

function onFileChange(event: Event) {
  const target = event.target as HTMLInputElement;
  addFiles(Array.from(target.files || []));
  target.value = "";
}

function onDrop(event: DragEvent) {
  isOver.value = false;
  addFiles(Array.from(event.dataTransfer?.files || []));
}

async function convertFile(id: string) {
  const file = files.find((entry) => entry.id === id);
  if (!file || file.status !== "pending") return;
  const selectedFormat = outputFormat.value === "auto" ? "wav" : outputFormat.value;
  file.status = "working";
  try {
    const audioData = await file.file.arrayBuffer();
    const protectedFormat = identifyProtectedFormat(
      file.name,
      new Uint8Array(audioData, 0, Math.min(audioData.byteLength, 8)),
    );
    if (protectedFormat) throw new Error(protectedFormatError(protectedFormat));
    if (audioData.byteLength === 0) throw new Error("文件为空，无法解析音频数据。");

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error("此浏览器不支持 Web Audio，请使用较新的 Chrome、Edge 或 Safari。");
    const context = new AudioContextClass();
    try {
      const decoded = await context.decodeAudioData(audioData);
      if (!decoded.length || decoded.numberOfChannels < 1 || !Number.isFinite(decoded.sampleRate)) {
        throw new Error("解码结果无有效音频帧，无法生成 WAV。");
      }
      const wav = audioBufferToWav(decoded);
      file.blob = selectedFormat === "wav"
        ? wav
        : await (await import("../utils/audioEncoder")).encodeAudio(wav, selectedFormat);
      file.outputName = getOutputName(file, renameMode.value, selectedFormat);
      if (!file.blob.size || (selectedFormat === "wav" && file.blob.size <= 44)) {
        throw new Error("编码结果为空，未生成有效音频数据。");
      }
      file.status = "ready";
      file.error = "";
      ElMessage.success(`已完成：${file.outputName}`);
    } finally {
      await context.close();
    }
  } catch (error) {
    file.status = "error";
    file.blob = null;
    file.error = error instanceof Error ? error.message : "无法解码此音频文件。";
    ElMessage.error(`${file.name}：${file.error}`);
  }
}

async function convertPending() {
  const pending = files.filter((file) => file.status === "pending");
  if (!pending.length) {
    ElMessage.info("没有待转换的文件。");
    return;
  }
  for (const file of pending) await convertFile(file.id);
}

function downloadFile(file: AudioFileEntry) {
  if (!file.blob) return;
  stopPreview();
  const url = URL.createObjectURL(file.blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.outputName || safeFilename(`${file.title}.${outputFormat.value === "auto" ? "wav" : outputFormat.value}`);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function downloadReady() {
  const ready = files.filter((file) => file.status === "ready" && file.blob);
  if (!ready.length) {
    ElMessage.info("转换完成后即可下载文件。");
    return;
  }
  stopPreview();
  ready.forEach((file, index) => setTimeout(() => downloadFile(file), index * 350));
}

function previewFile(file: AudioFileEntry) {
  if (!file.blob) return;
  stopPreview();
  const url = URL.createObjectURL(file.blob);
  const audio = new Audio(url);
  const preview = { audio, url };
  activePreview = preview;
  audio.addEventListener("ended", stopPreview, { once: true });
  audio.play().catch(() => {
    if (activePreview !== preview) return;
    stopPreview();
    ElMessage.error("无法播放预览，请直接下载后试听。");
  });
}

function removeFile(id: string) {
  stopPreview();
  const index = files.findIndex((entry) => entry.id === id);
  if (index >= 0) files.splice(index, 1);
}

function clearFiles() {
  stopPreview();
  files.splice(0);
  ElMessage.success("转换列表已清空。");
}

function onRowAction(action: "download" | "convert" | "preview" | "remove", id: string) {
  const file = files.find((entry) => entry.id === id);
  if (!file) return;
  if (action === "remove") removeFile(id);
  if (action === "convert") void convertFile(id);
  if (action === "download") downloadFile(file);
  if (action === "preview") previewFile(file);
}

onBeforeUnmount(() => {
  stopPreview();
  files.forEach((file) => {
    file.blob = null;
  });
});
</script>

<template>
  <section class="section" id="converter">
    <div class="section-heading">
      <h2>把音频整理得更简单</h2>
      <p>选择音频文件、输出格式和文件名后开始转换。所有处理都在当前浏览器中完成。</p>
    </div>
    <div class="converter-wrap">
      <div class="converter-card">
        <input ref="input" class="hidden-input" type="file" accept="audio/*,.mp3,.wav,.ogg,.oga,.m4a,.aac,.flac,.webm,.ncm,.kgm,.kgma,.mgg,.mflac,.kwm,.kgg" multiple @change="onFileChange">
        <div
          class="drop-zone"
          :class="{ 'is-over': isOver }"
          role="button"
          tabindex="0"
          aria-label="选择音频文件或拖放文件"
          @click="input?.click()"
          @keydown.enter.prevent="input?.click()"
          @keydown.space.prevent="input?.click()"
          @dragenter.prevent="isOver = true"
          @dragover.prevent="isOver = true"
          @dragleave.prevent="isOver = false"
          @drop.prevent="onDrop"
        >
          <div class="upload-icon" aria-hidden="true">↑</div>
          <h3>将音频拖放到这里</h3>
          <p>或从设备中选择文件开始</p>
          <el-button class="button button-blue button-small" @click.stop="input?.click()">选择音频文件</el-button>
          <span class="drop-hint">最多同时添加 {{ MAX_FILES }} 个文件 · 兼容 MP3、WAV、OGG、M4A 等常见格式</span>
        </div>
        <div class="converter-toolbar">
          <el-radio-group v-model="renameMode" class="rename-options" aria-label="输出文件命名方式" :disabled="converting" @change="updateOutputNames">
            <el-radio v-for="mode in RENAME_MODES" :key="mode.id" :value="mode.id">{{ mode.label }}</el-radio>
          </el-radio-group>
          <label class="format-select">
            <span>输出格式</span>
            <select v-model="outputFormat" aria-label="输出格式" :disabled="converting" @change="updateOutputFormat">
              <option value="auto">自动选择（WAV）</option>
              <option value="wav">WAV（PCM）</option>
              <option value="mp3">MP3</option>
              <option value="flac">FLAC（无损）</option>
            </select>
          </label>
          <div class="toolbar-actions">
            <el-button class="button button-outline button-small" @click="downloadReady">下载已完成</el-button>
            <el-button class="button button-quiet button-small" @click="clearFiles">清空列表</el-button>
          </div>
        </div>
        <div class="format-note"><span aria-hidden="true">ⓘ</span><span><strong>输出格式：{{ outputFormat === "auto" ? "WAV（PCM）" : outputFormat.toUpperCase() }}</strong>　{{ outputFormat === "mp3" ? "MP3 使用有损压缩。" : outputFormat === "flac" ? "FLAC 使用无损压缩。" : "支持可由当前浏览器解码的普通音频文件。" }}带 DRM / 加密保护的文件（例如 NCM、KGM、MGG）无法在此工具中解密。</span></div>
        <div class="queue-head"><h3>转换列表</h3><span class="queue-count">{{ files.length }} / {{ MAX_FILES }} 个文件</span></div>
        <div class="table-shell">
          <table class="file-table">
            <thead><tr><th>音频文件</th><th>大小</th><th>状态</th><th>操作</th></tr></thead>
            <tbody>
              <AudioFileRow v-for="file in files" :key="file.id" :file="file" @action="onRowAction" />
              <tr v-if="!files.length"><td class="empty-row" colspan="4">还没有文件，添加音频后即可开始</td></tr>
            </tbody>
          </table>
        </div>
        <div class="converter-bottom">
          <span class="privacy-note">🔒 文件不会离开你的设备。关闭或刷新页面后，转换队列会被清除。</span>
          <el-button class="button button-blue" :disabled="converting" @click="convertPending">转换所有待处理文件</el-button>
        </div>
      </div>
    </div>
  </section>
</template>
