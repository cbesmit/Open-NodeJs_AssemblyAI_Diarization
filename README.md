# Transcription AssemblyAI

Script en Node.js que envía un archivo de audio a AssemblyAI, espera la transcripción con diarización de hablantes y genera un archivo de texto con las intervenciones etiquetadas por persona y marca de tiempo.

## Requisitos

- Node.js 18+ y npm.
- Cuenta de AssemblyAI con una API Key válida.
- `ffmpeg` (opcional) para convertir video a audio o recomprimirlo.

## Configuración

1. Clona o descarga este repositorio y abre la carpeta del proyecto.
2. Instala dependencias:
   ```bash
   npm install
   ```
3. Crea el archivo `.env` con tu token:
   ```bash
   echo 'ASSEMBLYAI_API_KEY="tu_api_key"' > .env
   ```
4. Copia o genera el archivo `reunion_audio.m4a` en la raíz del proyecto. El SDK acepta cualquier formato soportado por AssemblyAI, pero el script espera ese nombre.

## Uso

1. Ejecuta el script:
   ```bash
   node transcribir_reunion.js
   ```
2. El programa subirá el audio a AssemblyAI, esperará a que finalice la transcripción y creará `reunion_audio_diarizado.txt` con líneas tipo:
   ```
   [00:05:22] Persona A: Texto dicho por el hablante
   [00:05:28] Persona B: Respuesta del siguiente hablante
   ```

Si algo falla, revisa la consola: se imprime el error devuelto por la API (por ejemplo falta de saldo, formato no soportado, etc.).

## Convertir un video a audio (ffmpeg)

Si tienes el video original y necesitas extraer el audio para transcribirlo, usa:

```bash
ffmpeg -i "2025-12-01 12-59-57.mkv" -vn -acodec aac -b:a 96k reunion.m4a
```

- `-vn` elimina la pista de video.
- `-acodec aac` codifica en AAC, compatible con AssemblyAI.
- `-b:a 96k` define el bitrate (96 kbps). Ajusta este valor si necesitas más o menos calidad.
- El archivo resultante (`reunion.m4a`) puede renombrarse a `reunion_audio.m4a` o actualiza la ruta en `transcribir_reunion.js`.

## Reducir el tamaño del audio

Para acelerar la subida o cumplir con límites de almacenamiento, puedes recomprimir `reunion.m4a` a menor bitrate o sample rate. Por ejemplo:

```bash
ffmpeg -i reunion.m4a -ac 1 -ar 16000 -b:a 64k reunion_audio.m4a
```

- `-ac 1` fuerza audio mono (suficiente para transcripción y reduce a la mitad el tamaño frente a stereo).
- `-ar 16000` baja la frecuencia de muestreo a 16 kHz, que sigue siendo válida para voz.
- `-b:a 64k` baja el bitrate a 64 kbps.

Ajusta los parámetros según tus necesidades; lo importante es mantener un formato compatible (AAC, MP3, WAV, etc.).

## Notas adicionales

- Cambia la ruta del audio en `transcribir_reunion.js` si decides guardar el archivo con otro nombre.
- El script habilita `speaker_labels` para obtener diarización; si tu plan no incluye esta función, desactívala.
- Para audios muy largos considera dividirlos en varias partes o usar webhooks para evitar esperas prolongadas.

