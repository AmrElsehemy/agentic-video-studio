# PokePulses makeover for Gen 2 (proposal, Dec 21 2026)

Updated the same day: the first three directions read as safe, so two bolder pitches follow them. **Vital Signs** is the recommendation.

A proposal, not yet a decision. Nothing in the show profile, writer or style guide changes until a direction is picked.

## Why Kanto feels flat

What the 150 Gen 1 drafts and the recorded numbers show:

1. **One shape for every episode.** 156 of the 158 drafts have six scenes: hook, evidence, escalation, two payoffs and a verdict. The subject-only artwork rule means the same picture sits in every scene on a dark background, so the visual never changes.
2. **One Pokédex line stretched to 30 seconds.** Most episodes take one entry and say it again in each scene. Gengar's says "nearly ten degrees" in four of its six scenes.
3. **Pokédex order.** Bulbasaur to Mew in order made the feed predictable, and the starters, which went first, got the fewest views (Bulbasaur 35, Charizard 6 by Oct 28).
4. **Generic endings.** "Would you hide, or investigate?" asks nothing a fan would argue about.
5. **What worked.** Episodes whose first line is a flat statement with a twist (Pikachu 978 views, Beedrill 962, Raichu 952, Ekans 936 by Oct 28) beat the rest by about ten times. The writer already follows that title and hook rule.

The data is thin: view counts were only recorded for #001 to #037, last on Oct 28. A fresh `npm run analytics -- link-channel pokepulses` and `fetch` would show how #038 to #151 did.

## First round: three directions

### 1. Case Files
Each episode is a question about one Pokémon, answered with three clues taken from **different games' Pokédex entries**, its type and its stats, building to a twist and a verdict fans can argue about.

- **Story:** clue, clue, clue, twist, verdict. Each clue names its game and year on screen. No fact is said twice. The twist comes from the clues contradicting each other, or from a later game changing the story.
- **Visual:** an evidence-card layout. Each clue is a card stamped with the game and year over the artwork, a clue counter runs 1/3, 2/3, 3/3, and the last scene stamps CASE CLOSED or UNSOLVED. Type and stat clues use the existing type-shift, meter and bars primitives, so layouts change from scene to scene.
- **Research:** PokéAPI already returns every game's Pokédex text (`flavor_text_entries`). Sudowoodo alone has 19 different English entries from Gold to Legends: Arceus, which is plenty for three clues that disagree.
- **Rights:** unchanged. Only the subject's artwork, and game names are text.
- **Build:** one new archetype (`case-file`), one evidence-card scene layout, and writer and critic rules: at least three games cited, no repeated fact, five to seven scenes.

### 2. The Real Thing
Each Pokémon against the real animal or object it resembles (Wooper and the axolotl, Hoothoot and owls, Qwilfish and pufferfish, Corsola and coral), with a real-science payoff.

- Bigger audience beyond Pokémon fans, but more risk. The design link is usually fan inference, so episodes must say "looks like", never "based on".
- Needs photo scenes in PokePulses (photos only exist inside Geographica's map scenes today) and a licence entry per photo, which the Geographica checks already do.
- Best as a monthly special once photo scenes exist.

### 3. Battle Lab
One battle mechanic per episode, tested with real numbers: stats, the type chart and move power.

- Strong with competitive fans and fully data-driven (bars and meters).
- Narrower audience, and opponents can only be named, never shown, which weakens head-to-heads.

## Changes for any direction
- **Order:** themed weeks instead of Pokédex order, for example "Johto's worst disguises" or "Pokémon the games keep changing their minds about".
- **Length and layout:** five to seven scenes, at least two different scene layouts per episode.
- **Endings:** a real split ("worst disguise or best-loved?"), and a one-line link to the next episode.
- **Keep:** the winning title and hook rule, the voice (marin), subject-only artwork, and the fact verifier as a hard gate.

## Bolder pitches

### A. Vital Signs (recommended)

The show is called PokePulses, so give it a pulse. Every episode is a **patient file** on a heart-rate monitor: a live trace runs across the screen, every reveal is a spike, and the twist sets off the alarm. It's one look nobody else on Shorts has, it's the show's name made visible, and it turns each Pokémon into a case the viewer wants solved.

- **The hook, in the first second:** a monitor beep over a black screen. A flat line spikes, the spike draws the Pokémon's silhouette, and the narrator says one impossible line ("This tree has a pulse."). The silhouette is the subject's own artwork, masked, so it stays within the artwork rule.
- **The recurring device:** three **scans**, each from a different game's Pokédex entry or from its type and stats, shown as monitor readouts stamped with the game and year. Normal readings keep a calm green trace, contradictions make it jump, and the twist trips a red alarm.
- **The visual change:** from a flat card on a dark background to a lab-monitor screen in the Pokémon's own colours, with scanlines, a live trace that never stops, readout panels and a vitals strip at the bottom. The artwork is still the hero, but it is framed differently in every scene.
- **The sign-off:** every episode ends with "Diagnosis" and an either/or, then "Next patient:" and a name, never artwork. That chains episodes into a run and gives the comments something to argue about.
- **The audience loop (phase 2):** the next episode's cold open shows how yesterday's comments voted ("You said: worst disguise"). That needs a small script that reads comment replies through the YouTube login the studio already uses.
- **Order:** themed wards instead of Pokédex order, for example "Ward 1: Pokémon pretending to be something else" (Sudowoodo, then others).

### B. The Johto Atlas

Johto is modelled on Japan's Kansai region (to be checked against an official source before any episode says it). The studio already has Geographica's map engine. **The Johto Atlas** puts each Gen 2 Pokémon on the real map: the zoom starts on the globe, pushes into Kansai, and the Pokémon's artwork appears where its story points, with real data underneath (rainfall for a Pokémon that hates rain, forest cover for a forest Pokémon).

- It's the only Pokémon series on YouTube that could do this, and it links the two channels.
- It's riskier: which real place a game route stands for is mostly fan inference, so episodes stay at region level and say "modelled on". It also needs map scenes switched on for PokePulses, with Natural Earth credits added to its release checks. That's about a week of studio work before the first episode.
- It works best as a monthly special inside Vital Signs rather than the whole show.

## Sample: Vital Signs, patient #185 Sudowoodo

**Title:** This Tree Has a Pulse (21 characters). The writer's title rule asks for the Pokémon's name first, so the alternative is "Sudowoodo Has a Pulse, and That's the Problem".
**Length:** about 38 seconds, six scenes, voice marin as now.
**Palette:** Sudowoodo's own colours: bark brown for the frame, leaf green for the trace, a red alarm.

| # | Time | Beat | Narration | Visual direction |
|---|---|---|---|---|
| 1 | 0.0–3.0 s | Hook | This tree has a pulse. | Black screen and one monitor beep. A flat green line crosses, spikes twice, and the spikes draw a tree-shaped silhouette, which becomes Sudowoodo's masked artwork. Readout: PATIENT #185 · CLAIMS TO BE: TREE. |
| 2 | 3.0–9.5 s | Scan 1 | Scan one, Pokémon Gold. Its body reads closer to rock than plant. | Artwork slides left and the readout panel opens: GOLD · 1999, COMPOSITION, with a two-way gauge PLANT ○ ROCK ●. The trace skips a beat when the needle lands on ROCK. |
| 3 | 9.5–17.0 s | Scan 2 | Scan two: it hates water. When it rains, it runs. And as a Rock type, water hits it twice as hard. | Rain streaks across the monitor glass. A type readout shows WATER → ROCK ×2, and the trace goes jagged. The artwork shrinks back on "runs". |
| 4 | 17.0–23.5 s | Scan 3 | Scan three, Ruby. Its arms stay green all year. In winter, that's how you catch it. | The screen cools to winter blue except the two green arms, which glow. Readout: RUBY · 2002, SEASON: WINTER, GREEN: STILL GREEN. One alarm chirp. |
| 5 | 23.5–31.0 s | Twist | Diagnosis: fake tree. But it's thriving. In Ultra Sun, older fans love it so much it has its own magazine. | The full red alarm, then a hard cut to calm. The trace turns into a steady happy rhythm and a readout pops: ULTRA SUN · 2017, FAN MAGAZINES: 1. |
| 6 | 31.0–38.0 s | Verdict | Even Legends: Arceus says it can't fool a child. Worst disguise in Johto, or the best? Next patient's hiding too. | Final stamp DIAGNOSIS: NOT A TREE. Question card WORST OR BEST DISGUISE? Bottom strip: NEXT PATIENT and a name in type only. The trace runs off screen. |

**Sources (PokéAPI `pokemon-species/185` flavor text, English):** Gold ("its composition appears to be closer to a rock than a plant"), Silver ("It hates water, so it will disappear if it starts raining"), Ruby ("the forelegs remain green throughout the year … easily identified as a fake during the winter"), Ultra Sun ("so popular with the elderly that there's a magazine devoted to this Pokémon"), Legends: Arceus ("it fails to fool even children"). Type Rock (`pokemon/185`). Release years and the Water-versus-Rock multiplier go to the fact verifier, as for every episode.

## What the studio needs for Vital Signs

| Piece | What it is | Estimate |
|---|---|---|
| Monitor frame | New scene layout: scanlines, readout panel, vitals strip, colours from the subject's palette | 1 day |
| Live trace | An ECG-style line that runs through every scene, with calm, skip, jagged and alarm states keyed to beats | 1–2 days, including render-check motion tuning |
| Spike-to-silhouette hook | Extends the existing mystery shot so the trace draws the subject's masked artwork, then reveals it | 0.5 day |
| Readout cards | Game and year stamp, two-way gauge, type readout (reuses type-shift) | 0.5 day |
| Monitor sounds | Beep, skip and alarm cues in the synthesized score | 0.5 day |
| Writer and critic rules | New `vital-signs` archetype: hook line at most 2.5 s, three scans from at least three games, no repeated fact, diagnosis plus next patient | 1 day |
| Phase 2: comment vote | Reads replies on the last episode and puts the split in the next cold open | 1 day |

About **5 working days** for the look and the writer, then a pilot ward of 10 episodes. Narration, final renders and uploads still run on your computer.
