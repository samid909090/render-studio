// Burning Mirrors world — Syracuse harbour, built ONLY from kit materials
// (lookToon/lookPaint/lookMetal helpers, kit ink colour). New topic-built set
// module: the harbour wall (top walkway y=4.4, sea-side parapet), the sea, five
// Roman galleys with sails that smoke and burn in staged amounts, the city yard
// behind the wall (workbench, crates, houses), and Archimedes' wall crane/claw
// silhouette. The mirror array itself lives in set.tsx (assembly parts + beams).
// Local coords; the whole world is placed at map offset OFF by the parents.
import React from 'react';
import * as THREE from 'three';
import {lookToon, lookPaint, lookMetal} from '../../engine/look/look';
import type {V3} from '../../engine/core/clock';

export const OFF = {x: -300, z: 300};

export type ShipP = {
  p: V3; ry: number;
  smoke?: number;   // 0..1 smoke thread -> plume amount on the sail
  flame?: number;   // 0..1 flame amount on the sail
  row?: number;     // oar rowing amplitude 0..1 (phase runs off the frame)
  sail?: number;    // 1 = sail up (default), 0 = furled/absent
};

const hash = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export const M = {
  stone: lookToon({color: '#9a8d76'}), stoneDark: lookToon({color: '#77694f'}),
  stoneLight: lookToon({color: '#b3a68c'}),
  water: lookToon({color: '#2a5a74'}), waterHi: new THREE.MeshBasicMaterial({color: '#8fc0d8', transparent: true, opacity: 0.32}),
  sand: lookToon({color: '#c2ab7d'}), yard: lookToon({color: '#a08b62'}),
  wood: lookToon({color: '#7a4a28'}), woodDark: lookToon({color: '#54331b'}),
  hull: lookPaint({color: '#6e3b22'}), hullDark: lookPaint({color: '#4c2812'}),
  deck: lookToon({color: '#a5763f'}), mast: lookToon({color: '#5a3a20'}),
  sail: lookToon({color: '#efe3c2'}), sailBurnt: lookToon({color: '#4a3626'}),
  roman: lookToon({color: '#a83226'}), romanStripe: lookToon({color: '#d8b25a'}),
  bronze: lookMetal({color: '#b57e35', rough: 0.38}),
  bronzeFace: new THREE.MeshStandardMaterial({color: '#e8b45a', metalness: 1.0, roughness: 0.14, envMapIntensity: 1.5}),
  bronzeDark: lookMetal({color: '#7d5a24', rough: 0.5}),
  house: lookToon({color: '#cdbb96'}),
  roof: lookToon({color: '#b0532f'}),
  leaf: lookToon({color: '#4a6a3a'}),
};

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
const cone = new THREE.ConeGeometry(0.5, 1, 10);
const sph = new THREE.SphereGeometry(0.5, 14, 10);

export const Bx: React.FC<{p: V3; s: V3; m: THREE.Material; ry?: number; rx?: number; rz?: number}> =
  ({p, s, m, ry = 0, rx = 0, rz = 0}) => <mesh geometry={box} material={m} position={p} rotation={[rx, ry, rz]} scale={s} castShadow receiveShadow />;
export const Cy: React.FC<{p: V3; s: V3; m: THREE.Material; ry?: number; rx?: number; rz?: number}> =
  ({p, s, m, ry = 0, rx = 0, rz = 0}) => <mesh geometry={cyl} material={m} position={p} rotation={[rx, ry, rz]} scale={s} castShadow />;

const smokeMat = (o: number) => new THREE.MeshBasicMaterial({color: '#5a5a60', transparent: true, opacity: o, depthWrite: false});
const smokeLightMat = (o: number) => new THREE.MeshBasicMaterial({color: '#9a9aa2', transparent: true, opacity: o, depthWrite: false});
const flameMat = (o: number, c: string) => new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: o, depthWrite: false});

/** rising smoke plume: stacked soft discs climbing and widening off a point */
export const SmokePlume: React.FC<{p: V3; f: number; k: number; thin?: boolean}> = ({p, f, k, thin}) => {
  if (k <= 0.01) return null;
  const n = thin ? 5 : 8;
  return (<>
    {Array.from({length: n}, (_, i) => {
      const u = i / (n - 1), ph = hash(i, 21) * 6.28;
      const y = 0.25 + u * (thin ? 1.6 : 2.6) * (0.5 + k * 0.5);
      const drift = Math.sin(f * 0.02 + ph) * 0.12 + u * u * 0.7;   // wind toward +x
      const sc = (thin ? 0.16 + u * 0.3 : 0.3 + u * 0.85) * (0.4 + 0.6 * k);
      const o = (thin ? 0.5 : 0.42) * k * (1 - u * 0.55);
      return <mesh key={i} geometry={sph} material={i % 2 ? smokeMat(o) : smokeLightMat(o)}
        position={[p[0] + drift, p[1] + y, p[2] + Math.cos(f * 0.017 + ph) * 0.08]} scale={[sc, sc * 0.72, sc]} />;
    })}
  </>);
};

/** flame fan on a sail: flickering cones, orange shell + yellow core */
export const FlameFan: React.FC<{p: V3; f: number; k: number}> = ({p, f, k}) => {
  if (k <= 0.01) return null;
  return (<>
    {[-0.5, 0, 0.5].map((dx, i) => {
      const fl = 0.75 + 0.25 * Math.sin(f * 0.55 + i * 2.4) * Math.sin(f * 0.23 + i);
      const h = (0.7 + i % 2 * 0.25) * k * fl + 0.12 * k;
      return (
        <group key={i} position={[p[0] + dx * k, p[1], p[2]]}>
          <mesh geometry={cone} material={flameMat(0.85, '#e85d1f')} position={[0, h / 2, 0]} scale={[0.42 * k + 0.05, h, 0.2]} />
          <mesh geometry={cone} material={flameMat(0.9, '#f7b733')} position={[0, h * 0.32, 0]} scale={[0.22 * k + 0.03, h * 0.62, 0.12]} />
        </group>
      );
    })}
  </>);
};

/** one Roman galley: long hull, deck, mast + sail (the burn target), ram, oars */
export const Ship: React.FC<{s: ShipP; f: number; idx: number}> = ({s, f, idx}) => {
  const row = s.row ?? 0, sail = s.sail ?? 1;
  const oarPh = f * 0.16 + idx * 1.7;
  const burnt = (s.flame ?? 0) * 0.75 + (s.smoke ?? 0) * 0.2;
  return (
    <group position={s.p} rotation={[0, s.ry, 0]}>
      {/* hull: long axis X, bow toward +X */}
      <Bx p={[0, 0.42, 0]} s={[7.2, 0.85, 2.1]} m={M.hull} />
      <Bx p={[3.85, 0.5, 0]} s={[0.7, 0.6, 1.5]} m={M.hullDark} />
      <Bx p={[-3.85, 0.52, 0]} s={[0.7, 0.65, 1.7]} m={M.hullDark} />
      <Bx p={[0, 0.9, 0]} s={[7.0, 0.12, 1.9]} m={M.deck} />
      <Bx p={[0, 1.02, -0.98]} s={[7.2, 0.22, 0.1]} m={M.roman} />
      <Bx p={[0, 1.02, 0.98]} s={[7.2, 0.22, 0.1]} m={M.roman} />
      {/* bronze ram at the bow waterline */}
      <Cy p={[4.35, 0.18, 0]} s={[0.16, 0.9, 0.16]} m={M.bronze} rz={Math.PI / 2} />
      {/* stern cabin + steering oar */}
      <Bx p={[-3.1, 1.25, 0]} s={[1.2, 0.6, 1.5]} m={M.hullDark} />
      <mesh geometry={cone} material={M.roman} position={[-3.1, 1.85, 0]} scale={[1.7, 0.6, 2.0]} />
      {/* mast + yard + sail */}
      <Cy p={[0.5, 2.2, 0]} s={[0.13, 2.7, 0.13]} m={M.mast} />
      {sail > 0 && <>
        <Cy p={[0.5, 3.35, 0]} s={[0.09, 3.6, 0.09]} m={M.mast} rz={Math.PI / 2} />
        <Bx p={[0.5, 2.28, 0]} s={[3.3, 2.05, 0.06]} m={burnt > 0.45 ? M.sailBurnt : M.sail} />
        <Bx p={[0.5, 3.24, 0]} s={[3.3, 0.14, 0.08]} m={M.romanStripe} />
      </>}
      {/* oars: 5 per side, sweeping with the row phase; splash ticks at the catch */}
      {[-2.6, -1.3, 0, 1.3, 2.6].map((ox, i) => {
        const sw = row * Math.sin(oarPh + i * 0.35) * 0.38;
        return (<group key={i}>
          <Cy p={[ox, 0.55, -1.35]} s={[0.055, 1.5, 0.055]} m={M.wood} rx={0.7 + sw} />
          <Cy p={[ox, 0.55, 1.35]} s={[0.055, 1.5, 0.055]} m={M.wood} rx={-0.7 + sw} />
          {row > 0.3 && Math.sin(oarPh + i * 0.35) > 0.86 && <>
            <mesh geometry={sph} material={M.waterHi} position={[ox, 0.06, -1.95]} scale={[0.3, 0.1, 0.22]} />
            <mesh geometry={sph} material={M.waterHi} position={[ox, 0.06, 1.95]} scale={[0.3, 0.1, 0.22]} />
          </>}
        </group>);
      })}
      {/* the burn: smoke + flame ride the sail centre */}
      <SmokePlume p={[0.5, 3.1, 0]} f={f + idx * 40} k={s.smoke ?? 0} thin={(s.smoke ?? 0) < 0.55} />
      <FlameFan p={[0.5, 2.5, 0]} f={f + idx * 13} k={s.flame ?? 0} />
    </group>
  );
};

/** the static harbour: sea, wall + parapet, yard, houses, bench, crates, the claw */
export const HarbourWorld: React.FC<{f: number; claw: number}> = ({f, claw}) => (
  <group position={[OFF.x, 0, OFF.z]}>
    {/* sea */}
    <mesh geometry={box} material={M.water} position={[0, -0.3, -42]} scale={[150, 0.35, 75]} receiveShadow />
    {Array.from({length: 22}, (_, i) => {
      const x = -45 + hash(i, 5) * 90, z = -60 + hash(i, 6) * 48, ph = hash(i, 7) * 6.28;
      return <mesh key={i} geometry={box} material={M.waterHi} position={[x + Math.sin(f * 0.008 + ph) * 0.5, -0.1, z]} scale={[1.8 + hash(i, 8) * 2.6, 0.02, 0.16]} />;
    })}
    {/* harbour wall: slab z[-6.9,-5.1], top y=4.4; parapet strip on the sea edge */}
    <Bx p={[0, 2.2, -6.0]} s={[44, 4.4, 1.8]} m={M.stone} />
    <Bx p={[0, 4.32, -6.0]} s={[44, 0.16, 1.9]} m={M.stoneLight} />
    <Bx p={[0, 4.7, -6.72]} s={[44, 0.6, 0.36]} m={M.stoneDark} />
    {/* wall face detail: horizontal courses on the sea side */}
    {[-6.93].map((z, i) => <Bx key={i} p={[0, 1.4, z]} s={[44, 0.09, 0.04]} m={M.stoneDark} />)}
    <Bx p={[0, 2.8, -6.93]} s={[44, 0.09, 0.04]} m={M.stoneDark} />
    {/* end towers */}
    {[-19, 19].map((x, i) => (<group key={i} position={[x, 0, -6]}>
      <Bx p={[0, 3.1, 0]} s={[3.4, 6.2, 3.2]} m={M.stone} />
      <Bx p={[0, 6.45, 0]} s={[3.9, 0.5, 3.7]} m={M.stoneDark} />
    </group>))}
    {/* city yard ground + street */}
    <mesh geometry={box} material={M.yard} position={[0, -0.16, 8]} scale={[90, 0.32, 30]} receiveShadow />
    <Bx p={[0, 0.01, 1.2]} s={[40, 0.04, 3.4]} m={M.sand} />
    {/* houses behind the yard */}
    {[[-13, 14.5, 3.6], [-6.5, 15.5, 4.4], [2, 14.8, 3.2], [9, 15.6, 4.8], [16, 14.6, 3.4]].map(([x, z, h], i) => (
      <group key={i} position={[x, 0, z]}>
        <Bx p={[0, h / 2, 0]} s={[4.6, h, 3.6]} m={M.house} />
        <mesh geometry={cone} material={M.roof} position={[0, h + 0.55, 0]} scale={[5.6, 1.1, 4.6]} />
        <Bx p={[-1.1, 1.15, -1.83]} s={[0.8, 1.1, 0.05]} m={M.woodDark} />
        <Bx p={[1.1, 1.15, -1.83]} s={[0.8, 1.1, 0.05]} m={M.woodDark} />
      </group>
    ))}
    {/* a tree for yard life */}
    <group position={[7.5, 0, 6]}>
      <Cy p={[0, 1.1, 0]} s={[0.22, 2.2, 0.22]} m={M.wood} />
      <mesh geometry={sph} material={M.leaf} position={[0, 2.9, 0]} scale={[1.7, 1.3, 1.7]} castShadow />
      <mesh geometry={sph} material={M.leaf} position={[0.8, 2.4, 0.3]} scale={[1.1, 0.9, 1.1]} castShadow />
    </group>
    {/* workbench + crates in the yard */}
    <Bx p={[-3.5, 0.42, 2.5]} s={[2.0, 0.1, 0.9]} m={M.wood} />
    {[-0.9, 0.9].map((dx, i) => <Bx key={i} p={[-3.5 + dx, 0.2, 2.5]} s={[0.12, 0.42, 0.8]} m={M.woodDark} />)}
    <Bx p={[-4.6, 0.35, 3.8]} s={[0.7, 0.7, 0.7]} m={M.wood} />
    <Bx p={[-4.55, 1.05, 3.75]} s={[0.6, 0.66, 0.6]} m={M.woodDark} />
    <Bx p={[3.4, 0.3, 0.4]} s={[0.6, 0.6, 0.6]} m={M.wood} />
    {/* THE CLAW: Archimedes' crane silhouette on the wall top (west end) — a timber
        A-frame + swinging grab arm, staged by `claw` (0..1 swing) */}
    <group position={[-11.5, 4.4, -6.0]}>
      <Bx p={[-0.8, 1.1, 0]} s={[0.18, 2.2, 0.18]} m={M.woodDark} rz={0.3} />
      <Bx p={[0.8, 1.1, 0]} s={[0.18, 2.2, 0.18]} m={M.woodDark} rz={-0.3} />
      <Bx p={[0, 2.25, 0]} s={[2.0, 0.16, 0.16]} m={M.woodDark} />
      <group position={[0, 2.25, 0]} rotation={[0, 0, -0.5 - claw * 0.7]}>
        <Bx p={[1.6, 0, 0]} s={[3.2, 0.14, 0.14]} m={M.wood} />
        <Cy p={[3.1, -0.55, 0]} s={[0.035, 1.1, 0.035]} m={M.woodDark} />
        <Bx p={[3.1, -1.25, 0]} s={[0.5, 0.34, 0.5]} m={M.bronzeDark} />
      </group>
    </group>
    {/* wall-top crate the mirror discs wait in (behind the row, east end) */}
    <Bx p={[3.35, 4.62, -5.55]} s={[0.95, 0.44, 0.7]} m={M.wood} />
    <Bx p={[3.35, 4.42, -5.55]} s={[1.0, 0.06, 0.75]} m={M.woodDark} />
  </group>
);
