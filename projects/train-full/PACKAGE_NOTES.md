# train-full — package notes

> UPDATE 2026-12-08: Ye upload DEMO-10s ke liye hai (V2-fix2 (hand rig rework + hook fix) page, sirf pehle
> 300 frames / 10 second) — iske liye manifest `render-trainfull-demo10.json`
> hai (project=train-full, total_frames=300, chunks=4, fps=30), render.json
> me usi ke contents set karne hain.

"Why They Put Tires on a Train" — FULL 72.93s film (2188 frames @30fps,
720×1280), fresh-clone-study line. Built in
`~/workspace/fresh-clone-study-2026-12-06/build/train-full/` on the V4 train
system; reference's own voice, word-timed captions. Local render stalled at
664/2188 frames (VM load kills the capture), so the render moves to GitHub
Actions on Abid's order (2026-12-07).

## Contents (staged for the STANDARD render.yml engine)

- `web/index.html` — the film page, self-contained (all textures procedural).
  Bundle-only addition at the end of the module: a GitHub engine adapter that
  exposes `window.ready` + `window.renderFrame(f)` and composites the DOM
  overlays (#grade / #logo / #caption) onto a 2D canvas with id `c`, because
  `engine/render.mjs` reads frames via `document.getElementById('c').toDataURL`.
  The local original page is untouched.
- `web/node_modules/three/...` — only the 4 files the importmap resolves:
  `build/three.module.js` + `build/three.core.js` (r187's module re-exports
  from three.core.js — WITHOUT it the page never becomes ready; verified by
  local smoke test), `examples/jsm/environments/RoomEnvironment.js`,
  `examples/jsm/geometries/RoundedBoxGeometry.js` (both addons import only
  from 'three'). No other external assets; no fetch/CDN.
- `audio/mix_raw.b64` — base64 of the reference voice stem
  (`proofs/full_voice.wav`, mono 16kHz, 72.933s, 2,333,934 bytes).
  `engine/finish.sh` decodes it when no `audio_url` is set, loudnorms to
  −14 LUFS and publishes the finished MP4 to the run's release.
- Manifest: `render-trainfull.json` at repo root
  (project=train-full, total_frames=2188, chunks=12, fps=30).

## Finish chain (browser uploads ONLY — no GitHub connector)

1. Pick the account whose Actions queue is emptiest (gustuplode /
   samid909090 / blackffgamercu2-star). Browser profile labels are SWAPPED:
   verify the real account from the avatar menu before touching anything.
2. Upload these files via the GitHub web UI, keeping paths exact:
   - `projects/train-full/web/index.html`
   - `projects/train-full/web/node_modules/three/build/three.module.js`
   - `projects/train-full/web/node_modules/three/build/three.core.js`
   - `projects/train-full/web/node_modules/three/examples/jsm/environments/RoomEnvironment.js`
   - `projects/train-full/web/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js`
   - `projects/train-full/audio/mix_raw.b64`
   - `projects/train-full/PACKAGE_NOTES.md`
3. UPLOAD COMPLETENESS GATE: re-open the repo folders and diff the file list
   against this list. Do NOT proceed until it matches exactly.
4. Only then set `render.json` (repo root) to the contents of
   `render-trainfull.json` — via the web editor paste if a grant pins the
   shared file. The push of `render.json` + `projects/**` triggers render.yml.
   Do NOT overwrite render.json while another chat's upload/render is using it.
5. Read the run's FINAL status in the same session (success/failure +
   release). "Dispatched" is not a final state.
6. Download: release MP4 from tag `render-train-full-<run#>` AND the
   `frames-*` artifacts if local re-assembly is wanted. Unzip ONLY this run's
   exact artifact names (the browser downloads folder is shared across
   chats — never glob it). Verify file size / sha256: GitHub downloads from
   this VM can truncate at exactly 34,553,856 bytes; if truncated, use the
   cloud-browser download route and hash-verify before use.
7. Local assembly (authoritative): frames → 
   `~/workspace/fresh-clone-study-2026-12-06/build/train-full/frames_full/`,
   then `build/train-full/assemble.sh` → `proofs/train_full_film.mp4`,
   then compare sheet `proofs/train_full_compare.jpg`.
