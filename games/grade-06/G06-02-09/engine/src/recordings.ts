// MASAL: kaynak oyunun ses kayıtları (mp3) lisans dışıdır ve pakette yoktur. Bütün sesler foley.ts / score.ts içinde
// Web Audio ile üretilir; bu sınıf yalnız çağrı yüzeyini korur.
export type FieldSound = 'bell' | 'pearl' | 'lamp' | 'stream' | 'bird'
export class Recordings {
  readonly ready: Promise<void> = Promise.resolve()
  constructor(_out: AudioNode) {}
  field(_name: FieldSound): AudioBuffer | undefined { return undefined }
  touch(..._a: unknown[]) {}
  play(..._a: unknown[]) {}
}
