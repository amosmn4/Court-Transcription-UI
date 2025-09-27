// src/constants/audio.constants.ts
export const AUDIO_FORMATS = ['mp3', 'wav', 'aac'] as const;

// You currently export a string; leaving as-is since other code may rely on it.
// If you intended an object state, we can refactor later.
export const DEFAULT_TRANSCRIPT_STATUS = 'pending';

// ✅ New: human-friendly labels for types
export const AUDIO_TYPE_LABELS: Record<string, string> = {
  mp3: 'MP3',
  wav: 'WAV',
  aac: 'AAC',
};

// ✅ New: central config used by AudioUpload
export const AUDIO_CONFIG = {
  extensions: AUDIO_FORMATS as readonly string[],
  mimeByExt: {
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    aac: 'audio/aac',
  } as Record<string, string>,
  maxFileSizeMB: 200,
  // helpful for <input accept>
  get accept() {
    return Object.values(this.mimeByExt).join(',');
  },
};
