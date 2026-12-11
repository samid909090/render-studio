# toon-city-speed5 — package notes (staged 2026-12-11)

Toon speed me poori city se bhag raha hai — 5.000s vertical clip.
Plain three.js WEB scene (candle/blame layout): stock
`.github/workflows/render.yml` + `engine/render.mjs` drive it.
NO new workflow needed. Browser uploads only (trick line rule);
GitHub connector mat use karna.

## Manifest
`render-toon-city-speed5.json` (repo root mirror + bundle ke andar):
{"chunks":6,"fps":24,"project":"toon-city-speed5","run":"1",
 "title":"Toon City Speed","total_frames":120}
Upload time par parent isko root `render.json` par copy kare.
Root render.json staging me NAHI chhua gaya.
Timing: 120 frames @24fps = 5.000s. engine/finish.sh fps
render.json se padhta hai (default 30 hai — isliye fps:24 manifest
me lazmi hai, warna video 4s ki banegi). Audio 5.000s, finish
`-shortest` + loudnorm I=-14:TP=-1.5 lagata hai.

## Contents (projects/toon-city-speed5/, ~45 MB, har file <25 MB)
- `web/index.html` — poora scene (renderFrame(f), window.ready).
  Canvas NATIVE 720x1280 hai (page W/H); engine ka viewport
  1080x1920 canvas ko upscale nahi karta, toDataURL asal
  720x1280 frame deta hai. Quality native high, upscale blur nahi.
- `web/lib/` — three.module.js + addons loaders (GLTF/RGBE) +
  BufferGeometryUtils. Bundle me hai, CDN par nirbhar nahi.
- `web/assets/` — SIRF wahi jo scene load karta hai:
  generic_sedan.glb (licensed sedan/R1), sky.hdr (env 0.10),
  asphalt diff/nor, trees ke 2 Poly Haven CC0 GLB, houses ke
  5 diffuse texture + grass. Man-human GLB aur normal/rough
  maps hata diye (scene load nahi karta).
- `audio/city_speed_sfx.wav` — asal SFX mix (engine speed ke
  saath, horn, hawa, traffic; voice nahi), 5.000s stereo 48k.
- `audio/mix.ogg` + `audio/mix.ogg.b64` — wahi mix Opus me;
  engine/finish.sh .b64 khud decode karke mux karta hai
  (audio_url khaali rakho manifest me).
- `render-toon-city-speed5.json` — manifest copy.
- `PACKAGE_NOTES.md` — ye file.

## Finish chain (parent, browser se)
1. Bundle tar extract karke `toon-city-speed5/` folder ko repo me
   `projects/toon-city-speed5/` par browser web-UI se upload karo
   (har file <25 MB hai; sabse badi generic_sedan.glb 16.7 MB).
   UPLOAD COMPLETENESS GATE: upload ke baad repo folder ki file
   list local list se diff karo, match hue bina dispatch nahi.
2. Manifest ko root `render.json` par copy karo (browser editor).
   Push paths render.json + projects/** par render.yml khud
   trigger hoga: plan -> 6 chunk jobs x 20 frames (0-19 ... 100-119)
   -> finish (fps 24 encode, loudnorm -14, QA black/freeze)
   -> release `render-toon-city-speed5-<run#>` me
   `Toon-City-Speed.mp4` + qa_sheet.jpg.
3. Run ka final status usi session me padho (success/failure +
   release asset); "dispatched" par mat ruko.

## Scene (jo render hoga)
Toon driver (final character/emotions, safed gol haath, steering
grip bandha, slip naapa 0.01-0.06px local frames me), speed
12.5 -> 18 m/s (45 -> 65 km/h), slow gaadi overtake + body roll,
chauraha/zebra/signal, dono ore dukaan board (CHAI STALL, BAKERY,
GARAGE, HOTEL, PHARMACY, MOBILE POINT, CITY CAFE...), ghar kataar,
unchi imaaratein, ped kataar, street light, banner, badal,
footpath par zinda log (gaadi paas aaye to hairan peeche hatein),
chai wala, safai wala, bachcha cycle, opposite/parked/cross
gaadiyaan, dhool + speed lines. Camera action tracking:
wide city -> close chehra/grip (f55) -> wide pull.
Local 104/120 frames pehle hi bane hue sambhale hain
(~/workspace/car-action/work/toon-driver/city-speed5/chunk*/),
delete nahi kiye — GitHub render poora 120 frame fresh karega.
