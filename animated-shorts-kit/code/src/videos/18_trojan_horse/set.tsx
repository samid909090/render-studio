// The Trojan Horse set — a topic-built world in kit style (work.md "Topic first"):
// Troy's great wall + gate towers + gate leafs + the demolishable header, the city
// inside (houses, temple), the plain, and the Greek camp (tents, scaffold, plank
// piles) outside. The GIANT WOODEN HORSE is a built structure rendered here from
// the staging: keel/frame during the build, the assembly parts (stage.parts, from
// the kit assembly system) while they are fetched/fixed, then the full horse with
// its hinged belly door + rope ladder. Topic gear (helmets, spears, shields, the
// king's crown, the priest's band) rides on the kit characters per shot.
// Night: MOOD (look.ts) dims the world materials and brings the torches up.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon, lookMetal, lookPaint} from '../../engine/look/look';
import {drawWood} from '../../engine/look/draw';
import {rep} from '../../engine/look/draw';
import {shotAt, type V3} from '../../engine/core/clock';
import {LOOKS} from '../../engine/chars/charparts';
import {plankGrip, type Stage} from './stage';
import {MOOD} from './look';
import {Fx} from './fx';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => null;
type Mats = ReturnType<typeof useMatsLocal>;
const useMatsLocal = () => React.useMemo(() => {
  const woodTex = rep(drawWood('#8a5a32', {planks: 6, seed: 7}), 2, 1);
  const woodDarkTex = rep(drawWood('#6b4226', {planks: 5, seed: 11}), 2, 1);
  return {
    stone: lookToon({color: '#b8a888'}), stoneDark: lookToon({color: '#9a8a6c'}),
    wood: lookToon({color: '#a06a38', map: woodTex}), woodDark: lookToon({color: '#7d5230', map: woodDarkTex}),
    woodLight: lookToon({color: '#c08b4d'}), roof: lookToon({color: '#b0532f'}), cream: lookToon({color: '#f2e3c0'}),
    tent: lookToon({color: '#c9b18a'}), tentR: lookToon({color: '#a8443a'}),
    bronze: lookMetal({color: '#b08a3e'}), iron: lookMetal({color: '#6a6f7a'}),
    ground: lookToon({color: '#c2a878'}), path: lookToon({color: '#d3ba8c'}),
    rope: lookToon({color: '#8a6f4d'}), leaf: lookToon({color: '#5d7d3a'}),
    flame: new THREE.MeshBasicMaterial({color: '#f2992a'}), flame2: new THREE.MeshBasicMaterial({color: '#ffd23a'}),
    red: lookPaint({color: '#a8443a'}),
  };
}, []);
type P = {d: unknown; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

const Box: React.FC<{p: V3; s: [number, number, number]; m: THREE.Material; ry?: number; rx?: number; rz?: number}> =
  ({p, s, m, ry = 0, rx = 0, rz = 0}) => <mesh position={p} rotation={[rx, ry, rz]} material={m}><boxGeometry args={s} /></mesh>;
const Cyl: React.FC<{p: V3; r: number; h: number; m: THREE.Material; rx?: number; rz?: number; seg?: number}> =
  ({p, r, h, m, rx = 0, rz = 0, seg = 14}) => <mesh position={p} rotation={[rx, 0, rz]} material={m}><cylinderGeometry args={[r, r, h, seg]} /></mesh>;

const Rope: React.FC<{a: V3; b: V3; m: THREE.Material}> = ({a, b, m}) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), mid = va.clone().add(vb).multiplyScalar(0.5);
  const dir = vb.clone().sub(va), len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return <mesh position={mid} quaternion={q} material={m}><cylinderGeometry args={[0.035, 0.035, len, 6]} /></mesh>;
};
const Flame: React.FC<{p: V3; s: number; m: Mats; flick: number}> = ({p, s, m, flick}) => (
  <group position={p} scale={[s * (1 + 0.08 * Math.sin(flick * 1.7)), s * (1 + 0.15 * Math.sin(flick * 2.3)), s]}>
    <mesh material={m.flame}><coneGeometry args={[0.16, 0.5, 8]} /></mesh>
    <mesh material={m.flame2} position={[0, 0.08, 0]}><coneGeometry args={[0.09, 0.3, 8]} /></mesh>
  </group>);

/** the horse's head, local frame (+x forward) — long skull, tapered muzzle, ears, mane */
const HorseHead: React.FC<{m: Mats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <Box p={[0, 0, 0]} s={[1.05, 0.6, 0.46]} m={m.wood} rz={-0.18} />
    <Box p={[0.62, -0.16, 0]} s={[0.55, 0.38, 0.34]} m={m.woodDark} rz={-0.1} />
    <Box p={[0.86, -0.2, 0]} s={[0.14, 0.3, 0.36]} m={m.woodDark} />
    <mesh position={[-0.28, 0.42, 0.14]} material={m.woodDark}><coneGeometry args={[0.09, 0.3, 6]} /></mesh>
    <mesh position={[-0.28, 0.42, -0.14]} material={m.woodDark}><coneGeometry args={[0.09, 0.3, 6]} /></mesh>
    <Box p={[-0.42, 0.18, 0]} s={[0.3, 0.55, 0.5]} m={m.woodDark} rz={0.25} />
    <mesh position={[0.18, 0.05, 0.24]} material={m.iron}><sphereGeometry args={[0.045, 8, 8]} /></mesh>
    <mesh position={[0.18, 0.05, -0.24]} material={m.iron}><sphereGeometry args={[0.045, 8, 8]} /></mesh>
  </group>);
const Wheel: React.FC<{m: Mats; p: V3}> = ({m, p}) => (
  <group position={p}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={m.woodDark}><cylinderGeometry args={[0.55, 0.55, 0.14, 18]} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={m.iron}><cylinderGeometry args={[0.16, 0.16, 0.18, 10]} /></mesh>
    {[0, 1, 2, 3].map((i) => <Box key={i} p={[0, 0, 0]} s={[0.09, 0.98, 0.15]} m={m.woodLight} rz={i * Math.PI / 4} />)}
  </group>);
/** full horse / frame / parts, in the horse's local frame via group at st.horse */
const Horse: React.FC<{m: Mats; st: Stage; f: number}> = ({m, st, f}) => {
  const h = st.horse;
  if (h.mode === 'none') return null;
  const doorA = -h.door * 1.85;
  return (<>
    <group position={h.p} rotation={[0, h.ry, 0]}>
      {/* keel + floor (the frame, present from the first build frame) */}
      <Box p={[0, 1.92, 0]} s={[4.7, 0.3, 1.7]} m={m.woodDark} />
      <Box p={[0, 0.35, 0]} s={[4.9, 0.22, 1.5]} m={m.woodDark} />
      {h.mode !== 'parts' && <>
        <Box p={[1.7, 0.98, 0.75]} s={[0.36, 1.95, 0.36]} m={m.wood} /><Box p={[1.7, 0.98, -0.75]} s={[0.36, 1.95, 0.36]} m={m.wood} />
        <Box p={[-1.7, 0.98, 0.75]} s={[0.36, 1.95, 0.36]} m={m.wood} /><Box p={[-1.7, 0.98, -0.75]} s={[0.36, 1.95, 0.36]} m={m.wood} />
        <Wheel m={m} p={[1.7, 0.55, 1.02]} /><Wheel m={m} p={[1.7, 0.55, -1.02]} /><Wheel m={m} p={[-1.7, 0.55, 1.02]} /><Wheel m={m} p={[-1.7, 0.55, -1.02]} />
      </>}
      {h.mode === 'parts' && <>
        <Box p={[1.7, 0.98, -0.75]} s={[0.36, 1.95, 0.36]} m={m.wood} /><Box p={[-1.7, 0.98, 0.75]} s={[0.36, 1.95, 0.36]} m={m.wood} />
        <Wheel m={m} p={[1.7, 0.55, -1.02]} /><Wheel m={m} p={[-1.7, 0.55, 1.02]} /><Wheel m={m} p={[-1.7, 0.55, -1.02]} />
        <Box p={[0, 3.0, -0.95]} s={[4.6, 2.2, 0.14]} m={m.wood} />
        <Box p={[2.62, 3.6, 0]} s={[0.5, 1.6, 0.55]} m={m.wood} rz={-0.5} />
      </>}
      {h.mode === 'full' && <>
        <Box p={[0, 3.0, 0.95]} s={[4.6, 2.2, 0.14]} m={m.wood} /><Box p={[0, 3.0, -0.95]} s={[4.6, 2.2, 0.14]} m={m.wood} />
        <Box p={[2.28, 3.0, 0]} s={[0.14, 2.2, 1.8]} m={m.wood} /><Box p={[-2.28, 3.0, 0]} s={[0.14, 2.2, 1.8]} m={m.woodDark} />
        <Box p={[0, 4.12, 0]} s={[4.7, 0.18, 2.05]} m={m.woodDark} />
        {[0.6, 1.5, 2.4, 3.3].map((y, i) => <Box key={i} p={[0, 2.1 + i * 0.62, 1.03]} s={[4.6, 0.07, 0.03]} m={m.woodDark} />)}
        <Box p={[2.62, 3.6, 0]} s={[0.5, 1.6, 0.55]} m={m.wood} rz={-0.5} />
        <HorseHead m={m} p={[3.35, 4.55, 0]} />
        <Box p={[-2.5, 3.6, 0]} s={[0.7, 0.28, 0.3]} m={m.woodDark} rz={0.7} />
        {/* belly door on the +z side, hinged at the top, + rope ladder */}
        <group position={[0, 2.68, 1.02]} rotation={[doorA, 0, 0]}>
          <Box p={[0, -0.66, 0.03]} s={[1.2, 1.32, 0.07]} m={m.woodLight} />
          <Box p={[0, -0.66, 0.08]} s={[1.2, 0.1, 0.03]} m={m.iron} />
        </group>
        {h.ladder > 0 && <group position={[0, 0, 1.15]} scale={[1, h.ladder, 1]}>
          <Box p={[-0.3, 0.85, 0]} s={[0.06, 1.7, 0.06]} m={m.rope} /><Box p={[0.3, 0.85, 0]} s={[0.06, 1.7, 0.06]} m={m.rope} />
          {[0.25, 0.65, 1.05, 1.45].map((y, i) => <Box key={i} p={[0, y, 0]} s={[0.62, 0.05, 0.05]} m={m.rope} />)}
        </group>}
      </>}
    </group>
    {/* assembly parts in world space (build shots) */}
    {st.parts.map((pt) => {
      if (pt.state === 'waiting') return null;
      switch (pt.id) {
        case 'legFR': case 'legBL': return <Box key={pt.id} p={pt.p} s={[0.36, 2.0, 0.36]} m={m.wood} />;
        case 'sideR': return <Box key={pt.id} p={pt.p} s={[4.6, 2.2, 0.14]} m={m.wood} />;
        case 'top': return <Box key={pt.id} p={pt.p} s={[4.7, 0.18, 2.05]} m={m.woodDark} />;
        case 'head': return <HorseHead key={pt.id} m={m} p={pt.p} />;
        case 'wheelF': return <Wheel key={pt.id} m={m} p={pt.p} />;
        case 'door': return <group key={pt.id} position={pt.p} rotation={[pt.tilt, pt.rot, 0]}>
          <Box p={[0, 0, 0]} s={[1.2, 1.32, 0.07]} m={m.woodLight} /><Box p={[0, 0.45, 0.06]} s={[0.3, 0.3, 0.05]} m={m.iron} /></group>;
        default: return null;
      }
    })}
  </>);
};

/** topic gear riding on the kit characters, per shot + role */
const Gear: React.FC<{m: Mats; st: Stage; shot: string}> = ({m, st, shot}) => (
  <>
    {st.people.map((p, i) => {
      const S = LOOKS[p.who].scale ?? 1, head: V3 = [p.p[0], p.p[1] + 1.5 * S, p.p[2]];
      const greek = ['siege', 'climb', 'descend', 'opengates', 'army', 'fell', 'callback'].includes(shot) && ['youngman', 'cop', 'man', 'mechanic', 'rancher'].includes(p.who);
      const tguard = (shot === 'sinon' && ['man', 'rancher'].includes(p.who)) || (['night', 'door', 'descend'].includes(shot) && ['man', 'rancher'].includes(p.who)) || (shot === 'opengates' && ['baker', 'teacher'].includes(p.who));
      const out: React.ReactNode[] = [];
      if (greek || tguard) {
        out.push(<group key="h" position={head}><mesh material={m.bronze}><sphereGeometry args={[0.21 * S, 12, 8, 0, Math.PI * 2, 0, 1.25]} /></mesh>
          <Box p={[0, 0.13 * S, 0]} s={[0.05, 0.14 * S, 0.3 * S]} m={m.red} /></group>);
        out.push(<Cyl key="s" p={[p.p[0] + 0.36 * S, p.p[1] + 1.05 * S, p.p[2]]} r={0.022} h={2.1 * S} m={m.woodDark} />);
        out.push(<mesh key="t" position={[p.p[0] + 0.36 * S, p.p[1] + 2.14 * S, p.p[2]]} material={m.iron}><coneGeometry args={[0.05, 0.18, 6]} /></mesh>);
        if (p.who === 'cop' || p.who === 'man') out.push(<mesh key="d" position={[p.p[0] - 0.4 * S, p.p[1] + 1.0 * S, p.p[2]]} rotation={[0, 0, Math.PI / 2]} material={m.bronze}><cylinderGeometry args={[0.33 * S, 0.33 * S, 0.05, 16]} /></mesh>);
      }
      if (p.who === 'magee' && ['dawn', 'sinon', 'sinon2', 'priest', 'drunk', 'celebrate', 'fell'].includes(shot))
        out.push(<group key="c" position={head}><mesh material={m.bronze}><cylinderGeometry args={[0.2 * S, 0.21 * S, 0.1 * S, 12, 1, true]} /></mesh>
          {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[Math.sin(k / 5 * Math.PI * 2) * 0.19 * S, 0.1 * S, Math.cos(k / 5 * Math.PI * 2) * 0.19 * S]} material={m.bronze}><coneGeometry args={[0.035, 0.1, 4]} /></mesh>)}</group>);
      if (p.who === 'preacher')
        out.push(<mesh key="b" position={head} material={m.cream}><cylinderGeometry args={[0.205 * S, 0.205 * S, 0.07 * S, 12, 1, true]} /></mesh>);
      if (p.who === 'shopper2' && ['odysseus', 'build1', 'build2'].includes(shot))
        out.push(<mesh key="l" position={head} material={m.leaf}><cylinderGeometry args={[0.205 * S, 0.205 * S, 0.06 * S, 12, 1, true]} /></mesh>);
      return <React.Fragment key={i}>{out}</React.Fragment>;
    })}
  </>);

export const SetBefore: React.FC<P> = ({f, st}) => {
  const m = useMatsLocal();
  const mood = MOOD(f), shot = shotAt(f).name;
  return (<>
    {/* ground: the plain + the city floor */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -64]} material={m.ground}><planeGeometry args={[90, 70]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -61]} material={m.path}><planeGeometry args={[7, 26]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -68.5]} material={m.path}><planeGeometry args={[16, 12]} /></mesh>
    {/* TROY: wall, towers, battlements, gate leafs, header/rubble */}
    <Box p={[-8.9, 3.5, -64]} s={[14.2, 7, 1.4]} m={m.stone} /><Box p={[8.9, 3.5, -64]} s={[14.2, 7, 1.4]} m={m.stone} />
    {[-48, -45, -8, -5, 5, 8, 11, 14].map((x) => <Box key={x} p={[x, 7.35, -64]} s={[1.4, 0.7, 1.5]} m={m.stoneDark} />)}
    <Box p={[-3.2, 4.75, -64]} s={[2.8, 9.5, 2.6]} m={m.stoneDark} /><Box p={[3.2, 4.75, -64]} s={[2.8, 9.5, 2.6]} m={m.stoneDark} />
    <Box p={[-3.2, 9.85, -64]} s={[3.2, 0.6, 3.0]} m={m.stone} /><Box p={[3.2, 9.85, -64]} s={[3.2, 0.6, 3.0]} m={m.stone} />
    <group position={[-1.8, 0, -64]} rotation={[0, -st.gateOpen * 1.75, 0]}><Box p={[0.9, 2.3, 0]} s={[1.8, 4.6, 0.18]} m={m.woodDark} /></group>
    <group position={[1.8, 0, -64]} rotation={[0, st.gateOpen * 1.75, 0]}><Box p={[-0.9, 2.3, 0]} s={[1.8, 4.6, 0.18]} m={m.woodDark} /></group>
    {st.header
      ? <Box p={[0, 5.8, -64]} s={[6.8, 2.4, 1.4]} m={m.stone} />
      : <><Box p={[-2.6, 0.35, -62.9]} s={[1.6, 0.7, 1.1]} m={m.stoneDark} /><Box p={[2.7, 0.28, -65.2]} s={[1.3, 0.55, 1.0]} m={m.stoneDark} /><Box p={[0.4, 0.2, -62.7]} s={[0.9, 0.4, 0.8]} m={m.stone} /></>}
    {/* city inside */}
    <Box p={[-8.5, 2.2, -72.7]} s={[5, 4.4, 2.5]} m={m.cream} /><Box p={[-8.5, 4.75, -72.7]} s={[5.6, 0.35, 3.1]} m={m.roof} />
    <Box p={[8.5, 2.2, -72.7]} s={[5, 4.4, 2.5]} m={m.cream} /><Box p={[8.5, 4.75, -72.7]} s={[5.6, 0.35, 3.1]} m={m.roof} />
    <Box p={[6, 1.8, -77.2]} s={[5, 3.6, 2.5]} m={m.cream} /><Box p={[6, 3.95, -77.2]} s={[5.6, 0.35, 3.1]} m={m.roof} />
    {[-6.8, -5.4, -4.0].map((x) => <Cyl key={x} p={[x, 2.2, -75.2]} r={0.28} h={4.4} m={m.cream} />)}
    <Box p={[-5.4, 4.7, -75.2]} s={[3.6, 0.5, 1.2]} m={m.stone} /><Box p={[-5.4, 2.6, -77]} s={[3, 5.2, 3]} m={m.cream} />
    {/* Greek camp: tents, scaffold, plank piles, camp fire */}
    <group position={[-7, 0, -51.4]}><mesh position={[0, 1.3, 0]} material={m.tent}><coneGeometry args={[2.2, 2.6, 4]} /></mesh><Cyl p={[0, 2.9, 0]} r={0.05} h={0.7} m={m.woodDark} /></group>
    <group position={[8, 0, -55.4]}><mesh position={[0, 1.3, 0]} material={m.tentR}><coneGeometry args={[2.2, 2.6, 4]} /></mesh><Cyl p={[0, 2.9, 0]} r={0.05} h={0.7} m={m.woodDark} /></group>
    <group position={[-44, 0, -56.4]}><mesh position={[0, 1.3, 0]} material={m.tent}><coneGeometry args={[2.2, 2.6, 4]} /></mesh><Cyl p={[0, 2.9, 0]} r={0.05} h={0.7} m={m.woodDark} /></group>
    <Box p={[5.6, 0.55, -57.15]} s={[2.8, 0.12, 1.3]} m={m.woodLight} />
    {[4.35, 6.85].map((x) => <React.Fragment key={x}><Box p={[x, 0.5, -56.6]} s={[0.12, 1.0, 0.12]} m={m.woodDark} /><Box p={[x, 0.5, -57.7]} s={[0.12, 1.0, 0.12]} m={m.woodDark} /></React.Fragment>)}
    {[0, 1, 2].map((i) => <Box key={i} p={[5.2, 0.12 + i * 0.2, -50.8]} s={[1.9, 0.16, 0.34]} m={m.woodLight} ry={0.3 + i * 0.12} />)}
    {[0, 1].map((i) => <Box key={i} p={[-0.4, 0.12 + i * 0.2, -55.8]} s={[1.9, 0.16, 0.34]} m={m.woodLight} ry={-0.2 + i * 0.15} />)}
    {(shot === 'odysseus' || shot === 'siege') && <group position={[-0.7, 0.35, -53.8]}>
      <Box p={[0, 0, 0]} s={[0.7, 0.14, 0.18]} m={m.woodDark} rz={0.4} /><Box p={[0, 0, 0]} s={[0.7, 0.14, 0.18]} m={m.woodDark} rz={-0.4} />
      <Flame p={[0, 0.35, 0]} s={1} m={m} flick={f * 0.3} /></group>}
    {/* torches on the towers + inside the city (they come UP with the night mood) */}
    {[[-4.4, -62.6], [4.4, -62.6], [-4.4, -65.4], [4.4, -65.4], [-5.5, -69], [5.5, -69]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}><Cyl p={[0, 1.5, 0]} r={0.05} h={3} m={m.woodDark} />
        <Flame p={[0, 3.2, 0]} s={0.4 + mood * 0.9} m={m} flick={f * 0.3 + i * 2} /></group>))}
    {st.fires && <><Flame p={[-8.5, 5.2, -72.7]} s={2.2} m={m} flick={f * 0.35} /><Flame p={[8.5, 5.2, -72.7]} s={1.8} m={m} flick={f * 0.35 + 3} /><Flame p={[6, 4.4, -77.2]} s={1.5} m={m} flick={f * 0.35 + 6} /></>}
    {/* the horse + assembly + ropes + props + gear */}
    <Horse m={m} st={st} f={f} />
    {st.ropes.map((r, i) => <Rope key={i} a={r[0]} b={r[1]} m={m.rope} />)}
    {st.props.map((pr, i) => pr.kind === 'log'
      ? <group key={i} position={pr.p} rotation={[0, pr.ry, 0]}><mesh rotation={[0, 0, Math.PI / 2]} material={m.woodDark}><cylinderGeometry args={[0.32, 0.38, 3.4, 10]} /></mesh>
          <mesh position={[1.85, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={m.iron}><coneGeometry args={[0.3, 0.5, 10]} /></mesh></group>
      : null)}
    {shot === 'build1' && st.people[0] && (() => { const g = plankGrip.at(f, st.people[0].p, 0);
      return <group position={g.p} rotation={[0, g.ry, 0]}><Box p={[0, 0, 0]} s={[1.9, 0.09, 0.3]} m={m.woodLight} /></group>; })()}
    <Gear m={m} st={st} shot={shot} />
    <Fx ev={st.fx} f={f} />
  </>);
};
export const SetAfter: React.FC<P> = () => null;
