// Vital Signs (PokePulses Gen 2): an episode drawn as a patient file on a heart-rate monitor.
// `monitor` on the episode switches every scene to the monitor layout; each scene's `vitals`
// says what the trace does and which readout, stamp or weather it shows. Shared by the draft
// schema, the compiler and the renderer's manifest schema.
import {z} from 'zod';

/** What the trace does during a scene. `hook` starts flat, then beats; `skip` misses one beat mid-scene. */
export const TRACE_STATES = ['hook', 'flat', 'calm', 'skip', 'jagged', 'alarm', 'steady'];
/** Colours a readout line can take: plain ink, the trace's own colour, a warning, an alarm, or cold blue. */
export const READOUT_TONES = ['ink', 'good', 'warn', 'alert', 'cold'];

const short = (max) => z.string().min(1).max(max);

export const monitorSchema = z.object({
  /** Shown as "PATIENT <patient>"; usually the subject's identifier. */
  patient: short(12),
  /** What the subject claims or seems to be, shown on the hook ("CLAIMS TO BE: TREE"). */
  claim: short(24),
}).strict();

export const vitalsSchema = z.object({
  trace: z.enum(TRACE_STATES).default('calm'),
  readout: z.object({
    /** The source stamp, e.g. "GOLD · 1999". */
    stamp: short(28),
    title: short(28),
    lines: z.array(z.object({text: short(26), tone: z.enum(READOUT_TONES).default('ink')}).strict()).max(3).default([]),
    /** A two-way gauge whose needle swings from the middle to `to` (0 = left, 1 = right). */
    gauge: z.object({left: short(12), right: short(12), to: z.number().min(0).max(1)}).strict().optional(),
  }).strict().optional(),
  /** A rubber stamp across the artwork, e.g. {small: "DIAGNOSIS", big: "NOT A TREE"}. */
  stamp: z.object({small: short(16), big: short(18)}).strict().optional(),
  weather: z.enum(['rain', 'winter']).optional(),
  /** "NEXT PATIENT: <next>" on the last scene: a name in type only, never artwork. */
  next: short(24).optional(),
}).strict();
