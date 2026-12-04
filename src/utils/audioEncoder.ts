import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  Conversion,
  FlacOutputFormat,
  Input,
  Mp3OutputFormat,
  Output,
} from "mediabunny";

type EncodedFormat = "mp3" | "flac";

const encoderRegistrations = new Map<EncodedFormat, Promise<void>>();

function registerEncoder(format: EncodedFormat): Promise<void> {
  const existing = encoderRegistrations.get(format);
  if (existing) return existing;

  const registration = format === "mp3"
    ? import("@mediabunny/mp3-encoder").then(({ registerMp3Encoder }) => registerMp3Encoder())
    : import("@mediabunny/flac-encoder").then(({ registerFlacEncoder }) => registerFlacEncoder());

  encoderRegistrations.set(format, registration);
  void registration.catch(() => encoderRegistrations.delete(format));
  return registration;
}

export async function encodeAudio(wav: Blob, format: EncodedFormat): Promise<Blob> {
  await registerEncoder(format);

  const input = new Input({ source: new BlobSource(wav), formats: ALL_FORMATS });
  const target = new BufferTarget();
  const output = new Output({
    format: format === "mp3" ? new Mp3OutputFormat() : new FlacOutputFormat(),
    target,
  });
  const conversion = await Conversion.init({ input, output });
  await conversion.execute();

  const buffer = target.buffer;
  if (!buffer?.byteLength) throw new Error(`${format.toUpperCase()} 编码器未生成有效音频数据。`);

  return new Blob([buffer], { type: format === "mp3" ? "audio/mpeg" : "audio/flac" });
}
