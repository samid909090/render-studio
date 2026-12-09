# hissa2-brake — GitHub render-studio bundle

**Project:** `hissa2-brake` — Kahani "Driver ki tez sair aur achanak brake", HISSA 2
(Hissa 1 `hissa1_baithna.mp4` local render se tayyar aur deliver ho chuka hai — use mat chhedna.)

## render.json / manifest (bundle ke root me hai)

```json
{"audio_url":"","chunks":8,"fps":20,"project":"hissa2-brake","title":"Tez Sair Aur Achanak Brake","total_frames":200}
```

- **Frames:** 200 (0–199), **fps 20**, **resolution 720×1280** (canvas `#c` fixed size)
- **Chunks:** 8 × 25 frames (workflow ke parallel runners)
- **Audio:** `audio_url` khaali hai — mix project ke andar shipped hai:
  `audio/mix.ogg.b64` (base64 Opus, single-line, island-car wali proven route).
  `engine/finish.sh` khud decode karke loudnorm (−14 LUFS) karke mux karega.

## Expected release asset

- Release tag: `render-hissa2-brake-<run_number>`
- Asset naam: **`Tez-Sair-Aur-Achanak-Brake.mp4`** (finish.sh title se banata hai) + `qa_sheet.jpg`
- Final duration: exactly 10.000s (200 frames @20fps + 10s mix, `-shortest`)

## Dispatch (main agent ke liye — browser route)

1. Is folder (`hissa2-brake/`) ke contents ko repo ke `projects/hissa2-brake/` me rakho
   (`web/`, `audio/`, `render.json` wahan informational hai).
2. Bundle wale `render.json` ko repo ROOT ke `render.json` par rakho
   (standing rule: staging se pehle maujooda `render.json` overwrite tabhi jab koi
   doosra upload in-flight na ho).
3. Push/dispatch `Render` workflow (`.github/workflows/render.yml`) — plan job
   render.json padhega, 8 chunk jobs chalenge, finish job release banayega.
4. **Upload completeness gate:** repo ke `projects/hissa2-brake/` ki file list ko
   is README ke neeche wali list se diff karke verify karna — khaas taur par
   `web/assets/man_p2.glb` (50MB) aur tree GLBs (29MB + 40MB).
5. Run ka final status + release asset isi session me read-back karna (koi detached watcher nahi).

## Page contract (engine ke hisaab se verify ho chuka)

- `web/index.html`: `<canvas id="c" width="720" height="1280">`, `window.ready`,
  `window.renderFrame(f)`, `window.err` — sab maujood.
- Local proof: isi bundle ko `engine/render.mjs` wale exact contract par
  (http serve + ready wait + renderFrame + canvas toDataURL) test kiya gaya —
  frames 60 (under-car), 126 (brake + skid mark), 170 (relief) sahi render hue.
- Saari assets self-contained hain `web/` ke andar (koi `../` reference nahi):
  three.js lib `web/lib/` me bundled hai (workflow ka CDN fallback zaroori nahi).

## Scene (10s, 20fps)

| Time | Shot |
|---|---|
| 0–1.5s | Exterior tracking, tez acceleration (~9.5 m/s), FOV kick 40→47 |
| 1.5–4.2s | **UNDER-CAR** camera (underbody, ghumte pahiye, sadak neeche se guzarti, halki dhul) |
| 4.15–5.5s | Driver window close-up — line 2 bolta hai (jaw harkat ke saath) |
| 5.6–7.3s | **BRAKE**: screech, nose-dive, dhul (dust particles), sadak par skid marks bante hue, gaadi rukti hai |
| 7.3–10s | Relief: driver sir peeche headrest par, kandhe dheele, slow push-in |

## Sound design notes (mix isi bundle me ready hai — `audio/mix.ogg.b64`)

Source file: `~/workspace/topic-animation/audio/mix2.wav` (48kHz mono, 10.000s),
generator: `~/workspace/topic-animation/gen_audio.py`. **Sab awaazein synthesized hain,
koi asal recording nahi** (README of project me pehle se disclosed).

- **Engine:** RPM curve se harmonic synth — 0s par ~1500 se chadh kar ~4350 cruise,
  bolne ke waqt (4.15s) halka dip, brake (5.6–7.3s) par gir kar ~860 idle, aakhir tak idle.
  Pitch hamesha gaadi ki speed profile se bandhi hai.
- **Voice line 2:** "सामने देखो!" — **4.15s** par shuru, duration **1.34s**.
  Voice: **Piper TTS (local, open-source), `hi_IN-rohan-medium`** (male Hindi).
  (Online routes fail hue the: edge-tts proxy par websocket fail, gTTS 429 — isliye local Piper.)
- **Brake screech:** 5.6s se ~6.9s tak sweeping resonator noise (1250→800Hz).
- **Dhul/hawa ka shor:** tez hisse me halka wind noise; brake par 5.6–7.6s dust swell.
- **Final mix:** finish.sh loudnorm I=−14 / TP=−1.5 karega (mix pehle se balanced hai).

Agar frames ke baad mix dobara banana pade to `gen_audio.py` dobara chalana —
timings upar wali hi rahengi.

## File list (completeness gate ke liye)

```
render.json
README.md
audio/mix.ogg.b64
web/index.html
web/lib/three.module.js
web/lib/addons/loaders/GLTFLoader.js
web/lib/addons/loaders/RGBELoader.js
web/lib/addons/utils/BufferGeometryUtils.js   (+ baaki vendor loaders/utils)
web/assets/man_p2.glb                          (driver morph bake, 67 keys)
web/assets/cs/sky.hdr
web/assets/cs/asphalt_diff.jpg / asphalt_nor.jpg / asphalt_rough.jpg
web/assets/cs/car/generic_sedan.glb            (CC-BY-4.0, Márcio Meireles)
web/assets/dl/rectangular_paving/rectangular_paving_diff_1k.jpg
web/assets/dl/{brick_wall_001,painted_plaster_wall,rustic_stone_wall,clay_roof_tiles,grey_roof_tiles}/*_1k.jpg
web/assets/trees/island_tree_01/island_tree_01_light.glb
web/assets/trees/tree_small_02/tree_small_02_light.glb
web/assets/ph/grass_ground_Diffuse.jpg / grass_ground_nor_gl.jpg
```

## Licenses

Car GLB CC-BY-4.0 (Márcio Meireles, Sketchfab) · Character MPFB/MakeHuman CC0 ·
Textures/HDRI/trees Poly Haven CC0 · three.js MIT · Piper voice open data.
