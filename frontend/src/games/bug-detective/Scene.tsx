// Scene.tsx
import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type MutableRefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export type RacerMeta = {
  id: string;
  name: string;
  color: string;
  isPlayer?: boolean;
};

/** Mutable race state: read inside useFrame, so React never re-renders the canvas. */
export type RaceState = {
  start: number;
  end: number | null;
  textLen: number;
  speeds: Record<string, number>;
  player: number;
};
type RaceRef = MutableRefObject<RaceState>;

export const TRACK = 140;
const LANE = 2.4;
const LANES = 5;
const ROAD_W = LANE * LANES + 1;
const laneX = (i: number) => (i - (LANES - 1) / 2) * LANE;
const clamp = THREE.MathUtils.clamp;
const damp = THREE.MathUtils.damp;

export function progressOf(race: RaceState, r: RacerMeta, now: number) {
  if (r.isPlayer) return race.player;
  const v = race.speeds[r.id];
  if (!v || !race.start) return 0;
  const sec = ((race.end ?? now) - race.start) / 1000;
  return Math.min(1, (((v * 5) / 60) * sec) / race.textLen);
}

/** Higher = better. Finished racers are ordered by finish time. */
export function rankScore(race: RaceState, r: RacerMeta, now: number) {
  const p = progressOf(race, r, now);
  if (p < 1) return p;
  const fin = r.isPlayer
    ? ((race.end ?? now) - race.start) / 1000
    : race.textLen / ((race.speeds[r.id] * 5) / 60);
  return 1 + 1 / (1 + fin);
}

/* ---------- shared geometry / materials (created once) ---------- */
const G = {
  body: new THREE.BoxGeometry(1.5, 0.45, 2.8),
  cab: new THREE.BoxGeometry(1.1, 0.4, 1.3),
  spoiler: new THREE.BoxGeometry(1.6, 0.1, 0.35),
  stripe: new THREE.BoxGeometry(0.16, 0.02, 2.6),
  wheel: new THREE.CylinderGeometry(0.32, 0.32, 0.25, 14).rotateZ(Math.PI / 2),
  tail: new THREE.BoxGeometry(1.3, 0.1, 0.05),
  head: new THREE.BoxGeometry(0.34, 0.14, 0.05),
  under: new THREE.PlaneGeometry(2.1, 3.6),
  flame: new THREE.BoxGeometry(0.3, 0.16, 1).translate(0, 0, 0.5),
};
const M = {
  glass: new THREE.MeshStandardMaterial({
    color: "#0f1646",
    roughness: 0.15,
    metalness: 0.6,
  }),
  tire: new THREE.MeshStandardMaterial({ color: "#0b0b12" }),
  stripe: new THREE.MeshBasicMaterial({ color: "#ffffff" }),
  tail: new THREE.MeshBasicMaterial({ color: "#ff2d55", toneMapped: false }),
  head: new THREE.MeshBasicMaterial({ color: "#e8fbff", toneMapped: false }),
  flame: new THREE.MeshBasicMaterial({
    color: "#ff9a3c",
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  }),
};

function makeLabel(name: string, color: string, me: boolean) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d")!;
  const label = (me ? "★ " : "") + name;
  g.font = `800 ${me ? 58 : 50}px Inter, system-ui, sans-serif`;
  const w = Math.min(496, g.measureText(label).width + 64);
  g.fillStyle = "rgba(10,6,34,0.88)";
  g.beginPath();
  g.roundRect((512 - w) / 2, 22, w, 84, 42);
  g.fill();
  g.lineWidth = 6;
  g.strokeStyle = color;
  g.stroke();
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(label, 256, 66);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeSun() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#fff27a");
  grd.addColorStop(0.5, "#ff5fa2");
  grd.addColorStop(1, "#8b5cf6");
  g.fillStyle = grd;
  g.beginPath();
  g.arc(256, 256, 250, 0, Math.PI * 2);
  g.fill();
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 7; i++) g.fillRect(0, 290 + i * 30, 512, 4 + i * 3.5);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeChecker() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 16;
  const g = c.getContext("2d")!;
  for (let x = 0; x < 32; x++)
    for (let y = 0; y < 4; y++) {
      g.fillStyle = (x + y) % 2 ? "#fff" : "#111";
      g.fillRect(x * 4, y * 4, 4, 4);
    }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  return t;
}

/* ---------- instanced boxes: one draw call per group ---------- */
type Item = {
  p: [number, number, number];
  s: [number, number, number];
  c: string;
};

function Inst({ items, basic }: { items: Item[]; basic?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const m = ref.current;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p);
      o.scale.set(...it.s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, col.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh
      ref={ref}
      args={[null!, null!, items.length]}
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      {basic ? (
        <meshBasicMaterial toneMapped={false} />
      ) : (
        <meshStandardMaterial roughness={0.85} />
      )}
    </instancedMesh>
  );
}

function World() {
  const w = useMemo(() => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pal = ["#2d1f6e", "#3b2a8f", "#241a5c", "#4c2f9e"];
    const neon = ["#22e3ff", "#ff3d9a", "#ffc933"];
    const lit = ["#ffd9a0", "#ff9ad5", "#8ff3ff"];
    const bodies: Item[] = [];
    const wins: Item[] = [];
    const roofs: Item[] = [];
    for (let z = 30; z > -TRACK - 90; z -= 7)
      for (const side of [-1, 1]) {
        const bw = 4 + rnd() * 4;
        const h = 8 + rnd() * 30;
        const x = side * (ROAD_W / 2 + 6 + rnd() * 10);
        const zz = z + rnd() * 2;
        bodies.push({
          p: [x, h / 2, zz],
          s: [bw, h, 5],
          c: pal[Math.floor(rnd() * 4)],
        });
        roofs.push({
          p: [x, h + 0.08, zz],
          s: [bw + 0.2, 0.16, 5.2],
          c: neon[Math.floor(rnd() * 3)],
        });
        const fx = x - side * (bw / 2 + 0.03);
        const color = lit[Math.floor(rnd() * 3)];
        for (let y = 2.5; y < h - 1; y += 3.2)
          if (rnd() > 0.35)
            wins.push({ p: [fx, y, zz], s: [0.06, 1, 3.6], c: color });
      }

    const dashes: Item[] = [];
    for (let z = 20; z > -TRACK - 60; z -= 6)
      for (let i = 0; i < LANES - 1; i++)
        dashes.push({
          p: [(i - (LANES - 2) / 2) * LANE, 0.012, z],
          s: [0.14, 0.02, 2.5],
          c: "#e8e6ff",
        });

    const poles: Item[] = [];
    const lamps: Item[] = [];
    for (let z = 10; z > -TRACK - 60; z -= 14)
      for (const side of [-1, 1]) {
        const x = side * (ROAD_W / 2 + 1.4);
        poles.push({ p: [x, 3, z], s: [0.16, 6, 0.16], c: "#2a2750" });
        poles.push({
          p: [x - side * 0.6, 6, z],
          s: [1.4, 0.12, 0.2],
          c: "#2a2750",
        });
        lamps.push({
          p: [x - side * 1.25, 5.92, z],
          s: [0.6, 0.1, 0.5],
          c: "#ffe2a8",
        });
      }

    const len = TRACK + 200;
    const edge: Item[] = [
      {
        p: [-(ROAD_W / 2 + 0.15), 0.09, -TRACK / 2],
        s: [0.3, 0.18, len],
        c: "#22e3ff",
      },
      {
        p: [ROAD_W / 2 + 0.15, 0.09, -TRACK / 2],
        s: [0.3, 0.18, len],
        c: "#ff3d9a",
      },
      {
        p: [-(ROAD_W / 2 + 0.6), 7, -TRACK - 1.5],
        s: [0.5, 14, 0.5],
        c: "#ff3d9a",
      },
      {
        p: [ROAD_W / 2 + 0.6, 7, -TRACK - 1.5],
        s: [0.5, 14, 0.5],
        c: "#22e3ff",
      },
      { p: [0, 14, -TRACK - 1.5], s: [ROAD_W + 1.7, 0.5, 0.5], c: "#ffc933" },
    ];
    return { bodies, wins, roofs, dashes, poles, lamps, edge, len };
  }, []);

  const checker = useMemo(makeChecker, []);
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -TRACK / 2]}>
        <planeGeometry args={[ROAD_W, w.len]} />
        <meshStandardMaterial color="#201c3a" roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -250]}>
        <planeGeometry args={[500, 700]} />
        <meshStandardMaterial color="#120b32" />
      </mesh>
      <Inst items={w.bodies} />
      <Inst items={w.wins} basic />
      <Inst items={w.roofs} basic />
      <Inst items={w.poles} />
      <Inst items={w.lamps} basic />
      <Inst items={w.dashes} basic />
      <Inst items={w.edge} basic />
      <mesh position={[0, 12.8, -TRACK - 1.5]}>
        <planeGeometry args={[ROAD_W + 1, 1.3]} />
        <meshBasicMaterial map={checker} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -TRACK - 1.5]}>
        <planeGeometry args={[ROAD_W, 2]} />
        <meshBasicMaterial map={checker} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.8]}>
        <planeGeometry args={[ROAD_W, 1]} />
        <meshBasicMaterial map={checker} />
      </mesh>
    </>
  );
}

/** Stars + synthwave sun, glued to the camera's z so they sit "at infinity". */
function Sky() {
  const g = useRef<THREE.Group>(null!);
  const { camera } = useThree();
  const sun = useMemo(makeSun, []);
  const stars = useMemo(() => {
    const n = 450;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const az = (Math.random() - 0.5) * Math.PI * 1.5;
      const el = 0.08 + Math.random() * 0.7;
      const r = 170;
      a[i * 3] = r * Math.cos(el) * Math.sin(az);
      a[i * 3 + 1] = r * Math.sin(el);
      a[i * 3 + 2] = -r * Math.cos(el) * Math.cos(az);
    }
    return a;
  }, []);
  useFrame(() => {
    g.current.position.z = camera.position.z;
  });
  return (
    <group ref={g}>
      <mesh position={[0, 30, -165]}>
        <planeGeometry args={[70, 70]} />
        <meshBasicMaterial
          map={sun}
          transparent
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </mesh>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={1.3}
          color="#ffffff"
          fog={false}
          sizeAttenuation
          transparent
          opacity={0.85}
        />
      </points>
    </group>
  );
}

/** Streaks flying past the camera; opacity follows real speed. */
function Speed({ speed }: { speed: MutableRefObject<number> }) {
  const g = useRef<THREE.Group>(null!);
  const pts = useRef<THREE.Points>(null!);
  const mat = useRef<THREE.PointsMaterial>(null!);
  const { camera } = useThree();
  const arr = useMemo(() => {
    const n = 140;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = (Math.random() - 0.5) * 26;
      a[i * 3 + 1] = 0.3 + Math.random() * 7;
      a[i * 3 + 2] = -Math.random() * 70;
    }
    return a;
  }, []);
  useFrame((_, dt) => {
    g.current.position.z = camera.position.z;
    const v = speed.current;
    const step = (10 + v * 1.4) * dt;
    for (let i = 2; i < arr.length; i += 3) {
      arr[i] += step;
      if (arr[i] > 8) arr[i] -= 78;
    }
    pts.current.geometry.attributes.position.needsUpdate = true;
    mat.current.opacity = damp(
      mat.current.opacity,
      clamp(v / 30, 0, 0.7),
      4,
      dt,
    );
  });
  return (
    <group ref={g}>
      <points ref={pts} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[arr, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={mat}
          size={0.09}
          color="#c9c0ff"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function Car({
  racer,
  lane,
  race,
}: {
  racer: RacerMeta;
  lane: number;
  race: RaceRef;
}) {
  const g = useRef<THREE.Group>(null!);
  const flames = useRef<THREE.Group>(null!);
  const vel = useRef(0);
  const body = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: racer.color,
        roughness: 0.35,
        metalness: 0.3,
      }),
    [racer.color],
  );
  const glow = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: racer.color,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [racer.color],
  );
  const label = useMemo(
    () => makeLabel(racer.name, racer.color, !!racer.isPlayer),
    [racer.name, racer.color, racer.isPlayer],
  );
  useEffect(
    () => () => {
      body.dispose();
      glow.dispose();
      label.dispose();
    },
    [body, glow, label],
  );

  useFrame((s, dt) => {
    const target = -progressOf(race.current, racer, performance.now()) * TRACK;
    const z0 = g.current.position.z;
    const z = damp(z0, target, 8, dt);
    g.current.position.z = z;
    vel.current = damp(
      vel.current,
      Math.abs(z - z0) / Math.max(dt, 1e-4),
      6,
      dt,
    );
    const v = vel.current;
    flames.current.scale.set(1, 1, clamp(v * 0.12, 0.05, 1.8));
    g.current.rotation.z =
      Math.sin(s.clock.elapsedTime * 14 + lane) * 0.008 * clamp(v / 6, 0, 1);
  });

  const me = !!racer.isPlayer;
  return (
    <group ref={g} position={[laneX(lane), 0.35, 0]}>
      <mesh geometry={G.body} material={body} position={[0, 0.15, 0]} />
      <mesh geometry={G.cab} material={M.glass} position={[0, 0.55, 0.2]} />
      <mesh geometry={G.spoiler} material={body} position={[0, 0.62, 1.3]} />
      <mesh
        geometry={G.stripe}
        material={M.stripe}
        position={[0, 0.39, -0.1]}
      />
      {[
        [-0.8, 0.9],
        [0.8, 0.9],
        [-0.8, -0.9],
        [0.8, -0.9],
      ].map(([x, z], i) => (
        <mesh
          key={i}
          geometry={G.wheel}
          material={M.tire}
          position={[x, -0.1, z]}
        />
      ))}
      <mesh geometry={G.tail} material={M.tail} position={[0, 0.22, 1.41]} />
      <mesh geometry={G.head} material={M.head} position={[0.5, 0.2, -1.41]} />
      <mesh geometry={G.head} material={M.head} position={[-0.5, 0.2, -1.41]} />
      <mesh
        geometry={G.under}
        material={glow}
        position={[0, -0.2, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
      <group ref={flames} position={[0, 0.05, 1.4]}>
        <mesh geometry={G.flame} material={M.flame} position={[-0.4, 0, 0]} />
        <mesh geometry={G.flame} material={M.flame} position={[0.4, 0, 0]} />
      </group>
      <sprite position={[0, 2, 0]} scale={me ? [5, 1.25, 1] : [4.2, 1.05, 1]}>
        <spriteMaterial
          map={label}
          transparent
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

function Rig({
  race,
  speed,
}: {
  race: RaceRef;
  speed: MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const prev = useRef(8);
  useFrame((_, dt) => {
    if (dt <= 0) return;
    const z = damp(cam.position.z, -race.current.player * TRACK + 8, 5, dt);
    const v = Math.abs(z - prev.current) / dt;
    prev.current = z;
    speed.current = damp(speed.current, v, 5, dt);
    cam.position.set(0, 3.4, z);
    cam.lookAt(0, 1.1, z - 18);
    const fov = 58 + clamp(speed.current * 0.35, 0, 14);
    if (Math.abs(cam.fov - fov) > 0.05) {
      cam.fov = damp(cam.fov, fov, 4, dt);
      cam.updateProjectionMatrix();
    }
  });
  return null;
}

function Scene({ racers, race }: { racers: RacerMeta[]; race: RaceRef }) {
  const speed = useRef(0);
  return (
    <Canvas
      camera={{ fov: 58, position: [0, 3.4, 8], near: 0.1, far: 260 }}
      dpr={[1, 1.25]}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        stencil: false,
      }}
      performance={{ min: 0.5 }}
      style={{ pointerEvents: "none" }}
    >
      <color attach="background" args={["#160d3d"]} />
      <fog attach="fog" args={["#160d3d", 30, 120]} />
      <ambientLight intensity={0.85} color="#b9a8ff" />
      <directionalLight
        position={[-10, 20, 10]}
        intensity={1.1}
        color="#ffc4ec"
      />
      <Sky />
      <World />
      {racers.map((r, i) => (
        <Car key={r.id} racer={r} lane={i} race={race} />
      ))}
      <Speed speed={speed} />
      <Rig race={race} speed={speed} />
    </Canvas>
  );
}

export default memo(Scene);
