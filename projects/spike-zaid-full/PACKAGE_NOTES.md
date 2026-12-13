# spike-zaid-full — package notes (staged 2026-12-13)

Spike POORI film ZAID version, 60.23s vertical, 1807 frames @30fps
native 720x1280. Plain three.js WEB scene: stock
`.github/workflows/render.yml` + `engine/render.mjs`. NO new workflow.
Browser uploads only (trick line rule); GitHub connector mat use karna.

## Abid order 2026-12-13 ~23:14 IST par kya hai
- Toon/L15 character/motion SAB HATAYA (code me toon/watchman/lantern
  shabd 0). Body/motion/physics/animation sirf ZAID source
  (candidates.ts/zaid_faces.ts/zaid_physics.ts), jaisa Zaid chat me
  dikhta hai: mohawk, chashma maathe par, kaali jacket, laal tee,
  chaandi chain pendant spring-lag, smug rest, shock+sweat+8f.
- Cast alag-alag usi source se: Zaid hero, traffic police (cop,
  moonchh/badge), gunda (preacher drv7), passenger (woman), taxi
  driver (mechanic), public/crowd 22 alag looks/kad.
- Drill steering shot ANDAR se POV (driver seat se steering hub
  closeup, dome roshni, drill/spike beech me).
- Brake badalna CLOSEUP original reference jaisa (f372-440 disc/
  pahiya/cop ke haath bade), phir pull-back + pahiya nikalna gag.
- Weak shots fix: chief haath desk par, blinds patle, counter board
  frame me, airbag naap ka + chashma aankhon par, SPEED LIMIT 25
  board saaf, yellow lamp bada chamakta, phone bada + grip 10-2,
  crowd 14->22.
- Character kahin-kahin bole voice beat par: chief office/balcony,
  gunda chillata, crowd shout, Zaid smug, taxi driver gussa — munh
  phases beat par.

## Manifest
`render-spike-zaid-full.json`:
{"chunks":24,"fps":30,"project":"spike-zaid-full","run":"1",
 "title":"Spike Zaid Full Film","total_frames":1807}
Upload time par parent isko root `render.json` par copy kare
(browser editor, sabse aakhir me). Root render.json staging me
NAHI chhua gaya.
Audio: `audio/mix.ogg` + `audio/mix.ogg.b64` (original poori voice +
beat-mel SFX, 60.233s, -14.1 LUFS). Manifest me audio_url khaali.

## Contents (40 files, ~92 MB, har file <25 MB)
Exact list: `FILE_LIST.txt` (upload completeness gate isi se diff).
Source: `~/workspace/spike-full-video/full-zaid/` (build_full_zaid.py
demo-zaid-v3 + full-v1 S08-S32 graft + fix rounds, proof/ proof2/
proof3/ proof4/ eye-check sheets).

## Finish chain (parent, browser se)
1. `projects/spike-zaid-full/` repo me browser web-UI upload,
   completeness gate FILE_LIST.txt se diff, match bina dispatch nahi.
2. Manifest root `render.json` par copy (sabse aakhir). Push par
   render.yml: 24 chunk -> finish (30fps, loudnorm -14, QA) ->
   release `render-spike-zaid-full-<run#>` me
   `Spike-Zaid-Full-Film.mp4`.
3. Run final status usi session me padho; dispatched par mat ruko.
4. Release ke baad duration 60.23s + loudnorm -14 verify, phir
   Abid ko verdict ke liye do.

## Kamzori imaandari se
- Interior me mohawk nok roof peeche chhupti hai, chain aadhi.
- Counter board ka daaya kinara kuch frames me halka kat-ta hai.
- Nikalta pahiya shot me pahiya chhota padhta hai.
- Proof frames 540x960 local capture hain; final GitHub native
  720x1280 hoga. Pass ghoshit nahi, verdict Abid ka.

## V2 FIX (Abid order 2026-12-13 ~23:35 IST)
- Body Zaid chat original source (candidates.ts): torso 1.16D,
  chest 0.68D, waist 0.50D, leg 1.52D, arm 1.28D. Purani chhoti
  taang (0.70D) wali dikkat fix. Kad scale se wahi rakha.
- Cast nayi Zaid source se: KABIR/VEER/RIHAN asal candidate,
  POLICE/GUNDA/ZOYA/CHOTU naye usi system par. L15/L1/Toon looks
  (goldman/cop/preacher/woman/shopper/mechanic/oldman/banker/
  youngman/man/kid) sab hataye, code me naam bhi 0.
- Manifest run 2, title Spike Zaid Full Film V2. Upload: sirf
  web/index.html + PACKAGE_NOTES.md badle hain v1 se; baaki files
  wahi. Completeness gate FILE_LIST.txt se diff karke.
