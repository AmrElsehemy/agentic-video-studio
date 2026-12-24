import type {z} from 'zod';

export type TraceState = 'hook' | 'flat' | 'calm' | 'skip' | 'jagged' | 'alarm' | 'steady';
export type ReadoutTone = 'ink' | 'good' | 'warn' | 'alert' | 'cold';
export type Monitor = {patient: string; claim: string};
export type Vitals = {
  trace: TraceState;
  readout?: {stamp: string; title: string; lines: {text: string; tone: ReadoutTone}[]; gauge?: {left: string; right: string; to: number}};
  stamp?: {small: string; big: string};
  weather?: 'rain' | 'winter';
  next?: string;
};
export declare const TRACE_STATES: TraceState[];
export declare const READOUT_TONES: ReadoutTone[];
export declare const monitorSchema: z.ZodType<Monitor>;
export declare const vitalsSchema: z.ZodType<Vitals>;
