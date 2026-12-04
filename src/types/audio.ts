export type ConversionStatus = "pending" | "working" | "ready" | "error";

export interface AudioFileEntry {
  id: string;
  file: File;
  name: string;
  size: number;
  extension: string;
  originalBaseName: string;
  artist: string;
  title: string;
  status: ConversionStatus;
  blob: Blob | null;
  error: string;
  outputName: string;
}

export type RenameMode = "artist-title" | "title" | "title-artist" | "original";
export type OutputFormat = "auto" | "wav" | "mp3" | "flac";
