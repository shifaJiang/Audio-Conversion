import type { AudioFileEntry, OutputFormat, RenameMode } from "../types/audio";
import { safeFilename } from "./mediaFormats";

export const MAX_FILES = 20;
export const ACCEPTED_EXTENSIONS = new Set(["mp3", "wav", "ogg", "oga", "m4a", "aac", "flac", "webm"]);
export const RENAME_MODES: { id: RenameMode; label: string }[] = [
  { id: "artist-title", label: "歌手 - 歌曲名" },
  { id: "title", label: "歌曲名" },
  { id: "title-artist", label: "歌曲名 - 歌手" },
  { id: "original", label: "同源文件名" },
];

export function parseTrackName(baseName: string): { artist: string; title: string } {
  const parts = baseName.split(/\s+(?:-|–|—)\s+/);
  if (parts.length === 2 && parts.every((part) => part.trim())) {
    return { artist: parts[0].trim(), title: parts[1].trim() };
  }
  return { artist: "", title: baseName };
}

export function createAudioEntry(file: File): AudioFileEntry {
  const extension = file.name.split(".").pop()?.toLowerCase() || "";
  const originalBaseName = file.name.replace(/\.[^.]+$/, "");
  const { artist, title } = parseTrackName(originalBaseName);
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`,
    file,
    name: file.name,
    size: file.size,
    extension,
    originalBaseName,
    artist,
    title,
    status: "pending",
    blob: null,
    error: "",
    outputName: "",
  };
}

export function getOutputName(
  file: Pick<AudioFileEntry, "title" | "artist" | "originalBaseName">,
  mode: RenameMode,
  format: OutputFormat = "auto",
): string {
  let baseName = file.title;
  if (mode === "artist-title" && file.artist) baseName = `${file.artist} - ${file.title}`;
  if (mode === "title-artist" && file.artist) baseName = `${file.title} - ${file.artist}`;
  if (mode === "original") baseName = file.originalBaseName;
  const extension = format === "auto" ? "wav" : format;
  return safeFilename(`${baseName}.${extension}`);
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, unitIndex)).toFixed(unitIndex ? 1 : 0)} ${units[unitIndex]}`;
}

export function audioBufferToWav(audioBuffer: AudioBuffer): Blob {
  const channels = Math.min(audioBuffer.numberOfChannels, 2);
  const frames = audioBuffer.length;
  const bytesPerSample = 2;
  const blockAlign = channels * bytesPerSample;
  const dataLength = frames * blockAlign;
  if (!Number.isSafeInteger(dataLength) || dataLength > 0xffffffff - 36) {
    throw new Error("音频过长，超出标准 WAV 容器可表示的大小。");
  }
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);
  const writeString = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index));
  };
  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, audioBuffer.sampleRate, true);
  view.setUint32(28, audioBuffer.sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, dataLength, true);
  const channelData = Array.from({ length: channels }, (_, channel) => audioBuffer.getChannelData(channel));
  let offset = 44;
  for (let frame = 0; frame < frames; frame += 1) {
    for (let channel = 0; channel < channels; channel += 1) {
      const sample = Math.max(-1, Math.min(1, channelData[channel][frame]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += bytesPerSample;
    }
  }
  return new Blob([buffer], { type: "audio/wav" });
}
