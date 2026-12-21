// The music bed and sound effects for an episode (scripts/generate-audio.mjs
// for the compiled manifest; render props for the manifest a render uses, whose
// scenes narration timing may have lengthened). Beats run from the first frame
// at the show's tempo, and each scene change gets its cue at the scene's start.
import fs from 'node:fs';
import path from 'node:path';
import {planMapSoundEvents, planSoundEvents, sceneEnergy} from './sound-design.mjs';
import {renderBed} from './score.mjs';
import {planMonitorSoundEvents} from './vitals.mjs';

const rate = 44100;

const writeMonoWav = (samples, output, targetPeak) => {
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  const gain = peak > 0 ? targetPeak / peak : 1;
  const dataSize = samples.length * 2;
  const wav = Buffer.alloc(44 + dataSize);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    const value = Math.max(-1, Math.min(1, samples[i] * gain));
    wav.writeInt16LE(Math.round(value * 32767), 44 + i * 2);
  }
  fs.mkdirSync(path.dirname(output), {recursive: true});
  fs.writeFileSync(output, wav);
  return {sourcePeak: peak, gain};
};

/** A 16-bit stereo WAV, scaled so its loudest sample reaches `targetPeak`. */
const writeStereoWav = (left, right, output, targetPeak) => {
  let peak = 0;
  for (let i = 0; i < left.length; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  const gain = peak > 0 ? targetPeak / peak : 1;
  const dataSize = left.length * 4;
  const wav = Buffer.alloc(44 + dataSize);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 4, 28);
  wav.writeUInt16LE(4, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < left.length; i++) {
    wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i] * gain)) * 32767), 44 + i * 4);
    wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i] * gain)) * 32767), 46 + i * 4);
  }
  fs.mkdirSync(path.dirname(output), {recursive: true});
  fs.writeFileSync(output, wav);
  return {sourcePeak: peak, gain};
};

/** The episode's length and where its scenes and sound cues fall, from its scenes' lengths. */
export const audioPlan = (manifest) => {
  const duration = manifest.scenes.reduce((sum, scene) => sum + scene.durationSeconds, 0);
  const sceneWindows = [];
  let sceneCursor = 0;
  for (const scene of manifest.scenes) {
    sceneWindows.push({start: sceneCursor, end: sceneCursor + scene.durationSeconds, energy: sceneEnergy(scene)});
    sceneCursor += scene.durationSeconds;
  }
  // A Vital Signs episode (manifest.monitor) beeps with its heart-rate monitor on top of the scene cues.
  const monitorEvents = manifest.monitor ? planMonitorSoundEvents(manifest.scenes) : [];
  return {duration, sceneWindows, soundEvents: planSoundEvents(manifest.scenes), mapEvents: [...planMapSoundEvents(manifest.scenes), ...monitorEvents]};
};

/**
 * Write public/generated/<id>-bed.wav and <id>-sfx.wav for `manifest`, as long
 * as its scenes. Pass the manifest the render will use, so cues land on its
 * scene changes.
 */
export const writeAudioBed = ({root, episodeId, manifest, speech, log = console.log}) => {
  const {bpm, notes} = manifest.audio.bed ?? {bpm: 126, notes: [110, 130.81, 146.83, 164.81, 146.83, 130.81, 98, 130.81]};
  const beatSeconds = 60 / bpm;
  const {duration, sceneWindows, soundEvents: sceneEvents, mapEvents} = audioPlan(manifest);
  const soundEvents = [...sceneEvents, ...mapEvents];
  const sampleCount = Math.ceil(duration * rate);
  const scored = Boolean(manifest.audio.bed?.score);

  const cueSample = (event, time, i) => {
    const delta = time - event.time;
    if (delta < 0) return 0;
    if (event.cue === 'impact' && delta < 0.36) {
      const frequency = Math.max(42, 120 - delta * 230);
      return Math.sin(2 * Math.PI * frequency * delta) * Math.exp(-delta * 10) * 0.9;
    }
    if (event.cue === 'whoosh' && delta < 0.30) {
      const envelope = Math.sin(Math.PI * (delta / 0.30));
      const noise = Math.sin(i * 12.9898 + event.index * 31.7) * 0.72 + Math.sin(i * 0.217 + event.index * 7.1) * 0.28;
      return noise * envelope * 0.52;
    }
    if (event.cue === 'riser' && delta < 0.52) {
      const progress = delta / 0.52;
      const frequency = 180 + 980 * progress * progress;
      return Math.sin(2 * Math.PI * frequency * delta) * Math.sin(Math.PI * progress) * 0.52;
    }
    if (event.cue === 'reveal' && delta < 0.48) {
      const low = Math.sin(2 * Math.PI * Math.max(48, 138 - delta * 190) * delta) * Math.exp(-delta * 8) * 0.76;
      const sparkle = Math.sin(2 * Math.PI * 920 * delta) * Math.exp(-delta * 6.5) * 0.26;
      return low + sparkle;
    }
    if (event.cue === 'chime' && delta < 0.65) {
      const fundamental = Math.sin(2 * Math.PI * 660 * delta);
      const overtone = Math.sin(2 * Math.PI * 990 * delta) * 0.45;
      return (fundamental + overtone) * Math.exp(-delta * 5.5) * 0.42;
    }
    // Map cues (planMapSoundEvents): short, soft and bright, so they sit on top of the music without a fight.
    const gain = event.energy ?? 1;
    const hiss = (frequencyShift) => Math.sin(i * (12.9898 + frequencyShift) + event.index * 31.7) * 0.7 + Math.sin(i * (0.217 + frequencyShift / 40) + event.index * 7.1) * 0.3;
    if (event.cue === 'pop' && delta < 0.22) {
      const attack = 1 - Math.exp(-delta * 700);
      return (Math.sin(2 * Math.PI * 880 * delta) * 0.5 + Math.sin(2 * Math.PI * 1760 * delta) * 0.16 * Math.exp(-delta * 40)) * attack * Math.exp(-delta * 24) * gain;
    }
    if (event.cue === 'swell' && delta < 0.8) {
      const progress = delta / 0.75;
      const envelope = progress < 0.6 ? (progress / 0.6) ** 2 : Math.exp(-(progress - 0.6) * 9);
      // The phase is the integral of the gliding frequency (300 → 560 Hz), so the glide has no clicks.
      const phase = 2 * Math.PI * (300 * delta + (260 * delta * delta) / (2 * 0.75));
      const body = (Math.sin(phase) + Math.sin(phase * 1.5) * 0.5 + Math.sin(phase * 2) * 0.25) * envelope * 0.26;
      const sparkle = delta > 0.42 ? Math.sin(2 * Math.PI * 1318.5 * delta) * Math.exp(-(delta - 0.42) * 13) * 0.2 : 0;
      return (body + sparkle) * gain;
    }
    if (event.cue === 'trace' && delta < 0.9) {
      const progress = delta / 0.9;
      return (hiss(progress * 2.5) * Math.sin(Math.PI * progress) ** 2 * 0.3 + Math.sin(2 * Math.PI * (700 + 500 * progress) * delta) * Math.sin(Math.PI * progress) * 0.08) * gain;
    }
    if (event.cue === 'sweep' && delta < 0.5) {
      const progress = delta / 0.5;
      return (hiss(progress * 4) * Math.sin(Math.PI * progress) ** 1.6 * 0.42 + Math.sin(2 * Math.PI * (160 + 120 * progress) * delta) * Math.sin(Math.PI * progress) * 0.12) * gain;
    }
    // Monitor cues (Vital Signs): a short sine beep on each heartbeat, and a two-tone alarm.
    if (event.cue === 'beep' && delta < 0.11) return Math.sin(2 * Math.PI * 1000 * delta) * Math.min(1, delta / 0.004) * Math.exp(-delta * 28) * 0.32;
    if (event.cue === 'alarm' && delta < 0.24) return Math.sin(2 * Math.PI * (delta < 0.12 ? 1250 : 950) * delta) * Math.min(1, delta / 0.004) * Math.exp(-(delta % 0.12) * 18) * 0.34;
    if (event.cue === 'tick' && delta < 0.08) return Math.sin(2 * Math.PI * 2000 * delta) * Math.exp(-delta * 90) * 0.4 * gain;
    if (event.cue === 'travel' && delta < 0.14) return (Math.sin(2 * Math.PI * 1400 * delta) * 0.28 + Math.sin(2 * Math.PI * 2800 * delta) * 0.08) * Math.exp(-delta * 55) * gain;
    if (event.cue === 'rise' && delta < 0.8) {
      let sum = 0;
      [523.25, 659.25, 783.99].forEach((note, step) => {
        const local = delta - step * 0.13;
        if (local >= 0) sum += (Math.sin(2 * Math.PI * note * local) + Math.sin(2 * Math.PI * note * 2 * local) * 0.25) * Math.exp(-local * 7) * 0.3;
      });
      return sum * gain;
    }
    return 0;
  };

  const musicSamples = new Float32Array(sampleCount);
  const sfxSamples = new Float32Array(sampleCount);
  // A scored episode (audio.bed.score) gets the stereo score and ambience of scripts/lib/score.mjs, ducked under the narration.
  const scoredBed = scored ? renderBed({manifest, speech, episodeId}) : undefined;

  for (let i = 0; i < sampleCount; i++) {
    const time = i / rate;
    if (scoredBed) {
      sfxSamples[i] = soundEvents.reduce((sum, event) => sum + cueSample(event, time, i), 0);
      continue;
    }
    const beatIndex = Math.floor(time / beatSeconds);
    const beatPhase = (time % beatSeconds) / beatSeconds;
    const eighthPhase = (time % (beatSeconds / 2)) / (beatSeconds / 2);
    const frequency = notes[beatIndex % notes.length];
    const activeScene = sceneWindows.find((window) => time >= window.start && time < window.end);
    const energy = activeScene?.energy ?? 1;

    // A compact electro-pop bed: bass, octave arp, kick, backbeat and hats.
    const bass = Math.sin(2 * Math.PI * frequency * time) * 0.18;
    const arpGate = Math.exp(-eighthPhase * 6.5);
    const arpFrequency = frequency * (beatIndex % 2 === 0 ? 2 : 3);
    const arp = Math.sin(2 * Math.PI * arpFrequency * time) * arpGate * 0.12;
    const pad = (Math.sin(2 * Math.PI * frequency * 0.5 * time) + Math.sin(2 * Math.PI * frequency * 0.75 * time) * 0.6) * 0.055;
    const kick = Math.sin(2 * Math.PI * (66 - beatPhase * 34) * time) * Math.exp(-beatPhase * 16) * 0.34;
    const backbeat = beatIndex % 2 === 1 ? Math.sin(i * 1.971 + beatIndex * 17.3) * Math.exp(-beatPhase * 34) * 0.12 : 0;
    const hat = Math.sin(i * 7.113) * Math.exp(-eighthPhase * 38) * 0.055;
    const pulse = 0.78 + 0.22 * Math.sin(Math.PI * beatPhase);
    const fade = Math.max(0, Math.min(1, time / 0.32, (duration - time) / 0.52));
    musicSamples[i] = ((bass + arp + pad) * pulse + kick + backbeat + hat) * energy * fade;

    // SFX intentionally stay outside the music fade and normalization.
    sfxSamples[i] = soundEvents.reduce((sum, event) => sum + cueSample(event, time, i), 0);
  }

  const musicOutput = path.join(root, 'public', 'generated', `${episodeId}-bed.wav`);
  const sfxOutput = path.join(root, 'public', 'generated', `${episodeId}-sfx.wav`);
  const musicStats = scoredBed ? writeStereoWav(scoredBed.left, scoredBed.right, musicOutput, 0.92) : writeMonoWav(musicSamples, musicOutput, 0.92);
  const sfxStats = writeMonoWav(sfxSamples, sfxOutput, 0.98);

  log(`✓ music bed: ${path.relative(root, musicOutput)} (${duration.toFixed(1)}s, ${scored ? `${manifest.audio.bed.score} score` : `${bpm} bpm`}, gain ${musicStats.gain.toFixed(2)}x)`);
  log(`✓ sound effects: ${path.relative(root, sfxOutput)} (${soundEvents.length} cues, gain ${sfxStats.gain.toFixed(2)}x)`);
  return {musicOutput, sfxOutput, duration};
};
