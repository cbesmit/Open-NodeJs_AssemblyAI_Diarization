import { AssemblyAI } from "assemblyai";
import fs from "node:fs";
import "dotenv/config";

const client = new AssemblyAI({
  apiKey: process.env.ASSEMBLYAI_API_KEY,
});

function formatTime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h.toString().padStart(2, "0")}:` +
         `${m.toString().padStart(2, "0")}:` +
         `${s.toString().padStart(2, "0")}`;
}

async function main() {
  try {
    console.log("Enviando audio a AssemblyAI, esto puede tardar (2h de audio)…");

    const transcript = await client.transcripts.transcribe({
      // archivo local; el SDK lo sube por ti :contentReference[oaicite:1]{index=1}
      audio: "./reunion_audio.m4a",
      speaker_labels: true,    // activa diarización :contentReference[oaicite:2]{index=2}
      language_code: "es",     // español (puedes omitir para auto)
      punctuate: true,
      format_text: true,
    });

    if (transcript.status === "error") {
      console.error("Error en la transcripción:", transcript.error);
      process.exit(1);
    }

    if (!transcript.utterances || transcript.utterances.length === 0) {
      console.error("No se recibieron utterances con diarización.");
      process.exit(1);
    }

    const lines = [];

    for (const utt of transcript.utterances) {
      const ts = formatTime(utt.start); // ms → HH:MM:SS :contentReference[oaicite:3]{index=3}
      // utt.speaker viene como "A", "B", etc.
      const persona = `Persona ${utt.speaker}`;
      lines.push(`[${ts}] ${persona}: ${utt.text}`);
    }

    const outputFile = "reunion_audio_diarizado.txt";
    fs.writeFileSync(outputFile, lines.join("\n"), "utf8");

    console.log(`Listo. Archivo generado: ${outputFile}`);
  } catch (err) {
    console.error("Error general:", err);
    process.exit(1);
  }
}

main();
