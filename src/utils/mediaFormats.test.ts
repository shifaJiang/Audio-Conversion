import { describe, expect, it } from "vitest";
import { getOutputName, parseTrackName } from "./audio";
import { identifyProtectedFormat, protectedFormatError, safeFilename } from "./mediaFormats";

describe("media format helpers", () => {
  it("recognizes protected formats by extension and the NCM signature", () => {
    expect(identifyProtectedFormat("track.kgma")).toBe("KGM");
    expect(identifyProtectedFormat("track.mflac")).toBe("MGG");
    expect(identifyProtectedFormat("renamed.mp3", Uint8Array.from([0x43, 0x54, 0x45, 0x4e, 0x46, 0x44, 0x41, 0x4d]))).toBe("NCM");
    expect(identifyProtectedFormat("track.wav")).toBeNull();
  });

  it("reports the missing authorized decryptor", () => {
    expect(protectedFormatError("NCM")).toContain("授权解密适配器");
  });

  it("cleans unsafe, reserved, and overly long output names", () => {
    expect(safeFilename("bad/name?.wav")).toBe("bad_name_.wav");
    expect(safeFilename("CON.wav")).toBe("_CON.wav");
    expect(safeFilename("...")).toBe("audio");
    expect(safeFilename(`${"a".repeat(200)}.wav`)).toHaveLength(180);
  });

  it("parses artist/title names and applies the selected output naming mode", () => {
    expect(parseTrackName("歌手 - 歌曲")).toEqual({ artist: "歌手", title: "歌曲" });
    expect(parseTrackName("未标注")).toEqual({ artist: "", title: "未标注" });
    expect(getOutputName({
      originalBaseName: "歌手 - 歌曲",
      artist: "歌手",
      title: "歌曲",
    }, "title-artist")).toBe("歌曲 - 歌手.wav");
    expect(getOutputName({
      originalBaseName: "歌手 - 歌曲",
      artist: "歌手",
      title: "歌曲",
    }, "title-artist", "mp3")).toBe("歌曲 - 歌手.mp3");
    expect(getOutputName({
      originalBaseName: "歌手 - 歌曲",
      artist: "歌手",
      title: "歌曲",
    }, "original", "flac")).toBe("歌手 - 歌曲.flac");
  });
});
