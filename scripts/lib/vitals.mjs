// The heartbeat behind a Vital Signs episode: when the trace beats, what it reads at any moment,
// and the monitor's sounds. Deterministic from the scenes, so the renderer, the sound track and
// the tests all see the same trace, and it runs on unbroken across scene changes.

/** Seconds between beats in each trace state; null means no beats. */
export const TRACE_PERIOD = {hook: 0.85, flat: null, calm: 0.85, skip: 0.85, jagged: 0.55, alarm: 0.42, steady: 0.95};
/** A `hook` scene stays flat for this share of its length, then beats twice as the silhouette is drawn. */
export const HOOK_FLAT = 0.22;

const stateOf = (scene) => scene.vitals?.trace ?? 'calm';

/** Where each scene starts and ends, in seconds from the start of the episode. */
export const sceneWindows = (scenes) => {
  let cursor = 0;
  return scenes.map((scene) => {
    const window = {start: cursor, end: cursor + scene.durationSeconds, state: stateOf(scene)};
    cursor = window.end;
    return window;
  });
};

/** The trace state at time `t`. */
export const stateAt = (windows, t) => (windows.find((window) => t >= window.start && t < window.end) ?? windows.at(-1))?.state ?? 'calm';

/**
 * Beat times for the whole episode. Each scene beats at its state's period; a `skip` scene
 * misses the beat nearest its middle; a `hook` scene beats after it has stayed flat for a moment.
 */
export const monitorBeats = (scenes) => {
  const windows = sceneWindows(scenes);
  const beats = [];
  let next = 0;
  for (const window of windows) {
    const period = TRACE_PERIOD[window.state];
    if (period === null) { next = window.end; continue; }
    if (window.state === 'hook') next = Math.max(next, window.start + (window.end - window.start) * HOOK_FLAT);
    else next = Math.max(next, window.start);
    const middle = (window.start + window.end) / 2;
    let skipped = window.state !== 'skip';
    while (next < window.end) {
      if (!skipped && next + period / 2 >= middle) { skipped = true; next += period; continue; }
      beats.push(Math.round(next * 1000) / 1000);
      next += period;
    }
  }
  return beats;
};

/** One heartbeat (P wave, QRS spike, T wave), `d` seconds after the beat. Peak 1 at the spike. */
const beatShape = (d) => 0.10 * Math.exp(-(((d + 0.20) / 0.035) ** 2)) - 0.14 * Math.exp(-(((d + 0.035) / 0.010) ** 2))
  + Math.exp(-((d / 0.013) ** 2)) - 0.28 * Math.exp(-(((d - 0.035) / 0.012) ** 2)) + 0.24 * Math.exp(-(((d - 0.24) / 0.05) ** 2));

/** The trace's height at time `t` (about -0.3 to 1), from the beats and the state at `t`. */
export const traceValue = (beats, windows, t) => {
  if (t < 0) return 0;
  let value = 0;
  for (const beat of beats) {
    const d = t - beat;
    if (d < -0.3) break;
    if (d < 0.45) value += beatShape(d);
  }
  if (stateAt(windows, t) === 'jagged') value += 0.16 * Math.sin(t * 91) * Math.sin(t * 13.7);
  return value;
};

/** Sound cues for the monitor: a beep on every beat (a two-tone alarm in `alarm` scenes) and a thump when a stamp lands. */
export const planMonitorSoundEvents = (scenes) => {
  const windows = sceneWindows(scenes);
  const events = monitorBeats(scenes).map((time, index) => ({time, index, cue: stateAt(windows, time) === 'alarm' ? 'alarm' : 'beep', energy: 1}));
  scenes.forEach((scene, index) => {
    if (scene.vitals?.stamp) events.push({time: windows[index].start + STAMP_AT * scene.durationSeconds, index: events.length, cue: 'impact', energy: 1});
  });
  return events.sort((a, b) => a.time - b.time);
};

/** Where in its scene a stamp lands, as a share of the scene. */
export const STAMP_AT = 0.06;
