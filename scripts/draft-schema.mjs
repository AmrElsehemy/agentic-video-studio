import {z} from 'zod';
import {archSpecSchema} from './diagram-arch-schema.mjs';
import {diagramSpecSchema} from './diagram-schema.mjs';
import {archetypes} from './archetypes.mjs';
import {primitiveSchema} from './primitive-schema.mjs';
import {monitorSchema, vitalsSchema} from './vitals-schema.mjs';
import {SCORE_NAMES} from './lib/score.mjs';
import {fontsSchema, wordmarkSchema} from './show-schema.mjs';
import {relatedSchema, subjectSchema, upgradeLegacySubject} from './subject-schema.mjs';
import {idSchema, paletteSchema, pitchLine, rightsSchema, sceneText, sourcesSchema, TARGET_EMOTIONS, VOICE_PROVIDERS, voiceSettings} from './episode-fields.mjs';
// Any archetype defined in archetypes/<name>.json.
const storyPattern = z.string().regex(/^[a-z0-9-]+$/, 'Expected a lowercase archetype name, e.g. "mystery"').superRefine((name, context) => {
  if (!Object.hasOwn(archetypes, name)) context.addIssue({code: 'custom', message: `Unknown story archetype "${name}". Supported: ${Object.keys(archetypes).join(', ')}`});
});

// Drafts with the old Pokémon-only subject (index, evolutions) are upgraded on read.
export const episodeDraftSchema = z.preprocess(upgradeLegacySubject, z.object({
  id: idSchema,
  title: z.string().min(1).max(120),
  storyPattern,
  numberRelevant: z.boolean().default(false),
  premise: pitchLine,
  audiencePromise: pitchLine,
  openLoop: pitchLine,
  payoff: pitchLine,
  targetEmotion: z.enum(TARGET_EMOTIONS).default('surprise'),
  engagementQuestion: pitchLine,
  targetSecondsBetweenVisualChanges: z.number().positive().max(1.5).optional(),
  // Overrides for the show profile's identity and branding (shows/<id>.json).
  show: z.object({
    id: idSchema.optional(),
    name: z.string().min(1).optional(),
    handle: z.string().startsWith('@').optional(),
    wordmark: wordmarkSchema.optional(),
    fonts: fontsSchema.optional(),
  }).optional(),
  subject: subjectSchema,
  // Other subjects the episode shows: evolutions, forms, rivals. The first is the before/after partner.
  related: z.array(relatedSchema).max(3).optional(),
  palette: paletteSchema.optional(),
  // An architecture diagram that builds up across the episode (#120): what exists; scenes' diagram primitives say what appears when.
  // An existing architecture picture replayed as is (theme "architecture"), or a spec laid out for the episode.
  diagram: z.union([archSpecSchema, diagramSpecSchema]).optional(),
  // 9:16 for Shorts (the default), or 16:9 for architecture walkthroughs and long-form.
  format: z.enum(['vertical', 'landscape']).optional(),
  // A palette named in the show profile's paletteVariants, e.g. "light" (#92).
  paletteVariant: z.string().regex(/^[a-z0-9-]+$/).optional(),
  // How the episode opens and ends. Opening 'bleed': the first scene's picture fills the frame, then settles into its card.
  // Ending 'loop': the last 0.4 seconds fade into the first frame, so a Short that replays does so seamlessly.
  coast: z.enum(['fine', 'natural-earth']).optional(),
  framing: z.object({opening: z.enum(['card', 'bleed']).optional(), ending: z.enum(['cut', 'loop']).optional(), depth: z.enum(['flat', 'tilt']).optional()}).strict().optional(),
  // The music the episode gets (scripts/lib/score.mjs): a mood, with a stereo score arranged for its scenes. Absent keeps the show's loop.
  score: z.enum(SCORE_NAMES).optional(),
  // How a map episode is projected: "auto" (the default) picks one from where the subject sits (src/video/geo/projections.ts).
  projection: z.enum(['auto', 'mercator', 'equal-earth', 'albers', 'azimuthal']).optional(),
  // The episode this one retells with a different palette, so the two can be compared (#92).
  twinOf: idSchema.optional(),
  // Vital Signs (PokePulses Gen 2): every scene is drawn on a heart-rate monitor; scenes say what the trace and readouts do.
  monitor: monitorSchema.optional(),
  musicVolume: z.number().min(0).max(1).optional(),
  voice: z.object({
    // An episode can be read by another provider than its show's (#102), e.g. to try ElevenLabs on new episodes.
    provider: z.enum(VOICE_PROVIDERS).optional(),
    model: voiceSettings.model.optional(),
    // An OpenAI voice name or an ElevenLabs voice id; checked against the provider when compiled.
    voice: z.string().min(1).optional(),
    speed: voiceSettings.speed.optional(),
    instructions: voiceSettings.instructions.optional(),
  }).optional(),
  rights: rightsSchema,
  scenes: z.array(z.object({
    id: idSchema,
    // Optional beat from the archetype; untagged scenes are placed in order.
    beat: z.string().regex(/^[a-z0-9-]+$/).optional(),
    ...sceneText,
    beatEverySeconds: z.number().positive().max(1.5).optional(),
    // A semantic visual (counter, meter, ...) chosen by the Visual Director; the beat's shot is the fallback.
    primitive: primitiveSchema.optional(),
    // How the scene arrives: 'wipe', 'zoom' or 'flash' (default: the usual fade). Ignored on the first scene and across a continuing map.
    transition: z.enum(['wipe', 'zoom', 'flash']).optional(),
    // The monitor's trace, readout, stamp and weather for this scene (only with `monitor`).
    vitals: vitalsSchema.optional(),
  })).min(3).max(12),
  sources: sourcesSchema,
}));
