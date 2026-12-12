# spike-full — package notes (staged 2026-12-12)

Spike POORI film V1, 60.23s vertical, 1807 frames @30fps native 720x1280.
Plain three.js WEB scene: stock `.github/workflows/render.yml` +
`engine/render.mjs` drive it. NO new workflow needed.
Browser uploads only (trick line rule); GitHub connector mat use karna.

## Manifest
`render-spike-full.json` (repo root mirror + bundle ke andar):
{"chunks":24,"fps":30,"project":"spike-full","run":"1",
 "title":"Spike Full Film V1","total_frames":1807}
Upload time par parent isko root `render.json` par copy kare
(browser editor, sabse aakhir me). Root render.json staging me
NAHI chhua gaya.
Audio: `audio/mix.ogg` + `audio/mix.ogg.b64` (original poori voice +
beat-mel SFX, 60.233s, -14.1 LUFS); engine/finish.sh .b64 decode
karke mux karta hai, loudnorm -14. Manifest me audio_url khaali rakho.

## Contents (projects/spike-full/, 40 files, ~93 MB, har file <25 MB)
Exact list: `FILE_LIST.txt` (upload completeness gate ke liye isi se diff karo).
- `web/index.html` — poora scene (renderFrame(f) f=0..1806, 32 shots,
  window.ready). Canvas native 720x1280. S01-S07 demo-v10 scene,
  S08-S32 naye shots (checkpoint crash, taxi pahiya gag, raat drill/
  spike reveal, office/crowd/balcony, counter 0->1->2->30, safety
  montage, speeding, taxi late-brake near-miss, spike chest, tailgate
  doori, yellow light, phone ignore 10-and-2, seat-back outro).
- `web/lib/` — three.module.js + addons (GLTF/RGBE loaders,
  BufferGeometryUtils). CDN par nirbhar nahi.
- `web/assets/` — sirf jo scene load karta hai: generic_sedan.glb
  (licensed sedan), sky.hdr, 2 Poly Haven CC0 tree GLB,
  shrub_02/shrub_03 asal model, tex2k/ me 2k PBR diffuse+normal
  (plaster/brick/stonewall/clayroof/greyroof/grass/paving/asphalt).
- `audio/mix.ogg(.b64)` — original voice + SFX exact beat par
  (takkar 3.27s, seeti, brake, belt click, pahiya crash, drill,
  counter flip, airbag, horn, phone buzz).
- `render-spike-full.json`, `PACKAGE_NOTES.md`, `FILE_LIST.txt`.

## Camera fix (Abid order 2026-12-12)
Beat-punch / fov pumping HATAYA — camera smooth continuous keyframe
ease har shot me, nachna nahi. Impact shake sirf takkar/brake pal
par (f98, f267, f340, f486, f1322, f1452, f1596), smooth decay.

## Finish chain (parent, browser se)
1. `projects/spike-full/` ko repo me browser web-UI se upload karo
   (structure waisa hi). UPLOAD COMPLETENESS GATE: repo folder ki
   file list `FILE_LIST.txt` se diff karo, match hue bina dispatch
   nahi. ~93 MB hai — folder-by-folder upload karna pad sakta hai.
2. Manifest root `render.json` par copy karo (browser editor).
   Push par render.yml trigger: plan -> 24 chunk (~75 frame/chunk)
   -> finish (30fps, loudnorm -14, QA) -> release
   `render-spike-full-<run#>` me `Spike-Full-Film-V1.mp4`.
3. Run ka final status usi session me padho (success/failure +
   release asset); "dispatched" par mat ruko.
4. Release MP4 ke baad parent local: duration 60.23s verify,
   loudnorm -14 verify, phir Abid ko verdict ke liye do.
