# Reference: "kinetic colour" talking-head reel (real-estate agent, southern Maine)

I analysed this on 2026-12-09 from a video the owner uploaded (`hossainshourove_ssspin.io`).

It is a 29 s vertical reel: one presenter talking straight to camera across 5 shots, with no B-roll. Almost every
spoken word appears on screen as kinetic type:
- small thin italic "connector" words;
- one or two huge heavy "hero" words in a different bright colour each beat;
- most of the type sits between the background and the presenter (person matte).

Small photo cards, checklist pills and a 3D check button explain the story. There is no music: the voice carries
everything.

The images in this folder:
- `overview.jpg`: 16 frames across the whole reel.
- `sheet-0-3s.jpg`, `sheet-3-6s.jpg`: 10 fps.
- `sheet2`–`sheet7.jpg`: 8 fps, about 3.75 s each from 6.4 s on.
- Close-ups of each move: `silhouette-flash-open`, `whip-cut`, `defocus-cut`, `check-pop-and-light-leak`,
  `line-to-card`, `whip-out`.
- `keyframes.jpg`: four full-res frames.

## Specs
| | |
|---|---|
| Size / fps | 720×1280 (9:16), 30 fps. We build at 1080×1920 |
| Length | 28.9 s; it ends on the last word with no end card |
| Loudness | −13.3 LUFS integrated, LRA 1.6 LU: very compressed, loud and close voice |
| Music | **None.** The separated instrumental stem is about −31 LUFS: room tone plus a few effects |
| Shots | 5 shots of the presenter, cut at 3.2, 13.6, 22.2 and 26.5 s. Each shot slowly pushes in (about 1.00 → 1.08) |
| Grade | Clean, bright, natural daylight, slightly warm, high-key interiors. No vignette, grain or LUT look |

## Shot list and text (word times from the transcript)
| Time | Shot | Text on screen (**HERO** = big heavy word, *italic* = thin connector) |
|---|---|---|
| 0.0–3.2 | Outside, the front porch of the condo, full body, slow push | Frames 1–3: **the presenter filled solid white** (silhouette flash), then *We were* → **getting** (neon yellow, chest) → **ready** (neon purple, top, behind the head) → *to list this* → **CONDO** (neon yellow caps) → *and we* **never** (flat red, top, then a white **strike-through slash** draws across it) → **had to** (white with a soft glow) |
| 3.2 | Whip cut | 4–6 frames of horizontal motion blur; the text smears with the picture |
| 3.2–13.6 | Kitchen, knees-up | **A UNIT** (a gradient across the letters, indigo → amber) + *nearby* + a **photo card** of the unit; **listed** (indigo-violet, top); *went under* **contract** (maroon, top) + a contract-signing card top right; *with* **multiple** (neon purple) *offers*; *and* **sold** (neon green) *fast*; **I knew** (red-orange) with connectors swapping in one slot (*listing → agent → of that → unit*); *and he had a* **BUYER** (neon green caps); *who* **missed** (crimson, top) *out*; *so* **I PICKED** (neon yellow) *up*; *the* **phone** (indigo, top) |
| 13.6 | Defocus cut | Blur out for about 4 frames, cut, then blur in |
| 13.6–22.2 | Living room with fireplace | **I GOT** (blue gradient) *that*; **AGENT** (deep indigo, top) + an **avatar card** (blue tile with a black person silhouette); *and her* **BUYER** (blue glow) *through our unit*; *and* **we went** (charcoal, top); *under* **contract** (**one colour per letter**) *before*; *ever hitting the* **MARKET** (crimson caps, top); then **checklist pills** "✖ no showings", "✖ no open houses"; then a **3D green check button** flies in from the left and pushes the pills out ("just done") |
| 22.2 | Light-leak cut | A warm orange-pink leak sweeps in, 1–2 frames of full cream (#FFF3DC), then the new shot |
| 22.2–26.5 | Outside, the side of the house, wide | *that's* **not luck** (two-tone per letter: indigo and olive); *that's what* **9 years** (neon purple, the number **rolls 6 → 8 → 9**) *of relationships*; *in southern* **MAINE** (green with purple letters, top) *looks like*: **a thin white vertical line grows, then opens sideways into a card** of the city skyline |
| 26.5 | Whip cut | Horizontal smear |
| 26.5–28.9 | Porch, walking toward the camera | *If you are* **thinking** (navy and gold per letter); *about* **selling** (purple, top); **Let's talk** (small white bold, chest). It ends there |

## Text system: what makes it look like this
1. **Two zones, alternating.**
   - The **top zone** is 12–20 % from the top: a hero word sits behind the head, so the hair and head cut into its
     lower half.
   - The **chest zone** is 45–60 % from the top: a hero word across the torso.
   - Usually one zone is active per beat and the other holds the previous hero, so there are **at most 2 hero
     words on screen**.
   - Hero words in both zones sit **behind the presenter** (matte in front). Connectors float beside the body in
     open space so they always read cleanly.
2. **Hero word.**
   - Font: a very heavy grotesk with tight tracking, mixed case: lowercase for verbs ("ready", "sold"), caps for
     nouns ("CONDO", "BUYER", "MARKET", "MAINE"). Closest free font: **Inter Tight Black 900**, at −4 % tracking
     and 0.85 line-height.
   - Size: about 120–190 px cap height at 1080 wide, up to about 85 % of the frame width.
3. **Connector words**: a thin italic grotesk (**Inter Tight Light Italic 300**), white, about 38–46 px at 1080,
   with a faint dark shadow.
   - They sit just above or below the hero, often **scattered with wide gaps** ("went      under",
     "ever   hitting   the").
   - Each appears exactly on its spoken word. Later words **swap into the same slot** (the old one blurs out as
     the new one blurs in).
4. **A new colour every beat.** No brand palette; each hero word picks the colour that fits its meaning.

   | Look | Hex | Glow? | Used for |
   |---|---|---|---|
   | Neon yellow | #FBFD18 | yes, strong | getting, CONDO, I PICKED |
   | Neon purple | #CD1FFC / #8706CA | yes | ready, multiple, 9 years, selling |
   | Neon green | #20BA0D / #2BBF18 | yes | sold, BUYER (positive words) |
   | Electric blue | #4F87FD | yes, soft | I GOT, BUYER |
   | Flat red | #FE181A | no | never (negation) |
   | Crimson / maroon | #A8142E / #5A0727 | no | missed, MARKET, contract |
   | Deep indigo | #321468 / #2D2ADD | no | AGENT, listed, phone |
   | Charcoal | #3A3A3A | no | we went |
   | White | #FFFFFF | soft white glow | had to, Let's talk |

   - **Neon colours get a glow**: a tight 4–6 px layer plus a wide 25–35 px layer in the same colour at 60–70 %.
   - **Deep colours stay flat**, with only a faint drop shadow.
   - **Multicolour words** are used for the punch words: either **one colour per letter**, picked from {#2D2ADD,
     #B5E61D, #E8E01A, #2BBF18, #8706CA} ("contract", "thinking", "not luck"), or a **horizontal gradient
     across the letters** (indigo #3B1C8C → amber #E8A33C, "A UNIT").
5. **Animation**
   - **In**: blur 18 → 0 px, scale 1.08 → 1.0 and opacity 0 → 1 over about 4 frames, landing on the word's
     start time. Neon glow blooms in with it.
   - **Out**: a sideways motion-blur slide (about 60–90 px) plus a fade over 3–4 frames, or a blur-up dissolve.
     Never a plain cut-off.
   - **Hold**: the hero stays until the next hero takes its zone, usually 1–2.5 s. Connectors change with every
     word.
   - **Negation**: a white slash strikes through left to right over 5 frames, slightly angled (−4°).
   - **Numbers**: the digit rolls through 2–3 wrong values (6 → 8 → 9) over about 8 frames before it settles.

## Graphic elements
- **Photo card**
  - A rounded rectangle (radius about 14 px) about 38–42 % of the frame wide, with a **white dashed border**
    (dash about 10 px, 3 px stroke), beside or below the chest. Straight, not tilted.
  - Entrance: 1 frame of solid white card, then the photo scales 0.9 → 1.0 with a spring. Exit: blur and fade.
  - Variant: a **line-to-card** reveal. A thin white vertical line grows from the centre (4 frames), opens sideways
    into a white card (3 frames), then the photo cuts in.
- **Avatar card**: the same dashed card holding a flat blue (#5B8CFF) tile with a black person-silhouette icon.
  Use it for "the agent", "the buyer" or any person we don't show.
- **Checklist pills**
  - Dark glass pills (rgba(35,35,35,0.78), radius 10, a subtle top highlight), each with a red #E53935 square
    "✖" icon and white bold text (about 34 px at 1080).
  - One drops in per spoken item, stacking downward at chest height.
- **3D check button**
  - A rounded-square neon-green (#3EE01A) button with a white tick, inner bevel and drop shadow, about 15 % of the
    frame wide.
  - It flies in from the left edge with a slight spin and overshoot, and the pills slide off to the right with
    motion blur. It means "done", "solved", "yes".

## Transitions and opening
- **Silhouette flash hook**: frames 1–3 fill the presenter's matte with solid white over the real background, then
  frame 4 shows the real picture. It reads as a "pop" before the first word.
- **Whip cut**: 4–6 frames of horizontal directional blur (out of A, into B) with the text smearing along.
- **Defocus cut**: shot A blurs to about 20 px over 4 frames, cut, then shot B un-blurs over 4 frames.
- **Light-leak flash**: a warm orange-to-pink leak washes across (4 frames), then 1–2 frames of cream #FFF3DC, then
  cut.
- **No transition** inside a shot. The slow push-in carries the energy; text changes are the "cuts".

## Sound
- Voice only, loud and close: about −13 LUFS, heavily compressed (LRA under 2).
- Quiet effects under it:
  - a tick or pop on the silhouette flash;
  - a soft whoosh into each whip (about 0.3 s before the cut);
  - small pops on card, pill and check-button entrances;
  - an airy whoosh on the light leak.
- No music bed. If a platform needs one, use a very low (−28 LUFS) minimal pulse, never a song.

## How to build it here (Remotion)
- **Person matte**: the MediaPipe selfie-multiclass segmenter to a VP9-alpha webm (the same pipeline as
  `src/nye/NyePromo.tsx`; the script is kept in the scratchpad as `seg.py`). Layers, bottom to top:
  1. the shot (with a slow push);
  2. top-zone and chest-zone hero words;
  3. the matted presenter (same push);
  4. connectors, cards, pills and the button.
- **Word times**: the sherpa-onnx Parakeet transcript (`scripts/reels/transcribe.py`) gives word-level start
  times. Hero words land on their word's start; connectors appear on each of their words.
- **Data shape**: one row per beat:
  `{word, zone: "top" | "chest", color | gradient | perLetter[], glow, caps, strike?, roll?: [6, 8, 9], connectorsBefore[], connectorsAfter[]}`.
  Choose the hero from the stressed word of each phrase (nouns, numbers, verbs of result).
- **Fonts**: `public/fonts/InterTight900.woff2` (hero) and `public/fonts/InterTight300Italic.woff2` (connectors).
- Reuse the `exitStyle` blur smear and the transition approach (`transStyle`) from `NyePromo.tsx`. The whip is a
  CSS horizontal motion blur: several copies offset in x at falling opacity, or an SVG `feGaussianBlur stdDeviation="40 0"`.
