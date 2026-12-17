"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

// A slow 3D dependency graph, fixed behind the whole site. Nodes drift inside the view, nearby nodes are joined by thin lines
// that fade with distance, a few nodes are brand green, and every few seconds a pulse walks a path
// of edges and lights the nodes it reaches (like siftwise picking the tests a change can break).
// Colours are written straight to the shaders as sRGB, no lighting.

type Props = { active: boolean; reduced: boolean; dark: boolean; count: number; onReady: () => void };

const PALETTE = {
  dark: { node: [1, 1, 1], nodeA: 0.7, line: [1, 1, 1], lineA: 0.22, green: [0.714, 0.953, 0.416], size: 1 },
  // light: points #1a1a1a, lines #2a2a2a, green #3f7d12, points 1.3x larger
  light: { node: [0.102, 0.102, 0.102], nodeA: 0.55, line: [0.165, 0.165, 0.165], lineA: 0.22, green: [0.247, 0.49, 0.071], size: 1.3 },
} as const;

const pointVert = /* glsl */ `
  attribute float aSize;
  attribute vec4 aColor;
  varying vec4 vColor;
  uniform float uDpr;
  void main() {
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uDpr * (10.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const pointFrag = /* glsl */ `
  varying vec4 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(0.5, 0.32, d));
  }
`;
const lineVert = /* glsl */ `
  attribute vec4 aColor;
  varying vec4 vColor;
  void main() {
    vColor = aColor;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const lineFrag = /* glsl */ `
  varying vec4 vColor;
  void main() { gl_FragColor = vColor; }
`;

const PULSE_EVERY = 3.2; // seconds between pulses
const PULSE_SPEED = 5; // hops per second
const PULSE_HOPS = 7;

function Graph({ count, reduced, dark }: { count: number; reduced: boolean; dark: boolean }) {
  const { viewport, gl, invalidate } = useThree();
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const darkRef = useRef(dark);
  darkRef.current = dark;

  const sim = useMemo(() => {
    const w = viewport.width;
    const h = viewport.height;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * w;
      pos[i * 3 + 1] = (Math.random() - 0.5) * h;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3;
      vel[i * 3] = (Math.random() - 0.5) * 0.12;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.12;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.06;
    }
    const green = new Uint8Array(count);
    for (let i = 0; i < Math.max(3, Math.round(count * 0.06)); i++) green[Math.floor(Math.random() * count)] = 1;
    const maxEdges = (count * (count - 1)) / 2;
    return {
      pos,
      vel,
      green,
      heat: new Float32Array(count),
      // the extra point at index `count` is the pulse head
      pPos: new Float32Array((count + 1) * 3),
      pCol: new Float32Array((count + 1) * 4),
      pSize: new Float32Array(count + 1),
      lPos: new Float32Array(maxEdges * 6),
      lCol: new Float32Array(maxEdges * 8),
      pulse: null as null | { path: number[]; t: number },
      nextPulse: 1.2,
      time: 0,
    };
    // Positions are seeded once; later resizes only change the bounds.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  const pointsGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(sim.pPos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aColor", new THREE.BufferAttribute(sim.pCol, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aSize", new THREE.BufferAttribute(sim.pSize, 1).setUsage(THREE.DynamicDrawUsage));
    return g;
  }, [sim]);
  const linesGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(sim.lPos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aColor", new THREE.BufferAttribute(sim.lCol, 4).setUsage(THREE.DynamicDrawUsage));
    return g;
  }, [sim]);
  const pointsMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: pointVert,
        fragmentShader: pointFrag,
        uniforms: { uDpr: { value: gl.getPixelRatio() } },
        transparent: true,
        depthWrite: false,
      }),
    [gl],
  );
  const linesMat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: lineVert, fragmentShader: lineFrag, transparent: true, depthWrite: false }),
    [],
  );

  useEffect(() => () => {
    pointsGeo.dispose();
    linesGeo.dispose();
    pointsMat.dispose();
    linesMat.dispose();
  }, [pointsGeo, linesGeo, pointsMat, linesMat]);

  // Parallax follows the mouse anywhere on the page (the canvas itself takes no pointer events).
  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  // A still frame has to be redrawn when the theme changes.
  useEffect(() => invalidate(), [dark, invalidate]);

  useFrame((state, rawDelta) => {
    const s = sim;
    const delta = reduced ? 0 : Math.min(rawDelta, 0.05);
    s.time += delta;
    const t = s.time;
    const hw = viewport.width / 2 + 0.5;
    const hh = viewport.height / 2 + 0.5;
    const pal = darkRef.current ? PALETTE.dark : PALETTE.light;
    const threshold = Math.sqrt((viewport.width * viewport.height) / count) * 1.45;

    // drift, bouncing off the edges of the view
    for (let i = 0; i < count; i++) {
      const o = i * 3;
      s.pos[o] += s.vel[o] * delta;
      s.pos[o + 1] += s.vel[o + 1] * delta;
      s.pos[o + 2] += s.vel[o + 2] * delta;
      if (Math.abs(s.pos[o]) > hw) s.vel[o] = -Math.sign(s.pos[o]) * Math.abs(s.vel[o]);
      if (Math.abs(s.pos[o + 1]) > hh) s.vel[o + 1] = -Math.sign(s.pos[o + 1]) * Math.abs(s.vel[o + 1]);
      if (Math.abs(s.pos[o + 2]) > 1.5) s.vel[o + 2] = -Math.sign(s.pos[o + 2]) * Math.abs(s.vel[o + 2]);
    }

    const dist = (a: number, b: number) => {
      const dx = s.pos[a * 3] - s.pos[b * 3];
      const dy = s.pos[a * 3 + 1] - s.pos[b * 3 + 1];
      const dz = s.pos[a * 3 + 2] - s.pos[b * 3 + 2];
      return Math.sqrt(dx * dx + dy * dy + dz * dz);
    };

    // pulse: walk from a random node to its nearest unvisited neighbours
    let head: [number, number, number] | null = null;
    if (!reduced) {
      s.nextPulse -= delta;
      if (!s.pulse && s.nextPulse <= 0) {
        const path = [Math.floor(Math.random() * count)];
        while (path.length <= PULSE_HOPS) {
          const from = path[path.length - 1];
          let best = -1;
          let bestD = threshold;
          for (let j = 0; j < count; j++) {
            if (path.includes(j)) continue;
            const d = dist(from, j);
            if (d < bestD) {
              bestD = d;
              best = j;
            }
          }
          if (best < 0) break;
          path.push(best);
        }
        if (path.length > 2) s.pulse = { path, t: 0 };
        s.nextPulse = PULSE_EVERY;
      }
      if (s.pulse) {
        const p = s.pulse;
        p.t += delta * PULSE_SPEED;
        const hop = Math.floor(p.t);
        for (let k = 0; k <= Math.min(hop, p.path.length - 1); k++) s.heat[p.path[k]] = Math.max(s.heat[p.path[k]], k === hop ? 1 : s.heat[p.path[k]]);
        if (hop < p.path.length - 1) {
          const a = p.path[hop] * 3;
          const b = p.path[hop + 1] * 3;
          const f = p.t - hop;
          head = [s.pos[a] + (s.pos[b] - s.pos[a]) * f, s.pos[a + 1] + (s.pos[b + 1] - s.pos[a + 1]) * f, s.pos[a + 2] + (s.pos[b + 2] - s.pos[a + 2]) * f];
        } else {
          s.pulse = null;
        }
      }
      for (let i = 0; i < count; i++) s.heat[i] = Math.max(0, s.heat[i] - delta * 0.55);
    }

    // points
    for (let i = 0; i < count; i++) {
      s.pPos.set(s.pos.subarray(i * 3, i * 3 + 3), i * 3);
      const g = s.green[i] ? 1 : s.heat[i];
      const c = i * 4;
      s.pCol[c] = pal.node[0] + (pal.green[0] - pal.node[0]) * g;
      s.pCol[c + 1] = pal.node[1] + (pal.green[1] - pal.node[1]) * g;
      s.pCol[c + 2] = pal.node[2] + (pal.green[2] - pal.node[2]) * g;
      s.pCol[c + 3] = pal.nodeA + (1 - pal.nodeA) * g;
      s.pSize[i] = (3 + 3 * g) * pal.size;
    }
    const hc = count * 4;
    if (head) {
      s.pPos.set(head, count * 3);
      s.pCol.set([...pal.green, 1], hc);
      s.pSize[count] = 8 * pal.size;
    } else {
      s.pCol[hc + 3] = 0;
    }

    // edges between nearby nodes, fading with distance; lit green where both ends are lit
    let e = 0;
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const d = dist(i, j);
        if (d > threshold) continue;
        const fade = 1 - d / threshold;
        const g = Math.min(s.heat[i], s.heat[j]);
        const r = pal.line[0] + (pal.green[0] - pal.line[0]) * g;
        const gg = pal.line[1] + (pal.green[1] - pal.line[1]) * g;
        const b = pal.line[2] + (pal.green[2] - pal.line[2]) * g;
        const a = fade * (pal.lineA + (0.9 - pal.lineA) * g);
        s.lPos.set(s.pos.subarray(i * 3, i * 3 + 3), e * 6);
        s.lPos.set(s.pos.subarray(j * 3, j * 3 + 3), e * 6 + 3);
        s.lCol.set([r, gg, b, a, r, gg, b, a], e * 8);
        e++;
      }
    }
    linesGeo.setDrawRange(0, e * 2);
    for (const geo of [pointsGeo, linesGeo]) {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aColor.needsUpdate = true;
    }
    pointsGeo.attributes.aSize.needsUpdate = true;

    // slow camera drift, scroll parallax and mouse parallax
    if (!reduced) {
      // scroll: one screen of scrolling turns the graph a little and lifts the camera
      const sc = window.scrollY / window.innerHeight;
      state.camera.position.x = Math.sin(t * 0.06) * 0.6;
      state.camera.position.y = Math.cos(t * 0.05) * 0.4 - Math.sin(sc * 0.35) * 0.8;
      state.camera.lookAt(0, 0, 0);
      if (group.current) {
        const ty = pointer.current.x * 0.18 + sc * 0.06;
        const tx = pointer.current.y * 0.12 + Math.sin(sc * 0.25) * 0.12;
        group.current.rotation.y += (ty - group.current.rotation.y) * 0.04;
        group.current.rotation.x += (tx - group.current.rotation.x) * 0.04;
        group.current.rotation.z = sc * 0.015;
      }
    }
  });

  return (
    <group ref={group}>
      <lineSegments geometry={linesGeo} material={linesMat} frustumCulled={false} />
      <points geometry={pointsGeo} material={pointsMat} frustumCulled={false} />
    </group>
  );
}

export default function NetworkScene({ active, reduced, dark, count, onReady }: Props) {
  return (
    <Canvas
      // Reduced motion: one still frame. Off screen or tab hidden: no frames at all.
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 10], fov: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={() => onReady()}
      style={{ pointerEvents: "none" }}
    >
      <Graph count={count} reduced={reduced} dark={dark} />
    </Canvas>
  );
}
