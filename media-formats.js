(function attachAudioMediaFormats(root) {
  const protectedExtensions = Object.freeze({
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

  function extensionOf(filename) {
    const leaf = String(filename).split(/[\\/]/).pop() || "";
    const separator = leaf.lastIndexOf(".");
    return separator > 0 ? leaf.slice(separator + 1).toLowerCase() : "";
  }

  function startsWithBytes(bytes, signature) {
    if (!bytes || bytes.length < signature.length) return false;
    return signature.every((byte, index) => bytes[index] === byte);
  }

  function identifyProtectedFormat(filename, bytes) {
    if (startsWithBytes(bytes, ncmSignature)) return "NCM";
    return protectedExtensions[extensionOf(filename)] || null;
  }

  function protectedFormatError(format) {
    const descriptions = {
      NCM: "NCM 容器可能包含平台加密内容；当前没有可用的授权解密适配器。",
      KGM: "KGM/KGMA 容器可能包含平台加密内容；当前没有可用的授权解密适配器。",
      MGG: "MGG/MFLAC 容器可能包含平台加密内容；当前没有可用的授权解密适配器。",
    };
    return descriptions[format] || "此受保护格式没有可用的授权解密适配器。";
  }

  function safeFilename(filename) {
    let result = String(filename)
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

  const api = Object.freeze({
    identifyProtectedFormat,
    protectedFormatError,
    safeFilename,
  });

  root.AudioMediaFormats = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(globalThis);
