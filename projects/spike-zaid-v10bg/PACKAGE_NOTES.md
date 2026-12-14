# spike-zaid-v10bg — package notes (staged 2026-12-14)

Abid order: "To is topic aur is background me banao, is chat character
logic Zaid ka ho." Spike topic + v10 background/scene (real city, asal
sedan, demo-v10) waisa hi, character logic Zaid ki. Full film
60.23s, 1807 frames @30fps, native 720x1280.
Plain three.js WEB scene: stock `.github/workflows/render.yml` +
`engine/render.mjs` drive it. NO new workflow needed.
Browser uploads only (trick line rule); GitHub connector mat use karna.
Parent GitHub upload karega — ye package sirf staged hai.

## Manifest
`render-spike-zaid-v10bg.json` (bundle ke andar; upload time par parent
isko root `render.json` par copy kare, browser editor, sabse aakhir me):
{"chunks":24,"fps":30,"project":"spike-zaid-v10bg","run":"1",
 "title":"Spike Zaid V10 Background","total_frames":1807}
Root render.json staging me NAHI chhua gaya.
Audio: `audio/mix.ogg` + `audio/mix.ogg.b64` (original voice
audio_full.mp3 + synth SFX exact beats par, 60.24s, -13.8 LUFS);
engine/finish.sh .b64 decode karke mux karta hai, loudnorm -14.
Manifest me audio_url khaali rakho.

## Character logic (Zaid, L1/Toon bilkul nahi)
Source: winklore-cartoon-shorts-kit-work/shorts/main_hero/
candidates.ts ZAID_STYLE, zaid_faces.ts ZAID_FACES,
zaid_physics.ts + physics.ts.
- Zaid hero: mohawk strip, kaali jacket + laal tee, chaandi
  chain+pendant (spring lag), chashma maathe par. Naap D=0.5m:
  kad ~3.74D sabse lamba, chhaati 0.68D, sar 0.86x1.12D,
  chaudai x1.18 taaki patla na pade. Baitha Zaid chaudai poori,
  unchai halki dabbi (sar roof ke neeche).
- Cast sab isi system se alag shape/rang: police (safed topi +
  reflective vest), chief (moonchh, bhari shareer), gunda
  (mohawk+chain, chaudi chhaati), taxi driver, passenger, public.
- Emotions ZAID_FACES: smug rest, smile, grin, laugh, shock,
  angry, sad, wink, worried. Shock 1f snap, sweat +8f.
- Motion: env3 acting envelope (in4/hold12/out6), planted-feet
  gait (stance tika, ghutna swing me), pendant lag, grip bandha
  steering par (IK, lambai fix).
- v10 ka L1_LOOKS/buildL1Char/face system poora hataya gaya hai;
  code me L1/Toon character/motion nahi hai.

## Timeline (TIMELINE.md 32 shots)
S01–S07 v10 scene/camera/captions waisa hi (S07 f312 tak).
S08 checkpoint crash, S09 taxi brakes (disc + pahiya nikalta),
S10 night cop walk (steering uthaye), S11 drill POV, S12 spike
reveal, S13 cop driving spike chest par, S14 office chief +
QTY 5,000 dabba, S15 blinds se bheed, S16 "Are you insane?",
S17 balcony coffee "Give it a month", S18 crowd+dept building,
S19 counter 0 + kabootar, S20 counter 1→2→30 voice beat par
(f1147/f1163/f1183), S21 THANK YOU CHIEF, S22 airbag + kala
chashma montage, S23 red car speed cone, S24 taxi driver belt,
S25 orange SPEED LIMIT 25, S26 taxi late brake near-miss,
S27 taxi close, S28 spike chest taxi, S29 tailgate aerial,
S30 yellow light = red, S31 phone ignored 10-and-2,
S32 seat pushed back outro (counter 30 peeche).
Captions: transcript_words.json se 116 cards, 1–2 shabd, y=0.706.
SFX beats: takkar f98, seeti f222, board girna f241/247/255,
brake f252, buckle f289, pahiya f498, drill f618, counter
clicks, airbag f1232, phone buzz f1660+.

## Contents
- `web/index.html` — poora scene (renderFrame(f) f=0..1806,
  window.ready, chunk-safe pure function). Canvas 720x1280.
- `web/lib/` — three.module.js + addons. CDN par nirbhar nahi.
- `web/assets/` — generic_sedan.glb, sky.hdr, Poly Haven CC0
  trees/shrubs, tex2k PBR (v10/v7 wala hi set).
- `audio/mix.ogg(.b64)`, `render-spike-zaid-v10bg.json`,
  `PACKAGE_NOTES.md`, `FILE_LIST.txt`.

## Finish chain (parent, browser se)
1. `projects/spike-zaid-v10bg/` repo me browser web-UI upload.
   UPLOAD COMPLETENESS GATE: repo file list local FILE_LIST.txt
   se diff karo, match hue bina dispatch nahi.
2. Manifest root `render.json` par copy (browser editor).
   Push par render.yml: plan -> 24 chunk -> finish (30fps,
   loudnorm -14) -> release `render-spike-zaid-v10bg-<run#>`
   me `Spike-Zaid-V10-Background.mp4`.
3. Run ka final status usi session me padho; "dispatched" par
   mat ruko. Release ke baad loudnorm verify (finish chain
   kabhi -15.5 tak jaata hai; zaroorat par local re-mux -14).
