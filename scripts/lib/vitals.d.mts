import type {TraceState} from '../vitals-schema.mjs';

type VitalsScene = {durationSeconds: number; vitals?: {trace?: TraceState; stamp?: unknown}};
export type TraceWindow = {start: number; end: number; state: TraceState};
export declare const TRACE_PERIOD: Record<TraceState, number | null>;
export declare const HOOK_FLAT: number;
export declare const STAMP_AT: number;
export declare const sceneWindows: (scenes: VitalsScene[]) => TraceWindow[];
export declare const stateAt: (windows: TraceWindow[], t: number) => TraceState;
export declare const monitorBeats: (scenes: VitalsScene[]) => number[];
export declare const traceValue: (beats: number[], windows: TraceWindow[], t: number) => number;
export declare const planMonitorSoundEvents: (scenes: VitalsScene[]) => {time: number; index: number; cue: 'beep' | 'alarm' | 'impact'; energy: number}[];
