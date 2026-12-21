import React, {useMemo} from 'react';
import {Img, interpolate, spring} from 'remotion';
import {loadFont as loadJetBrainsMono} from '@remotion/google-fonts/JetBrainsMono';
import {REVEAL_AT} from '../../../scripts/lib/reveals.mjs';
import {HOOK_FLAT, monitorBeats, sceneWindows, STAMP_AT, stateAt, traceValue} from '../../../scripts/lib/vitals.mjs';
import type {ReadoutTone} from '../../../scripts/vitals-schema.mjs';
import type {VideoManifest, VideoScene} from '../../schema';
import {bodyFont, displayFont} from '../typography';
import {Wordmark} from '../wordmark';
import {WordCaption} from '../WordCaption';

// Vital Signs (PokePulses Gen 2): every scene is a patient file on a heart-rate monitor. A live
// trace runs under everything and carries on across scene changes; readouts, stamps and weather
// come from each scene's `vitals`. Only the subject's own artwork is drawn.

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const W = 1080;
const H = 1920;
/** Pixels of trace per second: the strip shows the last ~2.6 seconds. */
const SPEED = 420;
const ALERT = '#ff4646';
const COLD = '#78b4ff';
const WARN = '#d6a63e';
/** The hook reveals the coloured artwork with one cut where the render check expects it (the mystery shot's reveal). */
const HOOK_REVEAL = REVEAL_AT.mystery;

let monoFamily: string | undefined;
const mono = () => (monoFamily ??= `${loadJetBrainsMono('normal', {weights: ['700'], subsets: ['latin']}).fontFamily}, monospace`);

type Props = {scene: VideoScene; manifest: VideoManifest; sceneIndex: number; frame: number; fps: number; durationInFrames: number};

export const MonitorScene: React.FC<Props> = ({scene, manifest, sceneIndex, frame, fps, durationInFrames}) => {
  const monitor = manifest.monitor!;
  const vitals = scene.vitals ?? {trace: 'calm' as const};
  const {beats, windows} = useMemo(() => ({beats: monitorBeats(manifest.scenes), windows: sceneWindows(manifest.scenes)}), [manifest.scenes]);
  const start = windows[sceneIndex].start;
  const seconds = frame / fps;
  const t = start + seconds;
  const state = stateAt(windows, t);
  const trace = manifest.palette.primary;
  const tone = (value: ReadoutTone) => ({ink: manifest.palette.ink, good: trace, warn: WARN, alert: ALERT, cold: COLD})[value];
  const hook = vitals.trace === 'hook';
  const last = sceneIndex === manifest.scenes.length - 1;
  const font = mono();

  return <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: manifest.palette.background, color: manifest.palette.ink, fontFamily: bodyFont}}>
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <defs>
        {/* The artwork's shape, filled with the trace colour: the hook's silhouette. */}
        <filter id="vitals-silhouette" colorInterpolationFilters="sRGB"><feFlood floodColor={trace} /><feComposite in2="SourceAlpha" operator="in" /></filter>
        {/* Only the clearly green pixels of the artwork, for the winter scene's "still green" parts. */}
        <filter id="vitals-green" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -2 3 -1.2 0 0" /><feComposite in2="SourceAlpha" operator="in" /></filter>
      </defs>
    </svg>
    <Grid colour={trace} />
    {vitals.weather === 'winter' ? <div style={{position: 'absolute', inset: 0, background: '#284682', opacity: .35 * interpolate(seconds, [0.2, 0.8], [0, 1], clamp)}} /> : null}

    <div style={{position: 'absolute', top: 58, left: 58, right: 58, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 30}}>
      <Wordmark show={manifest.show} accent={trace} style={{fontSize: 44, letterSpacing: 4}} />
      <div style={{fontFamily: font, fontSize: 26, textAlign: 'right', lineHeight: 1.35}}>
        <div style={{opacity: .6}}>PATIENT {monitor.patient}</div>
        <div>{manifest.subject.name.toUpperCase()}</div>
      </div>
    </div>

    {scene.role !== 'interaction' ? <Headline text={scene.headline} seconds={seconds} delay={hook ? durationInFrames / fps * .3 : .1} /> : null}
    {hook ? <Hook manifest={manifest} seconds={seconds} duration={durationInFrames / fps} trace={trace} font={font} /> : <Patient scene={scene} manifest={manifest} seconds={seconds} frame={frame} />}
    {vitals.weather === 'rain' ? <Rain t={t} seconds={seconds} /> : null}

    {vitals.readout ? <Readout readout={vitals.readout} seconds={seconds} duration={durationInFrames / fps} colour={vitals.trace === 'alarm' ? ALERT : vitals.weather === 'rain' ? COLD : trace} tone={tone} font={font} /> : null}
    {scene.role === 'interaction' ? <Question text={scene.headline} seconds={seconds} duration={durationInFrames / fps} trace={trace} /> : null}
    {vitals.stamp ? <Stamp stamp={vitals.stamp} seconds={seconds - STAMP_AT * durationInFrames / fps} /> : null}

    <Trace beats={beats} windows={windows} t={t} y={hook ? 1340 : 1570} amplitude={hook ? 250 : 115} colour={state === 'alarm' ? ALERT : trace} />
    {last && vitals.next ? <div style={{position: 'absolute', left: 0, right: 0, top: 1660, textAlign: 'center', fontFamily: font, fontSize: 34, color: WARN, opacity: interpolate(seconds, [durationInFrames / fps - 2.2, durationInFrames / fps - 1.8], [0, 1], clamp)}}>NEXT PATIENT: {vitals.next}</div> : null}
    {state === 'alarm' ? <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 22px ${ALERT}`, opacity: .55 + .4 * Math.sin(t * Math.PI * 2 * 1.25)}} /> : null}

    <div style={{position: 'absolute', left: 58, right: 58, bottom: 72, zIndex: 30}}>
      {scene.words?.length
        ? <WordCaption words={scene.words} seconds={seconds} fps={fps} accent={trace} />
        : <div style={{fontFamily: displayFont, fontSize: 54, lineHeight: .92, textTransform: 'uppercase', maxWidth: 900}}>{scene.caption}</div>}
    </div>
    <Scanlines />
  </div>;
};

/** The scene's headline under the header: what the scan found, in the show's display font. */
const Headline: React.FC<{text: string; seconds: number; delay: number}> = ({text, seconds, delay}) => {
  const enter = interpolate(seconds, [delay, delay + .3], [0, 1], clamp);
  return <div style={{position: 'absolute', left: 58, right: 58, top: 175, fontFamily: displayFont, fontSize: text.length > 18 ? 84 : 104, lineHeight: .9, opacity: enter, transform: `translateY(${(1 - enter) * -20}px)`, zIndex: 25}}>{text}</div>;
};

const Grid: React.FC<{colour: string}> = ({colour}) => <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: .16}}>
  <defs><pattern id="vitals-grid" width={60} height={60} patternUnits="userSpaceOnUse"><path d="M 60 0 L 0 0 0 60" fill="none" stroke={colour} strokeWidth={1} /></pattern></defs>
  <rect width={W} height={H} fill="url(#vitals-grid)" />
</svg>;

const Scanlines: React.FC = () => <>
  <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.16) 0 2px, transparent 2px 4px)', pointerEvents: 'none'}} />
  <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.62) 100%)', pointerEvents: 'none'}} />
</>;

/** The live trace: everything the monitor recorded in the last few seconds, newest at the right. */
const Trace: React.FC<{beats: number[]; windows: ReturnType<typeof sceneWindows>; t: number; y: number; amplitude: number; colour: string}> = ({beats, windows, t, y, amplitude, colour}) => {
  const points: string[] = [];
  for (let x = 0; x <= W; x += 4) points.push(`${x},${(y - traceValue(beats, windows, t - (W - x) / SPEED) * amplitude).toFixed(1)}`);
  const head = points.at(-1)!.split(',');
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, zIndex: 20}}>
    <polyline points={points.join(' ')} fill="none" stroke={colour} strokeWidth={14} strokeLinejoin="round" opacity={.35} style={{filter: 'blur(8px)'}} />
    <polyline points={points.join(' ')} fill="none" stroke={colour} strokeWidth={6} strokeLinejoin="round" />
    <polyline points={points.join(' ')} fill="none" stroke="#f2fff0" strokeWidth={2.5} strokeLinejoin="round" />
    <circle cx={Number(head[0])} cy={Number(head[1])} r={10} fill="#ffffff" />
  </svg>;
};

/** The hook: a flat line, a silhouette drawn by the first beats, then the real artwork, and the subject's claim. */
const Hook: React.FC<{manifest: VideoManifest; seconds: number; duration: number; trace: string; font: string}> = ({manifest, seconds, duration, trace, font}) => {
  const src = manifest.subject.artworkUrl!;
  const flatUntil = duration * HOOK_FLAT;
  // One clean cut from silhouette to artwork, on the frame the render check expects.
  const revealed = Math.round(seconds * 30) >= Math.round(duration * 30 * HOOK_REVEAL);
  const silhouette = revealed ? 0 : interpolate(seconds, [flatUntil, flatUntil + .5], [0, .6], clamp);
  const colour = revealed ? 1 : 0;
  const claim = interpolate(seconds, [duration * .3, duration * .3 + .3], [0, 1], clamp);
  const art = {position: 'absolute' as const, left: 180, top: 440, width: 720, height: 720, objectFit: 'contain' as const};
  return <>
    <Img src={src} style={{...art, opacity: silhouette, filter: `url(#vitals-silhouette) drop-shadow(0 0 28px ${trace})`}} />
    <Img src={src} style={{...art, opacity: colour, filter: 'drop-shadow(0 34px 38px rgba(0,0,0,.5))'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', opacity: claim}}>
      <div style={{fontFamily: font, fontSize: 34, padding: '8px 22px', borderRadius: 12, border: `3px solid ${trace}`, color: trace}}>CLAIMS TO BE: {manifest.monitor!.claim}</div>
    </div>
  </>;
};

/** The patient after the hook: the artwork, bobbing gently, shrinking from the rain and cold in winter. */
const Patient: React.FC<{scene: VideoScene; manifest: VideoManifest; seconds: number; frame: number}> = ({scene, manifest, seconds, frame}) => {
  const src = manifest.subject.artworkUrl!;
  const enter = spring({frame, fps: 30, config: {damping: 16, stiffness: 140}});
  const shrink = scene.vitals?.weather === 'rain' ? interpolate(seconds, [scene.durationSeconds * .35, scene.durationSeconds * .35 + .5], [1, .82], clamp) : 1;
  const size = 580 * shrink;
  const style = {position: 'absolute' as const, left: (W - size) / 2, top: 380 + (580 - size) / 2 + Math.sin(frame / 14) * 8, width: size, height: size, objectFit: 'contain' as const, opacity: enter};
  if (scene.vitals?.weather === 'winter') return <>
    <Img src={src} style={{...style, filter: 'grayscale(1) brightness(.8) sepia(.3) hue-rotate(180deg) saturate(2.2)'}} />
    <Img src={src} style={{...style, filter: 'url(#vitals-green) drop-shadow(0 0 18px #6ee25c)'}} />
  </>;
  return <Img src={src} style={{...style, filter: 'drop-shadow(0 34px 38px rgba(0,0,0,.5))'}} />;
};

/** Rain streaks across the monitor glass, the same every render. */
const Rain: React.FC<{t: number; seconds: number}> = ({t, seconds}) => {
  const fade = interpolate(seconds, [0, .5], [0, 1], clamp);
  const drops = Array.from({length: 120}, (_, i) => {
    const x0 = (i * 97.31) % (W + 200) - 200;
    const y0 = (i * 211.7) % H;
    const speed = 900 + (i * 53) % 600;
    const length = 40 + (i * 17) % 50;
    const y = ((y0 + speed * t) % (H + 200)) - 100;
    const x = x0 + y * .25;
    return <line key={i} x1={x} y1={y} x2={x + length * .25} y2={y + length} stroke="#96c8ff" strokeWidth={3} opacity={.45 * fade} />;
  });
  return <svg width={W} height={H} style={{position: 'absolute', inset: 0, zIndex: 15}}>{drops}</svg>;
};

type ReadoutData = NonNullable<NonNullable<VideoScene['vitals']>['readout']>;

/** The scan's readout panel: the source stamp, a title, up to three lines and an optional two-way gauge. */
const Readout: React.FC<{readout: ReadoutData; seconds: number; duration: number; colour: string; tone: (value: ReadoutTone) => string; font: string}> = ({readout, seconds, duration, colour, tone, font}) => {
  const enter = interpolate(seconds, [.2, .55], [0, 1], {...clamp, easing: (x) => 1 - (1 - x) ** 3});
  const lineAt = (index: number) => duration * (.22 + index * .2);
  return <div style={{position: 'absolute', left: 70, right: 70, top: 1000 + (1 - enter) * 60, height: 430, opacity: enter, borderRadius: 26, border: `4px solid ${colour}`, background: 'rgba(12,26,20,.9)', zIndex: 18}}>
    <div style={{position: 'absolute', left: 30, top: -26, padding: '6px 20px', borderRadius: 10, background: colour, color: '#0a1410', fontFamily: font, fontSize: 32}}>{readout.stamp}</div>
    <div style={{position: 'absolute', left: 40, top: 48, fontFamily: font, fontSize: 28, opacity: .6}}>{readout.title}</div>
    <div style={{position: 'absolute', left: 40, right: 40, top: 100}}>
      {readout.lines.map((line, index) => {
        const show = interpolate(seconds, [lineAt(index), lineAt(index) + .3], [0, 1], clamp);
        return <div key={index} style={{fontFamily: displayFont, fontSize: readout.lines.length > 1 ? 74 : 104, lineHeight: 1.02, color: tone(line.tone), opacity: show, transform: `translateX(${(1 - show) * 30}px)`}}>{line.text}</div>;
      })}
    </div>
    {readout.gauge ? <Gauge gauge={readout.gauge} seconds={seconds} duration={duration} colour={colour} font={font} /> : null}
  </div>;
};

const Gauge: React.FC<{gauge: NonNullable<ReadoutData['gauge']>; seconds: number; duration: number; colour: string; font: string}> = ({gauge, seconds, duration, colour, font}) => {
  const swing = interpolate(seconds, [duration * .4, duration * .4 + 1.1], [0, 1], {...clamp, easing: (x) => 1 + 2.6 * (x - 1) ** 3 + 1.6 * (x - 1) ** 2});
  const at = .5 + (gauge.to - .5) * swing;
  return <div style={{position: 'absolute', left: 60, right: 60, top: 250}}>
    <div style={{position: 'relative', height: 24, borderRadius: 12, background: 'rgba(255,255,255,.12)'}}>
      <div style={{position: 'absolute', left: `${at * 100}%`, top: -50, transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderTop: `40px solid ${colour}`}} />
      <div style={{position: 'absolute', left: `${at * 100}%`, top: -6, transform: 'translateX(-50%)', width: 36, height: 36, borderRadius: 18, background: '#f2fff0'}} />
    </div>
    <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 26, fontFamily: font, fontSize: 34}}><span>{gauge.left}</span><span>{gauge.right}</span></div>
  </div>;
};

/** The verdict's question card, over the bottom of the readout. */
const Question: React.FC<{text: string; seconds: number; duration: number; trace: string}> = ({text, seconds, duration, trace}) => {
  const enter = interpolate(seconds, [duration * .4, duration * .4 + .35], [0, 1], clamp);
  return <div style={{position: 'absolute', left: 90, right: 90, top: 1240, minHeight: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '10px 30px', borderRadius: 24, border: `4px solid ${trace}`, background: 'rgba(24,48,36,.96)', fontFamily: displayFont, fontSize: 70, lineHeight: .95, opacity: enter, transform: `scale(${.9 + .1 * enter})`, zIndex: 19}}>{text}</div>;
};

/** A rubber stamp landing across the artwork with a small overshoot. */
const Stamp: React.FC<{stamp: {small: string; big: string}; seconds: number}> = ({stamp, seconds}) => {
  if (seconds < 0) return null;
  // Lands over about a third of a second with a small overshoot, so no single frame pops.
  const land = interpolate(seconds, [0, .4], [0, 1], {...clamp, easing: (x) => 1 + 1.7 * (x - 1) ** 3 + .7 * (x - 1) ** 2});
  return <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', zIndex: 22, opacity: interpolate(seconds, [0, .3], [0, 1], clamp)}}>
    <div style={{transform: `rotate(-8deg) scale(${1.25 - .25 * land})`, padding: '14px 46px', borderRadius: 18, border: `10px solid ${ALERT}`, background: 'rgba(24,8,8,.85)', color: ALERT, textAlign: 'center'}}>
      <div style={{fontFamily: displayFont, fontSize: 46, letterSpacing: 6}}>{stamp.small}</div>
      <div style={{fontFamily: displayFont, fontSize: 112, lineHeight: .9}}>{stamp.big}</div>
    </div>
  </div>;
};
