// Burning Mirrors set: the harbour world (world.tsx) + the staged fleet + the
// MIRROR ARRAY — the hero prop. The array renders three ways: the hook's GHOST
// row (the finished weapon, teaser), the two fixed end discs, and the five
// assembly-system discs + aiming pin whose transforms come from stage (ASM).
// Beams: one thin additive shaft per disc converging on the nearest ship's
// sail — they exist only in proportion to stage.beamK (the sun must climb
// first), and the bright point blooms where they meet. No kit town/grocery
// geometry — this topic's world is the harbour (work.md: topic first).
import React from 'react';
import * as THREE from 'three';
import {HarbourWorld, Ship, M, Bx, OFF} from './world';
import {Fx} from './fx';
import type {Stage} from './stage';
import type {V3} from '../../engine/core/clock';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => ({});
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: string};

const ROW_Y = 5.5, ROW_Z = -6.2;
const DISC_X = [-1.7, -0.85, 0, 0.85, 1.7];
const FIXED_X = [-2.55, 2.55];
const discGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.05, 24);
const faceGeo = new THREE.CircleGeometry(0.295, 24);
const bossGeo = new THREE.SphereGeometry(0.07, 10, 8);
const pinGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.17, 10);
const beamGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1, true);
const glowGeo = new THREE.SphereGeometry(0.5, 12, 10);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** one bronze mirror disc: rim, polished face (sea side), centre boss */
const DiscMesh: React.FC<{r?: number}> = ({r = 0.34}) => (
  <group>
    <mesh geometry={discGeo} material={M.bronze} scale={[r / 0.34, 1, r / 0.34]} castShadow />
    <mesh geometry={faceGeo} material={M.bronzeFace} position={[0, -0.028, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[r / 0.34, r / 0.34, 1]} />
    <mesh geometry={bossGeo} material={M.bronzeDark} position={[0, -0.03, 0]} scale={[1, 0.5, 1]} />
  </group>
);
/** disc standing on its mount: group rotation tips the face from vertical (sea)
 *  up toward the sun as `tilt` goes 0 -> 1; yaw angles the ends inward */
const Disc: React.FC<{p: V3; tilt: number; yaw?: number; wobble?: number; r?: number}> = ({p, tilt, yaw = 0, wobble = 0, r}) => (
  <group position={p} rotation={[-Math.PI / 2 + lerp(0.1, 0.78, tilt) + wobble, yaw, 0]}>
    <DiscMesh r={r} />
  </group>
);

const Beam: React.FC<{a: V3; b: V3; o: number}> = ({a, b, o}) => {
  const {pos, quat, len} = React.useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va), len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return {pos: va.add(vb).multiplyScalar(0.5), quat, len};
  }, [a, b]);
  if (o <= 0.01) return null;
  return <mesh geometry={beamGeo} position={pos} quaternion={quat} scale={[0.055, len, 0.055]}
    material={new THREE.MeshBasicMaterial({color: '#ffedb5', transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide})} />;
};

const MirrorSet: React.FC<{st: Stage; f: number}> = ({st, f}) => {
  const allX = [...FIXED_X, ...DISC_X].sort((a, b) => a - b);
  const target: V3 = [OFF.x + 0.5, 2.3, OFF.z - 17];
  return (<>
    {/* mount posts under every disc position */}
    {allX.map((x, i) => <Bx key={'p' + i} p={[OFF.x + x, 4.95, OFF.z + ROW_Z]} s={[0.09, 1.1, 0.09]} m={M.woodDark} />)}
    {/* hook ghost row: the finished weapon */}
    {st.ghostRow && allX.map((x, i) => (
      <Disc key={'g' + i} p={[OFF.x + x, ROW_Y, OFF.z + ROW_Z]} tilt={st.discTilt} yaw={-x * 0.05} />))}
    {/* fixed end discs */}
    {!st.ghostRow && st.fixedDiscs && FIXED_X.map((x, i) => (
      <Disc key={'fx' + i} p={[OFF.x + x, ROW_Y, OFF.z + ROW_Z]} tilt={st.discTilt} yaw={-x * 0.05} />))}
    {/* assembly discs + the aiming pin (transforms from stage's ASM) */}
    {!st.ghostRow && st.parts.map((q) => q.id === 'pin'
      ? <group key={q.id} position={q.p} rotation={[q.tilt, 0, q.rot]}>
          <mesh geometry={pinGeo} material={M.bronze} castShadow />
          <mesh geometry={bossGeo} material={M.bronzeFace} position={[0, 0.1, 0]} scale={[0.8, 0.6, 0.8]} />
        </group>
      : <Disc key={q.id} p={q.p} tilt={st.discTilt} yaw={-DISC_X[Number(q.id.slice(4)) - 1] * 0.05} wobble={q.tilt} />)}
    {/* the converging beams + the bright point where they marry */}
    {st.beamK > 0.02 && allX.map((x, i) => (
      <Beam key={'b' + i} a={[OFF.x + x, ROW_Y + 0.05, OFF.z + ROW_Z - 0.05]} b={target}
        o={st.beamK * (0.10 + 0.045 * Math.sin(f * 0.6 + i * 1.9))} />))}
    {st.beamK > 0.02 && <mesh geometry={glowGeo} position={target} scale={[0.35 + st.beamK * 1.15, 0.35 + st.beamK * 1.15, 0.35 + st.beamK * 1.15]}
      material={new THREE.MeshBasicMaterial({color: '#fff3c4', transparent: true, opacity: st.beamK * 0.5, blending: THREE.AdditiveBlending, depthWrite: false})} />}
  </>);
};

export const SetBefore: React.FC<P> = ({f, st}) => (<>
  <HarbourWorld f={f} claw={st.claw} />
  {st.ships.map((sp, i) => <Ship key={i} s={sp} f={f} idx={i} />)}
  <MirrorSet st={st} f={f} />
  {/* the bench disc he polishes (building) + the half-built frame beside it */}
  {st.benchDisc !== null && <group position={[OFF.x - 3.5, 0.68, OFF.z + 2.45]} rotation={[-1.15, st.benchDisc, 0]}><DiscMesh r={0.3} /></group>}
  {st.frameBuilt && <group position={[OFF.x - 2.0, 0, OFF.z + 3.7]}>
    <Bx p={[-0.5, 0.5, 0]} s={[0.08, 1.0, 0.08]} m={M.woodDark} rz={0.25} />
    <Bx p={[0.5, 0.5, 0]} s={[0.08, 1.0, 0.08]} m={M.woodDark} rz={-0.25} />
    <Bx p={[0, 0.95, 0]} s={[1.3, 0.08, 0.08]} m={M.woodDark} />
    <group position={[-0.28, 0.78, -0.06]} rotation={[-Math.PI / 2 + 0.5, 0, 0]}><DiscMesh r={0.24} /></group>
    <group position={[0.3, 0.78, -0.06]} rotation={[-Math.PI / 2 + 0.5, 0, 0]}><DiscMesh r={0.24} /></group>
  </group>}
  {/* the citizens' carried disc + shield (U2 grip transforms from stage) */}
  {st.carryDisc && <group position={st.carryDisc.p} rotation={[-Math.PI / 2 + 0.35, st.carryDisc.ry, 0]}><DiscMesh r={0.3} /></group>}
  {st.carryShield && <group position={st.carryShield.p} rotation={[0, st.carryShield.ry, 0]}>
    <mesh geometry={new THREE.CylinderGeometry(0.32, 0.32, 0.04, 20)} material={M.bronze} rotation={[Math.PI / 2, 0, 0]} castShadow />
    <mesh geometry={faceGeo} material={M.bronzeFace} position={[0, 0, -0.025]} rotation={[0, Math.PI, 0]} scale={[0.88, 0.88, 1]} />
    <mesh geometry={bossGeo} material={M.bronzeDark} position={[0, 0, -0.03]} scale={[1, 1, 0.6]} />
  </group>}
  <Fx ev={st.fx} f={f} />
</>);
export const SetAfter: React.FC<P> = () => null;
