// FX — Burning Mirrors VFX, keyed to the STAGING clock (f = old frame) so the
// speed-graph warp places them on the right real frames. DustBurst / ShockRing
// follow the kit's shared grammar (as in 17_straw_boats). Glint = the mirror
// flash (a star cross that blooms and dies — the film's signature punctuation,
// fired on assembly seat frames and sun beats). Splash = white water bursts
// (sailors jumping clear, oar catches on the retreat).
import React from 'react';
import * as THREE from 'three';
import type {V3} from '../../engine/core/clock';

const circ = new THREE.CircleGeometry(1, 24), ring = new THREE.RingGeometry(0.93, 1.0, 56);
const sph = new THREE.SphereGeometry(0.5, 10, 8);
const plane = new THREE.PlaneGeometry(1, 1);
const hash = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const dustMat = (o: number) => new THREE.MeshBasicMaterial({color: '#d9c9a3', transparent: true, opacity: o, depthWrite: false});
const ringMat = (o: number) => new THREE.MeshBasicMaterial({color: '#fff6e0', transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide});
const glintMat = (o: number) => new THREE.MeshBasicMaterial({color: '#fffbe8', transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide});
const splashMat = (o: number) => new THREE.MeshBasicMaterial({color: '#dff2fa', transparent: true, opacity: o, depthWrite: false});

export type FxEv =
  | {kind: 'dust' | 'ring'; p: V3; t0: number; max?: number; dur?: number}
  | {kind: 'glint'; p: V3; t0: number; dur?: number; big?: number}
  | {kind: 'splash'; p: V3; t0: number; dur?: number; n?: number};

export const DustBurst: React.FC<{p: V3; f: number; t0: number; dur?: number; n?: number; r?: number; seed?: number}> =
  ({p, f, t0, dur = 14, n = 6, r = 0.55, seed = 0}) => {
    const u = (f - t0) / dur; if (u < 0 || u >= 1) return null;
    const e = 1 - Math.pow(1 - u, 2);
    return (<>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + hash(i, seed) * 0.8, d = r * (0.25 + 0.75 * e) * (0.65 + 0.5 * hash(i, seed + 1));
        const sc = 0.13 + 0.5 * e * (0.7 + 0.5 * hash(i, seed + 2));
        return <mesh key={i} geometry={circ} material={dustMat((1 - u) * 0.5)} rotation={[-Math.PI / 2, 0, 0]}
          position={[p[0] + Math.cos(a) * d, p[1] + 0.035 + 0.08 * u * hash(i, seed + 3), p[2] + Math.sin(a) * d]} scale={[sc, sc * 0.8, 1]} />;
      })}
    </>);
  };

export const ShockRing: React.FC<{p: V3; f: number; t0: number; dur?: number; max?: number}> =
  ({p, f, t0, dur = 18, max = 3}) => {
    const u = (f - t0) / dur; if (u < 0 || u >= 1) return null;
    const e = 1 - Math.pow(1 - u, 3), sc = 0.2 + (max - 0.2) * e;
    return <mesh geometry={ring} material={ringMat(Math.pow(1 - u, 1.6) * 0.85)} rotation={[-Math.PI / 2, 0, 0]} position={[p[0], p[1] + 0.045, p[2]]} scale={[sc, sc, 1]} />;
  };

/** the mirror glint: a 4-point star (two crossed planes) that blooms and dies */
export const Glint: React.FC<{p: V3; f: number; t0: number; dur?: number; big?: number}> =
  ({p, f, t0, dur = 12, big = 1}) => {
    const u = (f - t0) / dur; if (u < 0 || u >= 1) return null;
    const e = Math.sin(u * Math.PI), sc = (0.25 + 0.85 * e) * big;
    return (
      <group position={p}>
        <mesh geometry={plane} material={glintMat(0.95 * e)} scale={[sc * 1.6, sc * 0.22, 1]} />
        <mesh geometry={plane} material={glintMat(0.95 * e)} scale={[sc * 0.22, sc * 1.6, 1]} />
        <mesh geometry={sph} material={glintMat(0.9 * e)} scale={[sc * 0.3, sc * 0.3, sc * 0.3]} />
      </group>
    );
  };

/** water splash: white puffs thrown up and falling back */
export const Splash: React.FC<{p: V3; f: number; t0: number; dur?: number; n?: number; seed?: number}> =
  ({p, f, t0, dur = 16, n = 7, seed = 0}) => {
    const u = (f - t0) / dur; if (u < 0 || u >= 1) return null;
    return (<>
      {Array.from({length: n}, (_, i) => {
        const a = hash(i, seed) * Math.PI * 2, d = (0.15 + hash(i, seed + 1) * 0.5) * u;
        const y = Math.sin(u * Math.PI) * (0.35 + hash(i, seed + 2) * 0.4);
        const sc = 0.1 + 0.16 * u * (0.7 + hash(i, seed + 3) * 0.6);
        return <mesh key={i} geometry={sph} material={splashMat((1 - u) * 0.75)}
          position={[p[0] + Math.cos(a) * d, p[1] + y, p[2] + Math.sin(a) * d]} scale={[sc, sc * 0.8, sc]} />;
      })}
    </>);
  };

export const Fx: React.FC<{ev: FxEv[]; f: number}> = ({ev, f}) => (
  <>
    {ev.map((e, i) => e.kind === 'dust'
      ? <DustBurst key={i} p={e.p} f={f} t0={e.t0} dur={e.dur ?? 13} seed={i + 1} />
      : e.kind === 'ring'
        ? <ShockRing key={i} p={e.p} f={f} t0={e.t0} dur={e.dur ?? 18} max={e.max ?? 3} />
        : e.kind === 'glint'
          ? <Glint key={i} p={e.p} f={f} t0={e.t0} dur={e.dur ?? 12} big={e.big ?? 1} />
          : <Splash key={i} p={e.p} f={f} t0={e.t0} dur={e.dur ?? 16} n={e.n ?? 7} seed={i + 3} />)}
  </>
);
