# Section Backgrounds — v5

What changed in this revision, and how to work with it.

## The rule

- **Home entry page** and **001_FIELD (`/explore`)** are **untouched**. They keep the
  original robot / cinematic + liquid-mist treatment exactly as designed, still
  cycling the four NASA public-domain clips.
- **002 through 007** each get a completely different background: its own rendered
  video loop, its own live interactive layer, its own ambient soundtrack, its own
  accent hue, and its own display typeface.

## The six sections

| Code | Route | Scene | Motion | Accent | Display face | Ambience |
|------|-------|-------|--------|--------|--------------|----------|
| 002 | `/playbook` | Robotic assembly line | 3 articulated arms weld a module while a gantry crane tracks overhead and crates ride a conveyor | `#ffa82e` amber | Chakra Petch | servo whirs, pneumatic hiss, metal clanks, factory drone |
| 003 | `/shortlist` | Reactor containment core | 4 counter-rotating rings, plasma filaments, hex containment field, pulsing core | `#ff2d55` magenta | Unica One | deep sub drone, plasma shimmer, geiger ticks, alarm blips |
| 004 | `/insights` | Telemetry hall | perspective data floor, 6 data columns, oscilloscope lanes, sweeping radar | `#22e0ff` cyan | Syne | data clicks, sonar ping, modem chirps, room tone |
| 005 | `/about` | Orbital array | satellite unfolds 3-segment solar wings, rotating dish, comms pulses over a planet limb | `#8cb9ff` blue | Bodoni Moda | airy pad, beacon pings, radio sweep |
| 006 | `/faq` | Circuit city | PCB traces route packets between 5 chips that wake in sequence | `#7cff4f` lime | Familjen Grotesk | arpeggiated clock pulses, bit blips, electric hum |
| 007 | `/terms` | Vault seal | 3 toothed rings engage, 8 radial bolts drive home, laser scan sweeps | `#a870ff` violet | Spectral | mechanical thunks, bolt slams, low bell |

## How a section background is layered

```
z-0   <video>            procedural mp4 loop, 1600x900, 20s, seamless
z-1   <canvas> SectionFX live WebGL layer, pointer reactive  (mix-blend: screen)
z-2   gradient scrim     keeps foreground copy readable
z-3   accent wash        section hue, screen blend
z-4   section stamp      002_PLAYBOOK etc, bottom right
z-10  main content
```

### The video loops
Rendered from pure maths by `tools/render_bg.py` (Pillow + numpy + ffmpeg).
Every scene is drawn at 2x supersample, then composited with a real 3-pass bloom,
vignette, scanline and film grain. No stock footage, no image models, no CDN.
All six are **seamless**: every animated quantity completes a whole number of
cycles across the clip, so the loop point is invisible.

### The live layer (`components/chrome/SectionFX.tsx`)
Hand-written GLSL, one fragment shader per scene, compiled at runtime on a raw
WebGL context. No external 3D library, no CDN. Every scene responds to the pointer:

- **assembly** — the tooling grid bends toward the cursor, spark motes swarm it
- **reactor** — the plasma vortex swirls around the cursor, spokes flare on press
- **telemetry** — crosshair readout, motes link to the cursor within range
- **orbital** — 3 parallax star layers push against the cursor, constellations link
- **circuit** — traces brighten near the cursor, packets accelerate on press
- **vault** — a laser scan line tracks the cursor, rings engage on press

Pointer position is smoothed (lerp 0.075) so motion feels weighty. Capped at
60fps, pauses on tab blur, and does not mount at all under
`prefers-reduced-motion`.

### The ambience (`lib/ambient.ts`)
Six seamless loops synthesized by `tools/render_audio.py` (numpy to mp3, 256 kbps).
Each is built from oscillator stacks, filtered noise and impulse events written
into a circular buffer, so the loop point is inaudible. Normalised to 0.94 peak
so they are clearly audible, soft-clipped so they never distort.

- Crossfades over 700 ms on route change.
- Volume and mute persist in `localStorage` (`txj:ambient`).
- Armed on the first pointer or key event (browsers block autoplay before a gesture).
- Silent under `prefers-reduced-motion`.
- Controlled by the floating **AmbientControl** at bottom left, which shows a live
  equaliser while playing.

The existing WebAudio interaction sounds (`lib/audio.ts` — tick, thunk, chime,
open, hover, swipe, flip, pop, warp, whoosh, success) are **unchanged** and still
fire on top of the ambience.

## Regenerating

```bash
# video loops - run SEQUENTIALLY, never in parallel (2 GB sandbox will OOM-kill ffmpeg)
python3 tools/render_bg.py --out public/video --scenes playbook --bitrate 3500k

# all six ambient loops (seconds)
python3 tools/render_audio.py --out public/audio --bitrate 256k
```

Tuning knobs live at the top of each scene function; per-section colour, typeface
and live-layer parameters are all in `lib/sections.ts`.

## Adding or changing a section

1. Add an entry to `SECTIONS` in `lib/sections.ts` (route, accent, font var, scene).
2. Add a scene function in `tools/render_bg.py` plus one in `tools/render_audio.py`.
3. Add a fragment shader under `SCENES` in `components/chrome/SectionFX.tsx`.
4. Register the font in `app/layout.tsx` and add its `[data-section="..."]` block
   in `app/globals.css`.

Nothing else needs touching. `Backdrop.tsx` yields automatically for any route
present in `SECTIONS`, so the home page and 001_FIELD stay as they are.
