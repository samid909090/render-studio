# Foziscribe GitHub Demo — Staging Notes (prepared 2026-12-08)

Abid's decision (2026-12-08 ~07:24 IST): "GitHub me karo". Kaggle route is
closed (API 403). Pattern = the Rick-Clips GitHub proof (2026-12-07).

## Staged locally (this folder + one workflow)

| File | What |
|---|---|
| `.github/workflows/foziscribe.yml` | Dedicated workflow. Extracts bundle, verifies structure, `npm ci`, `remotion browser ensure`, renders `Short-windmill` frames 0–389 with `--gl=swangle --crf 23`, pack's `master.mjs` (−14 LUFS), ffprobe print, `gh release create render-foziscribe-demo-<run_number>` with the MP4. Timeout 120 min. |
| `projects/foziscribe/bundle.tar.gz` | 15 MB, 210 entries, top level `engine/` (= pack's `.engine`, excluding node_modules/whisper/out). md5 `a69acac2d42677037c56b50c3ebdc503`. Contains package.json + package-lock.json, src/shorts/windmill, public/windmill/voice.mp3, scripts/master.mjs — all verified in the listing. |
| `projects/foziscribe/trigger.json` | Push trigger. **Upload LAST.** |
| `projects/foziscribe/STAGING_NOTES.md` | This file. |

The shared `render.json` was NOT touched.

## Browser dispatch checklist (for the browser-task agent)

1. Pick the render-studio account whose Actions queue is emptiest
   (gustuplode / samid909090 / blackffgamercu2-star). **Profile labels are
   swapped** — verify the signed-in account from the avatar menu, never
   the label. Upload ONLY through that account's own browser profile.
2. Upload via GitHub **web UI only** (NO connector, NO push-files):
   a. `.github/workflows/foziscribe.yml`
   b. `projects/foziscribe/bundle.tar.gz`
   c. `projects/foziscribe/STAGING_NOTES.md` (optional but listed here so
      the diff below stays exact)
3. **COMPLETENESS GATE:** re-open `projects/foziscribe/` in the repo and
   diff its file list against the local list above — dispatch is
   forbidden until they match exactly.
4. Upload `projects/foziscribe/trigger.json` LAST → run starts (or use
   Actions → "Foziscribe Demo Render" → Run workflow).
5. **Read the run's FINAL status in the same session** (success/failure +
   release asset `render-foziscribe-demo-<run#>`). No detached watchers.
   If it fails: read the job log, fix within this pattern, retry once.
6. Download the release MP4. Expected small (13 s). If the VM download
   truncates, use the cloud-browser download + sha256 check route.
7. Hand back: account used, run number + final status, release URL.

## After download (local verify + deliver)

- ffprobe: duration ≈13.0 s, 1080×1920, 30 fps, audio present;
  loudness ≈ −14 LUFS.
- 4 frames (start / ~4 s / ~8 s / ~12 s) → contact sheet, eye-check:
  real frames, no black/broken, windmill + tags (GEARS/FANTAIL) readable,
  frames differ.
- Deliver MP4 → `~/workspace/your_files/foziscribe-proof-2026-12-07/windmill-demo-13s.mp4`,
  sheet → `demo-13s_sheet.png` same folder, append GITHUB DEMO section to
  that folder's BUILD_NOTES.md.
