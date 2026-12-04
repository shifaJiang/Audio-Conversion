<script setup lang="ts">
import { computed } from "vue";
import type { AudioFileEntry } from "../types/audio";
import { formatBytes } from "../utils/audio";

const props = defineProps<{ file: AudioFileEntry }>();
const emit = defineEmits<{ action: [action: "download" | "convert" | "preview" | "remove", id: string] }>();
const statusClass = computed(() => `status-${props.file.status === "pending" ? "pending" : props.file.status}`);
const statusLabel = computed(() => ({
  ready: "已完成",
  error: "无法处理",
  working: "正在转换",
  pending: "待转换",
}[props.file.status]));
</script>

<template>
  <tr>
    <td>
      <div class="file-title">
        <span class="file-disc" aria-hidden="true">♫</span>
        <span class="file-title-name" :title="file.name">
          {{ file.name }}<span class="file-sub">{{ file.error ? "无输出文件" : file.outputName || "输出为 WAV" }}</span>
        </span>
      </div>
    </td>
    <td>{{ formatBytes(file.size) }}</td>
    <td><span class="status" :class="statusClass" :title="file.error || undefined">{{ statusLabel }}</span></td>
    <td>
      <div class="row-actions">
        <el-button v-if="file.status === 'ready' && file.blob" class="icon-button" @click="emit('action', 'download', file.id)">下载</el-button>
        <el-button v-if="file.status === 'pending'" class="icon-button" @click="emit('action', 'convert', file.id)">转换</el-button>
        <el-button v-if="file.status === 'ready'" class="icon-button" @click="emit('action', 'preview', file.id)">试听</el-button>
        <el-button class="icon-button danger" :aria-label="`移除 ${file.name}`" @click="emit('action', 'remove', file.id)">移除</el-button>
      </div>
    </td>
  </tr>
</template>
