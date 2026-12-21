# PokePulses makeover for Gen 2 (proposal, Dec 21 2026)

A proposal, not yet a decision. Nothing in the show profile, writer or style guide changes until a direction is picked.

## Why Kanto feels flat

What the 150 Gen 1 drafts and the recorded numbers show:

1. **One shape for every episode.** 156 of the 158 drafts have six scenes: hook, evidence, escalation, two payoffs and a verdict. The subject-only artwork rule means the same picture sits in every scene on a dark background, so the visual never changes.
2. **One Pokédex line stretched to 30 seconds.** Most episodes take one entry and say it again in each scene. Gengar's says "nearly ten degrees" in four of its six scenes.
3. **Pokédex order.** Bulbasaur to Mew in order made the feed predictable, and the starters, which went first, got the fewest views (Bulbasaur 35, Charizard 6 by Oct 28).
4. **Generic endings.** "Would you hide, or investigate?" asks nothing a fan would argue about.
5. **What worked.** Episodes whose first line is a flat statement with a twist (Pikachu 978 views, Beedrill 962, Raichu 952, Ekans 936 by Oct 28) beat the rest by about ten times. The writer already follows that title and hook rule.

The data is thin: view counts were only recorded for #001 to #037, last on Oct 28. A fresh `npm run analytics -- link-channel pokepulses` and `fetch` would show how #038 to #151 did.

## Three directions

### 1. Case Files (recommended)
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

## Sample: Case File #185 Sudowoodo (outline)

**Title:** Sudowoodo Fools No One, and the Games Admit It (46 characters)
**Question:** Is Sudowoodo a tree?
**Length:** about 35 seconds, six scenes.

| # | Beat | Narration | On screen |
|---|---|---|---|
| 1 | Hook | Sudowoodo pretends to be a tree. For over twenty years, the games keep catching it. | Artwork, CASE #185: IS IT A TREE? |
| 2 | Clue 1 | Clue one, Pokémon Gold: its body is closer to rock than to a plant. | Card GOLD · 1999 "CLOSER TO ROCK THAN PLANT", type badge ROCK |
| 3 | Clue 2 | Clue two: it hates water, and when the rain starts, it vanishes. As a Rock type, water really does hit it hard. | Card SILVER "HIDES FROM THE RAIN", type-shift WATER → ROCK ×2 |
| 4 | Clue 3 | Clue three, Ruby: its arms stay green all year. In winter, that's a dead giveaway. | Card RUBY · 2002 "GREEN ALL YEAR" over a winter-tinted background |
| 5 | Twist | And nobody minds. In Ultra Sun, older fans love it so much there's a magazine just for it. | Card ULTRA SUN · 2017 "IT HAS ITS OWN MAGAZINE" |
| 6 | Verdict | Legends: Arceus says it can't even fool children. Worst disguise in Johto, or the best-loved? | Stamp CASE CLOSED: NOT A TREE, question |

**Sources (PokéAPI `pokemon-species/185` flavor text):** Gold ("its composition appears to be closer to a rock than a plant"), Silver ("It hates water, so it will disappear if it starts raining"), Ruby ("the forelegs remain green throughout the year … easily identified as a fake during the winter"), Ultra Sun ("so popular with the elderly that there's a magazine devoted to this Pokémon"), Legends: Arceus ("it fails to fool even children"). Type Rock (`pokemon/185`). Release years and the Water-versus-Rock multiplier go to the fact verifier.
