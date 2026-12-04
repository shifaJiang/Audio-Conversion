const protectedExtensions: Readonly<Record<string, string>> = Object.freeze({
  ncm: "NCM",
  kgm: "KGM",
  kgma: "KGM",
  kwm: "KGM",
  kgg: "KGM",
  mgg: "MGG",
  mflac: "MGG",
});

const ncmSignature = [0x43, 0x54, 0x45, 0x4e, 0x46, 0x44, 0x41, 0x4d];
const reservedWindowsNames = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

export function identifyProtectedFormat(filename: string, bytes?: Uint8Array): string | null {
  if (bytes && bytes.length >= ncmSignature.length && ncmSignature.every((byte, index) => bytes[index] === byte)) {
    return "NCM";
  }
  const leaf = filename.split(/[\\/]/).pop() || "";
  const dot = leaf.lastIndexOf(".");
  const extension = dot > 0 ? leaf.slice(dot + 1).toLowerCase() : "";
  return protectedExtensions[extension] || null;
}

export function protectedFormatError(format: string): string {
  const descriptions: Record<string, string> = {
    NCM: "NCM 容器可能包含平台加密内容；当前没有可用的授权解密适配器。",
    KGM: "KGM/KGMA 容器可能包含平台加密内容；当前没有可用的授权解密适配器。",
    MGG: "MGG/MFLAC 容器可能包含平台加密内容；当前没有可用的授权解密适配器。",
  };
  return descriptions[format] || "此受保护格式没有可用的授权解密适配器。";
}

export function safeFilename(filename: string): string {
  let result = filename
    .replace(/[<>:"/\\|?*\u0000-\u001F\u007F]/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/g, "");

  if (!result || result === "." || result === "..") result = "audio";
  const separator = result.lastIndexOf(".");
  const stem = (separator > 0 ? result.slice(0, separator) : result).split(".")[0];
  if (reservedWindowsNames.test(stem)) result = `_${result}`;

  if (result.length > 180) {
    const extensionIndex = result.lastIndexOf(".");
    const extension = extensionIndex > 0 ? result.slice(extensionIndex) : "";
    const base = extensionIndex > 0 ? result.slice(0, extensionIndex) : result;
    result = `${base.slice(0, Math.max(1, 180 - extension.length))}${extension}`;
  }
  return result || "audio";
}
