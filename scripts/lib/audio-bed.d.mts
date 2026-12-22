import type {Monitor, Vitals} from '../vitals-schema.mjs';

/** A Vital Signs episode (monitor set) also plans heartbeat beeps and alarms from each scene's vitals. */
type AudioManifest = {scenes: {id: string; durationSeconds: number; vitals?: Vitals}[]; audio: {bed?: {bpm: number; notes: number[]}}; monitor?: Monitor};
export declare const audioPlan: (manifest: AudioManifest) => {duration: number; sceneWindows: {start: number; end: number; energy: number}[]; soundEvents: {sceneId: string; index: number; time: number; cue: string; energy: number}[]; mapEvents: {time: number; index: number; cue: string; energy?: number}[]};
export declare const writeAudioBed: (options: {root: string; episodeId: string; manifest: AudioManifest; log?: (line: string) => void}) => {musicOutput: string; sfxOutput: string; duration: number};
