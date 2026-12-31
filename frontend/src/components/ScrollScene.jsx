import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

/*
  One fixed 3D scene behind the whole public website.
  The dumbbell spins and glides left/right as you scroll; rings and particles drift with it.
*/
const M = (extra) => ({ transparent: true, ...extra });

function Rig() {
  const g = useRef();
  useFrame((state, dt) => {
    const mobile = state.size.width < 760;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const p = Math.min(1, y / max);
    const heroT = Math.min(1, y / (vh * 0.85));
    const tx = mobile ? 0 : THREE.MathUtils.lerp(2.4, Math.sin(p * Math.PI * 7) * 2.7, heroT);
    const ty = mobile ? THREE.MathUtils.lerp(1.5, 0, heroT) : 0;
    const k = Math.min(1, dt * 3);
    const o = g.current;
    o.position.x += (tx - o.position.x) * k;
    o.position.y += (ty + Math.sin(state.clock.elapsedTime * 1.1) * 0.12 - o.position.y) * k;
    o.rotation.y = p * Math.PI * 12 + state.clock.elapsedTime * 0.25;
    o.rotation.x = 0.3 + state.pointer.y * 0.3 + p * 2.5;
    o.rotation.z = 0.45 + state.pointer.x * 0.15;
    o.scale.setScalar(THREE.MathUtils.lerp(mobile ? 0.7 : 1, 0.6, heroT));
    const op = THREE.MathUtils.lerp(1, mobile ? 0.16 : 0.24, heroT);
    o.traverse((c) => { if (c.material) c.material.opacity = op; });
  });

  const plate = (x, r, w) => (
    <mesh position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[r, r, w, 48]} />
      <meshStandardMaterial {...M({ color: '#4a5568', metalness: 0.7, roughness: 0.3 })} />
    </mesh>
  );
  return (
    <group ref={g} rotation={[0.3, 0, 0.45]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 3.2, 32]} /><meshStandardMaterial {...M({ color: '#c9d1dc', metalness: 1, roughness: 0.18 })} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.115, 0.115, 1, 32]} /><meshStandardMaterial {...M({ color: '#b6f23f', metalness: 0.3, roughness: 0.5 })} /></mesh>
      {plate(-1.05, 0.72, 0.22)}{plate(-1.32, 0.6, 0.18)}{plate(1.05, 0.72, 0.22)}{plate(1.32, 0.6, 0.18)}
      {[-0.88, 0.88].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.16, 0.16, 0.12, 32]} /><meshStandardMaterial {...M({ color: '#b6f23f', emissive: '#b6f23f', emissiveIntensity: 0.35 })} /></mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.3, 0.012, 16, 160]} /><meshBasicMaterial {...M({ color: '#b6f23f' })} /></mesh>
      <mesh rotation={[1.2, 0.4, 0]}><torusGeometry args={[2.75, 0.008, 16, 160]} /><meshBasicMaterial {...M({ color: '#38bdf8' })} /></mesh>
    </group>
  );
}

function Particles({ count = 320 }) {
  const ref = useRef();
  const pos = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 18; a[i * 3 + 1] = (Math.random() - 0.5) * 12; a[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
    }
    return a;
  }, [count]);
  useFrame((s, dt) => {
    const p = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
    ref.current.rotation.y += dt * 0.03;
    ref.current.position.y = p * 3;
  });
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial size={0.035} color="#dfe7f2" transparent opacity={0.55} />
    </points>
  );
}

function Floaters() {
  const ref = useRef();
  useFrame((s) => {
    const t = s.clock.elapsedTime; const p = window.scrollY * 0.0012;
    ref.current.children.forEach((c, i) => { c.rotation.x = t * (0.3 + i * 0.1) + p; c.rotation.y = t * 0.4; c.position.y = Math.sin(t * 0.6 + i * 2) * 0.6 + (i - 1) * 1.8; });
  });
  return (
    <group ref={ref} position={[-3.6, 0, -2]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[(i % 2) * 1.2, 0, i * -0.6]}><torusGeometry args={[0.35 + i * 0.1, 0.07, 12, 40]} /><meshStandardMaterial {...M({ color: i === 1 ? '#38bdf8' : '#b6f23f', metalness: 0.6, roughness: 0.3, opacity: 0.5 })} /></mesh>
      ))}
    </group>
  );
}

export default function ScrollScene() {
  return (
    <div className="scene-bg" aria-hidden="true">
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 5, 5]} intensity={2.2} />
        <pointLight position={[-4, -2, 3]} intensity={30} color="#b6f23f" />
        <pointLight position={[4, -3, -2]} intensity={25} color="#38bdf8" />
        <Rig /><Floaters /><Particles />
      </Canvas>
    </div>
  );
}
