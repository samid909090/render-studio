# shared — tez upload system (Abid approved 2026-12-11)

Ek baar yahan rakhe shared assets har nayi video me dobara upload NAHI honge.
Aage sirf chhoti scene file (web/index.html) + sound upload hoga.

## Contents
- assets/generic_sedan.glb — licensed sedan (R1 car system)
- assets/sky.hdr — sky/environment
- assets/asphalt_diff.jpg, asphalt_nor.jpg — sadak
- assets/houses/ — ghar ki deewaar/chhat/ghaas textures (6)
- assets/trees/ — Poly Haven CC0 ped GLB (2)
- lib/three.module.js + lib/addons/ — three.js + GLTF/RGBE loaders

## Nayi scene me istemal
Scene file projects/<project>/web/index.html se relative path:
../../../shared/assets/... aur ../../../shared/lib/...
(Pedestrian/Toon character scene code ke andar coded hai, alag asset nahi.)

Source: projects/toon-city-speed5/web/ (run #124, commit 51a3a67) se copy.
