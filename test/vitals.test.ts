import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {describe, it} from 'node:test';
import {fileURLToPath} from 'node:url';
import {compileEpisode} from '../scripts/lib/compiler.mjs';
import {audioPlan} from '../scripts/lib/audio-bed.mjs';
import {HOOK_FLAT, monitorBeats, planMonitorSoundEvents, sceneWindows, stateAt, TRACE_PERIOD, traceValue} from '../scripts/lib/vitals.mjs';
import {videoSchema} from '../src/schema';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pilot = JSON.parse(fs.readFileSync(path.join(root, 'drafts/pokepulses/sudowoodo-185.json'), 'utf8'));
const scene = (durationSeconds: number, trace: string) => ({durationSeconds, vitals: {trace}}) as {durationSeconds: number; vitals: {trace: 'calm'}};

describe('Vital Signs heartbeat', () => {
  it('stays flat at the start of the hook, then beats', () => {
    const beats = monitorBeats([scene(4, 'hook'), scene(4, 'calm')]);
    assert.ok(beats[0] >= 4 * HOOK_FLAT - 1e-9, `first beat at ${beats[0]}`);
    assert.equal(traceValue(beats, sceneWindows([scene(4, 'hook'), scene(4, 'calm')]), 0.3), 0);
  });

  it('beats at each state\u2019s pace and never inside a flat scene', () => {
    const scenes = [scene(4, 'calm'), scene(4, 'flat'), scene(4, 'alarm')];
    const beats = monitorBeats(scenes);
    assert.ok(beats.every((beat) => beat < 4 || beat >= 8));
    const alarm = beats.filter((beat) => beat >= 8);
    assert.ok(Math.abs(alarm[1] - alarm[0] - TRACE_PERIOD.alarm!) < 1e-6);
  });

  it('misses one beat in a skip scene', () => {
    const calm = monitorBeats([scene(5, 'calm')]);
    const skip = monitorBeats([scene(5, 'skip')]);
    assert.equal(skip.length, calm.length - 1);
  });

  it('is the same every time and runs on across scene changes', () => {
    const scenes = [scene(3.8, 'hook'), scene(5, 'skip'), scene(5.2, 'jagged')];
    assert.deepEqual(monitorBeats(scenes), monitorBeats(scenes));
    const windows = sceneWindows(scenes);
    assert.equal(stateAt(windows, 9), 'jagged');
  });

  it('beeps on every beat and alarms in alarm scenes', () => {
    const events = planMonitorSoundEvents([scene(4, 'calm'), scene(4, 'alarm')]);
    assert.ok(events.some((event) => event.cue === 'beep' && event.time < 4));
    assert.ok(events.filter((event) => event.time >= 4).every((event) => event.cue === 'alarm'));
  });
});

describe('Vital Signs episodes', () => {
  it('compile with the monitor and each scene\u2019s vitals', () => {
    const {manifest} = compileEpisode(pilot, {showId: 'pokepulses'});
    const parsed = videoSchema.parse(manifest);
    assert.deepEqual(parsed.monitor, {patient: '#185', claim: 'TREE'});
    assert.equal(parsed.scenes[0].vitals?.trace, 'hook');
    assert.ok(parsed.scenes.every((item) => item.vitals));
  });

  it('get monitor beeps in their sound plan', () => {
    const {manifest} = compileEpisode(pilot, {showId: 'pokepulses'});
    assert.ok(audioPlan(manifest).mapEvents.some((event: {cue: string}) => event.cue === 'beep'));
  });

  it('need a monitor before any scene has vitals', () => {
    const {monitor, ...withoutMonitor} = pilot;
    assert.ok(monitor);
    assert.throws(() => compileEpisode(withoutMonitor, {showId: 'pokepulses'}), /no monitor/);
  });

  it('need vitals on every scene once there is a monitor', () => {
    const draft = structuredClone(pilot);
    delete draft.scenes[2].vitals;
    assert.throws(() => compileEpisode(draft, {showId: 'pokepulses'}), /every scene needs vitals.*scan-rain/);
  });

  it('stay unreleased until the owner approves the pilot', () => {
    assert.equal(pilot.rights.publicReleaseApproved, false);
  });
});

describe('Vital Signs writer checks', () => {
  const research = {pokedexEntries: ['Gold', 'Silver', 'Ruby', 'Ultra Sun', 'Legends Arceus'].map((game) => ({game, text: '…'}))};
  it('accept the pilot: every stamp is a game in the research, and the scans cite different games', async () => {
    const {vitalsProblems} = await import('../scripts/lib/writer.mjs');
    assert.deepEqual(vitalsProblems(pilot, research as never), []);
  });

  it('catch a stamp that names no researched game, and two scans citing the same one', async () => {
    const {vitalsProblems} = await import('../scripts/lib/writer.mjs');
    const draft = structuredClone(pilot);
    draft.scenes[2].vitals.readout.stamp = 'GOLD';
    draft.scenes[3].vitals.readout.stamp = 'CRYSTAL';
    const problems = vitalsProblems(draft, research as never);
    assert.ok(problems.some((problem: string) => /CRYSTAL/.test(problem)));
    assert.ok(problems.some((problem: string) => /different source/.test(problem)));
  });

  it('catch a scan with no readout, so the three-source rule cannot be skipped', async () => {
    const {vitalsProblems} = await import('../scripts/lib/writer.mjs');
    const draft = structuredClone(pilot);
    delete draft.scenes[1].vitals.readout;
    delete draft.scenes[3].vitals;
    const problems = vitalsProblems(draft, research as never);
    assert.ok(problems.some((problem: string) => /scan "scan-composition" has no readout stamp/.test(problem)));
    assert.ok(problems.some((problem: string) => /scene "scan-winter" has no vitals/.test(problem)));
  });
});
