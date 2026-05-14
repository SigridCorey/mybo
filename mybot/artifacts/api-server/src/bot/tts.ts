import { getAllAudioBase64 } from "google-tts-api";
import { writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export async function generateTTS(text: string, lang = "es"): Promise<string> {
  const filePath = join(
    tmpdir(),
    `tts_${Date.now()}_${Math.random().toString(36).slice(2)}.mp3`
  );

  const results = await getAllAudioBase64(text, { lang, slow: false });
  const buffers = results.map((r) => Buffer.from(r.base64, "base64"));
  await writeFile(filePath, Buffer.concat(buffers));

  return filePath;
}
