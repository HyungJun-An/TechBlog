import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox } from '@react-three/drei';

// 캐릭터 두 가지: variant="courier" (데이터 배달부) | "server" (서버 랙 꼬마)

const lerp = (a, b, t) => a + (b - a) * t;

class CanvasErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

function useMouse() {
  const m = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const h = (e) => {
      m.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      m.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', h);
    return () => window.removeEventListener('mousemove', h);
  }, []);
  return m;
}

// 깜빡임: 3.5~5.5초마다 scale.y를 0으로 접었다 펴기
function useBlink(ref) {
  const s = useRef({ t: Math.random() * 3, on: false, p: 0, next: 4 });
  useFrame((_, d) => {
    const b = s.current;
    if (!ref.current) return;
    b.t += d;
    if (!b.on && b.t > b.next) {
      b.on = true;
      b.p = 0;
      b.t = 0;
      b.next = 3.5 + Math.random() * 2;
    }
    if (b.on) {
      b.p += d * 9;
      const y = b.p < 0.5 ? 1 - b.p * 2 : (b.p - 0.5) * 2;
      ref.current.scale.y = Math.max(0.08, y);
      if (b.p >= 1) {
        b.on = false;
        ref.current.scale.y = 1;
      }
    }
  });
}

function useLookAt(ref, mouse, yaw = 0.35, pitch = 0.15) {
  useFrame((_, d) => {
    if (!ref.current) return;
    ref.current.rotation.y = lerp(ref.current.rotation.y, mouse.current.x * yaw, d * 3);
    ref.current.rotation.x = lerp(ref.current.rotation.x, -mouse.current.y * pitch, d * 3);
  });
}

/* ───────────────────── 데이터 배달부 ───────────────────── */

function CourierEye({ x, mouse }) {
  const lid = useRef();
  const pupil = useRef();
  useBlink(lid);
  useFrame((_, d) => {
    if (!pupil.current) return;
    pupil.current.position.x = lerp(pupil.current.position.x, mouse.current.x * 0.04, d * 6);
    pupil.current.position.y = lerp(pupil.current.position.y, mouse.current.y * 0.035, d * 6);
  });
  return (
    <group position={[x, 0.12, 0.83]} ref={lid}>
      <mesh scale={[1, 1.15, 0.5]}>
        <sphereGeometry args={[0.12, 32, 32]} />
        <meshStandardMaterial color="#1c1e24" roughness={0.3} />
      </mesh>
      <group ref={pupil}>
        <mesh position={[0.035, 0.05, 0.06]}>
          <sphereGeometry args={[0.032, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-0.03, -0.035, 0.06]}>
          <sphereGeometry args={[0.014, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}

function Parcel() {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 2) * 0.04;
  });
  return (
    <group ref={ref} position={[0, -0.5, 0.78]} rotation={[0.15, 0, 0]}>
      <RoundedBox args={[0.62, 0.42, 0.36]} radius={0.05} smoothness={4}>
        <meshStandardMaterial color="#d8a56a" roughness={0.75} />
      </RoundedBox>
      {/* 파란 테이프 */}
      <mesh position={[0, 0, 0.182]}>
        <boxGeometry args={[0.1, 0.43, 0.005]} />
        <meshStandardMaterial color="#2f5bd3" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.212, 0]}>
        <boxGeometry args={[0.1, 0.005, 0.37]} />
        <meshStandardMaterial color="#2f5bd3" roughness={0.5} />
      </mesh>
      {/* 송장 라벨 */}
      <mesh position={[0.19, -0.08, 0.182]}>
        <boxGeometry args={[0.16, 0.11, 0.004]} />
        <meshStandardMaterial color="#fbfaf8" />
      </mesh>
    </group>
  );
}

function Courier({ mouse }) {
  const head = useRef();
  useLookAt(head, mouse);
  return (
    <Float speed={1.6} rotationIntensity={0.05} floatIntensity={0.4}>
      <group position={[0, 0.05, 0]}>
        <group ref={head}>
          {/* 몸 = 머리 (동글이) */}
          <mesh scale={[1, 0.92, 0.95]}>
            <sphereGeometry args={[0.9, 64, 64]} />
            <meshStandardMaterial color="#f3efe7" roughness={0.55} />
          </mesh>
          {/* 모자 */}
          <mesh position={[0, 0.62, 0]} rotation={[-0.12, 0, 0]}>
            <sphereGeometry args={[0.56, 48, 48, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#2f5bd3" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.6, 0.42]} rotation={[0.35, 0, 0]} scale={[1, 0.18, 0.75]}>
            <cylinderGeometry args={[0.42, 0.42, 0.12, 40, 1, false, -Math.PI / 2, Math.PI]} />
            <meshStandardMaterial color="#244aae" roughness={0.45} />
          </mesh>
          {/* 모자 배지 */}
          <mesh position={[0, 0.84, 0.36]} rotation={[-0.6, 0, 0]}>
            <circleGeometry args={[0.07, 32]} />
            <meshStandardMaterial color="#fbfaf8" />
          </mesh>
          <CourierEye x={-0.27} mouse={mouse} />
          <CourierEye x={0.27} mouse={mouse} />
          {/* 볼터치 */}
          {[-0.46, 0.46].map((x) => (
            <mesh key={x} position={[x, -0.08, 0.72]} rotation={[0, x * 0.9, 0]}>
              <circleGeometry args={[0.08, 32]} />
              <meshBasicMaterial color="#f2a9a0" transparent opacity={0.55} />
            </mesh>
          ))}
          {/* 입 */}
          <mesh position={[0, -0.08, 0.86]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.055, 0.014, 12, 24, Math.PI]} />
            <meshStandardMaterial color="#1c1e24" />
          </mesh>
        </group>
        {/* 손 */}
        {[-0.38, 0.38].map((x) => (
          <mesh key={x} position={[x, -0.4, 0.92]}>
            <sphereGeometry args={[0.1, 24, 24]} />
            <meshStandardMaterial color="#f3efe7" roughness={0.55} />
          </mesh>
        ))}
        <Parcel />
        {/* 발 */}
        {[-0.3, 0.3].map((x) => (
          <mesh key={x} position={[x, -0.88, 0.15]} scale={[1, 0.55, 1.3]}>
            <sphereGeometry args={[0.16, 24, 24]} />
            <meshStandardMaterial color="#1f2329" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

/* ───────────────────── 서버 랙 꼬마 ───────────────────── */

function LedEye({ x, mouse, happy }) {
  const ref = useRef();
  const inner = useRef();
  useBlink(ref);
  useFrame((_, d) => {
    if (!inner.current) return;
    inner.current.position.x = lerp(inner.current.position.x, mouse.current.x * 0.035, d * 6);
    inner.current.position.y = lerp(inner.current.position.y, mouse.current.y * 0.03, d * 6);
  });
  return (
    <group position={[x, 0.26, 0.38]} ref={ref}>
      <group ref={inner}>
        {happy ? (
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.075, 0.022, 12, 24, Math.PI]} />
            <meshBasicMaterial color="#5ef0a8" />
          </mesh>
        ) : (
          <RoundedBox args={[0.17, 0.22, 0.02]} radius={0.06} smoothness={4}>
            <meshBasicMaterial color="#7fe3ff" />
          </RoundedBox>
        )}
      </group>
    </group>
  );
}

function StatusLeds({ happy }) {
  const leds = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    leds.current.forEach((m, i) => {
      if (!m) return;
      const on = happy || Math.floor(t * 3 + i * 1.7) % 3 !== 0;
      m.material.color.set(happy ? '#5ef0a8' : on ? (i === 2 ? '#ffb54d' : '#5ef0a8') : '#2a3a33');
    });
  });
  return (
    <>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[0, -0.16 - i * 0.14, 0.375]}>
          {/* 슬롯 */}
          <mesh position={[-0.06, 0, 0]}>
            <boxGeometry args={[0.42, 0.04, 0.01]} />
            <meshStandardMaterial color="#454c58" />
          </mesh>
          <mesh position={[0.27, 0, 0.004]} ref={(el) => (leds.current[i] = el)}>
            <circleGeometry args={[0.026, 20]} />
            <meshBasicMaterial color="#5ef0a8" />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Server({ mouse }) {
  const body = useRef();
  const [happy, setHappy] = useState(false);
  useLookAt(body, mouse, 0.4, 0.12);
  return (
    <Float speed={1.4} rotationIntensity={0.04} floatIntensity={0.35}>
      <group
        ref={body}
        position={[0, 0.05, 0]}
        onPointerOver={() => setHappy(true)}
        onPointerOut={() => setHappy(false)}>
        {/* 본체 */}
        <RoundedBox args={[0.92, 1.22, 0.72]} radius={0.14} smoothness={6}>
          <meshStandardMaterial color="#4a5363" roughness={0.5} metalness={0.15} />
        </RoundedBox>
        {/* 얼굴 패널 */}
        <RoundedBox args={[0.74, 1.02, 0.04]} radius={0.08} smoothness={4} position={[0, 0, 0.35]}>
          <meshStandardMaterial color="#232832" roughness={0.35} />
        </RoundedBox>
        <LedEye x={-0.17} mouse={mouse} happy={happy} />
        <LedEye x={0.17} mouse={mouse} happy={happy} />
        <StatusLeds happy={happy} />
        {/* 손잡이 */}
        {[-0.5, 0.5].map((x) => (
          <mesh key={x} position={[x, 0.05, 0.12]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.1, 0.025, 12, 24, Math.PI]} />
            <meshStandardMaterial color="#8b929c" metalness={0.6} roughness={0.3} />
          </mesh>
        ))}
        {/* 케이블 꼬리 + 랜 포트 */}
        <mesh position={[0, 0.72, -0.05]}>
          <cylinderGeometry args={[0.025, 0.025, 0.22, 12]} />
          <meshStandardMaterial color="#2f5bd3" />
        </mesh>
        <RoundedBox args={[0.12, 0.09, 0.09]} radius={0.02} position={[0, 0.86, -0.05]}>
          <meshStandardMaterial color="#2f5bd3" />
        </RoundedBox>
        {/* 발 */}
        {[-0.26, 0.26].map((x) => (
          <RoundedBox key={x} args={[0.2, 0.1, 0.3]} radius={0.04} position={[x, -0.68, 0.04]}>
            <meshStandardMaterial color="#1c2027" />
          </RoundedBox>
        ))}
      </group>
    </Float>
  );
}


/* ───────────────────── 동물: 고양이 / 펭귄 ───────────────────── */

function AnimalEye({ x, y = 0.08, z = 0.8, mouse, r = 0.1 }) {
  const lid = useRef();
  const pupil = useRef();
  useBlink(lid);
  useFrame((_, d) => {
    if (!pupil.current) return;
    pupil.current.position.x = lerp(pupil.current.position.x, mouse.current.x * 0.035, d * 6);
    pupil.current.position.y = lerp(pupil.current.position.y, mouse.current.y * 0.03, d * 6);
  });
  return (
    <group position={[x, y, z]} ref={lid}>
      <mesh scale={[1, 1.12, 0.5]}>
        <sphereGeometry args={[r, 32, 32]} />
        <meshStandardMaterial color="#1b1d22" roughness={0.25} />
      </mesh>
      <group ref={pupil}>
        <mesh position={[r * 0.3, r * 0.42, r * 0.5]}>
          <sphereGeometry args={[r * 0.28, 16, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  );
}

function Laptop({ position = [0, -0.48, 0.72] }) {
  // 캐릭터가 화면을 보고 있으므로, 보는 사람 쪽에서는 노트북 뒷면(로고)이 보인다
  const glow = useRef();
  useFrame(({ clock }) => {
    if (glow.current) glow.current.intensity = 0.18 + Math.sin(clock.getElapsedTime() * 3) * 0.04;
  });
  return (
    <group position={position}>
      {/* 키보드 판 */}
      <RoundedBox args={[0.7, 0.035, 0.42]} radius={0.015} position={[0, -0.13, -0.08]}>
        <meshStandardMaterial color="#cfd2d8" metalness={0.4} roughness={0.35} />
      </RoundedBox>
      {/* 뒷판 (살짝 뒤로 젖혀짐) */}
      <group position={[0, -0.13, 0.12]} rotation={[-0.32, 0, 0]}>
        <RoundedBox args={[0.7, 0.4, 0.025]} radius={0.02} position={[0, 0.2, 0]}>
          <meshStandardMaterial color="#d7dade" metalness={0.45} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.21, 0.014]}>
          <circleGeometry args={[0.045, 24]} />
          <meshStandardMaterial color="#2f5bd3" emissive="#2f5bd3" emissiveIntensity={0.5} />
        </mesh>
      </group>
      {/* 화면 불빛이 얼굴을 비춤 */}
      <pointLight ref={glow} position={[0, 0.45, -0.25]} color="#9fc2ff" intensity={0.18} distance={1.1} />
    </group>
  );
}

function Cat({ mouse }) {
  const head = useRef();
  const tail = useRef();
  const ears = useRef([]);
  useLookAt(head, mouse, 0.35, 0.15);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (tail.current) tail.current.rotation.z = Math.sin(t * 1.6) * 0.35 - 0.3;
    ears.current.forEach((e, i) => {
      if (e) e.rotation.z = (i ? -1 : 1) * (0.25 + (Math.sin(t * 0.7 + i) > 0.97 ? 0.25 : 0));
    });
  });
  const fur = '#f2d3a8';
  const dark = '#e0a868';
  return (
    <Float speed={1.4} rotationIntensity={0.04} floatIntensity={0.3}>
      <group position={[0, -0.05, 0]}>
        {/* 몸 */}
        <mesh position={[0, -0.62, 0]} scale={[1, 0.85, 0.9]}>
          <sphereGeometry args={[0.55, 48, 48]} />
          <meshStandardMaterial color={fur} roughness={0.7} />
        </mesh>
        {/* 꼬리 */}
        <group position={[0.42, -0.85, -0.25]} ref={tail}>
          <mesh position={[0.18, 0.3, 0]} rotation={[0, 0, -0.3]}>
            <capsuleGeometry args={[0.07, 0.55, 8, 16]} />
            <meshStandardMaterial color={dark} roughness={0.7} />
          </mesh>
        </group>
        {/* 머리 */}
        <group ref={head} position={[0, 0.12, 0]}>
          <mesh scale={[1.1, 0.95, 0.95]}>
            <sphereGeometry args={[0.62, 64, 64]} />
            <meshStandardMaterial color={fur} roughness={0.7} />
          </mesh>
          {/* 이마 줄무늬 */}
          {[-0.12, 0, 0.12].map((x) => (
            <mesh key={x} position={[x, 0.5, 0.33]} rotation={[-0.6, 0, 0]} scale={[0.35, 1, 0.3]}>
              <capsuleGeometry args={[0.03, 0.12, 6, 12]} />
              <meshStandardMaterial color={dark} />
            </mesh>
          ))}
          {/* 귀 */}
          {[-1, 1].map((sx, i) => (
            <group key={sx} position={[sx * 0.42, 0.55, 0.05]} ref={(el) => (ears.current[i] = el)}>
              <mesh rotation={[0, 0, 0]}>
                <coneGeometry args={[0.24, 0.42, 4]} />
                <meshStandardMaterial color={fur} roughness={0.7} />
              </mesh>
              <mesh position={[0, -0.02, 0.06]} scale={[0.6, 0.7, 0.4]}>
                <coneGeometry args={[0.2, 0.34, 4]} />
                <meshStandardMaterial color="#f4b4ad" />
              </mesh>
            </group>
          ))}
          <AnimalEye x={-0.24} y={0.06} z={0.55} mouse={mouse} />
          <AnimalEye x={0.24} y={0.06} z={0.55} mouse={mouse} />
          {/* 주둥이 */}
          <mesh position={[0, -0.14, 0.55]} scale={[1.3, 0.85, 0.7]}>
            <sphereGeometry args={[0.12, 32, 32]} />
            <meshStandardMaterial color="#fbf1e2" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.08, 0.64]} scale={[1.2, 0.8, 0.8]}>
            <sphereGeometry args={[0.035, 16, 16]} />
            <meshStandardMaterial color="#e88a86" />
          </mesh>
          {/* 볼 */}
          {[-0.4, 0.4].map((x) => (
            <mesh key={x} position={[x, -0.1, 0.48]} rotation={[0, x, 0]}>
              <circleGeometry args={[0.07, 24]} />
              <meshBasicMaterial color="#f29b93" transparent opacity={0.45} />
            </mesh>
          ))}
          {/* 수염 */}
          {[-1, 1].map((sx) =>
            [0, 1].map((k) => (
              <mesh key={sx + '' + k} position={[sx * 0.3, -0.12 - k * 0.05, 0.56]} rotation={[0, 0, sx * (0.08 - k * 0.12)]}>
                <boxGeometry args={[0.22, 0.008, 0.008]} />
                <meshBasicMaterial color="#8a6a4a" />
              </mesh>
            ))
          )}
        </group>
        {/* 앞발 */}
        {[-0.26, 0.26].map((x) => (
          <mesh key={x} position={[x, -0.66, 0.7]} scale={[1, 0.8, 1]}>
            <sphereGeometry args={[0.1, 24, 24]} />
            <meshStandardMaterial color="#fbf1e2" roughness={0.7} />
          </mesh>
        ))}
        <Laptop position={[0, -0.55, 0.78]} />
      </group>
    </Float>
  );
}

function Penguin({ mouse }) {
  const body = useRef();
  const wings = useRef([]);
  useLookAt(body, mouse, 0.35, 0.1);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    wings.current.forEach((w, i) => {
      if (w) w.rotation.z = (i ? -1 : 1) * (0.25 + Math.max(0, Math.sin(t * 6)) * 0.12 * (Math.sin(t * 0.8) > 0.6 ? 1 : 0));
    });
  });
  return (
    <Float speed={1.4} rotationIntensity={0.04} floatIntensity={0.3}>
      <group ref={body} position={[0, -0.1, 0]}>
        <mesh scale={[0.95, 1.12, 0.9]}>
          <sphereGeometry args={[0.72, 64, 64]} />
          <meshStandardMaterial color="#2b3140" roughness={0.6} />
        </mesh>
        {/* 배 */}
        <mesh position={[0, -0.12, 0.22]} scale={[0.75, 0.92, 0.7]}>
          <sphereGeometry args={[0.72, 64, 64]} />
          <meshStandardMaterial color="#f7f4ee" roughness={0.7} />
        </mesh>
        {/* 얼굴 흰 부분 */}
        <mesh position={[0, 0.32, 0.36]} scale={[0.85, 0.6, 0.6]}>
          <sphereGeometry args={[0.5, 48, 48]} />
          <meshStandardMaterial color="#f7f4ee" roughness={0.7} />
        </mesh>
        <AnimalEye x={-0.18} y={0.38} z={0.62} mouse={mouse} r={0.085} />
        <AnimalEye x={0.18} y={0.38} z={0.62} mouse={mouse} r={0.085} />
        {/* 부리 */}
        <mesh position={[0, 0.24, 0.68]} rotation={[Math.PI / 2, 0, 0]} scale={[1.3, 1, 0.7]}>
          <coneGeometry args={[0.07, 0.14, 24]} />
          <meshStandardMaterial color="#f2a23a" roughness={0.5} />
        </mesh>
        {/* 볼 */}
        {[-0.32, 0.32].map((x) => (
          <mesh key={x} position={[x, 0.24, 0.58]} rotation={[0, x, 0]}>
            <circleGeometry args={[0.06, 24]} />
            <meshBasicMaterial color="#f29b93" transparent opacity={0.45} />
          </mesh>
        ))}
        {/* 비니 */}
        <mesh position={[0, 0.62, 0]} rotation={[-0.1, 0, 0]}>
          <sphereGeometry args={[0.5, 48, 48, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#2f5bd3" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.64, 0.02]} rotation={[Math.PI / 2 - 0.1, 0, 0]}>
          <torusGeometry args={[0.47, 0.06, 16, 48]} />
          <meshStandardMaterial color="#244aae" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.13, -0.04]}>
          <sphereGeometry args={[0.09, 24, 24]} />
          <meshStandardMaterial color="#fbfaf8" roughness={0.9} />
        </mesh>
        {/* 날개 */}
        {[-1, 1].map((sx, i) => (
          <group key={sx} position={[sx * 0.66, -0.05, 0]} ref={(el) => (wings.current[i] = el)}>
            <mesh position={[0, -0.18, 0]} scale={[0.35, 1, 0.6]}>
              <sphereGeometry args={[0.3, 32, 32]} />
              <meshStandardMaterial color="#2b3140" roughness={0.6} />
            </mesh>
          </group>
        ))}
        {/* 발 */}
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} position={[x, -0.82, 0.25]} scale={[1, 0.35, 1.4]}>
            <sphereGeometry args={[0.13, 24, 24]} />
            <meshStandardMaterial color="#f2a23a" roughness={0.5} />
          </mesh>
        ))}
        <Laptop position={[0, -0.4, 0.85]} />
      </group>
    </Float>
  );
}

/* ───────────────────── 씬 / 래퍼 ───────────────────── */

function Scene({ variant }) {
  const mouse = useMouse();
  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 4, 5]} intensity={1.1} />
      <directionalLight position={[-4, 2, 3]} intensity={0.35} color="#c9d6f9" />
      {variant === 'server' ? <Server mouse={mouse} /> : variant === 'cat' ? <Cat mouse={mouse} /> : variant === 'penguin' ? <Penguin mouse={mouse} /> : <Courier mouse={mouse} />}
    </>
  );
}

export default function HeroCharacter({ variant = 'courier' }) {
  const [opacity, setOpacity] = useState(1);
  useEffect(() => {
    const h = () => setOpacity(Math.max(0, 1 - window.scrollY / 500));
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);
  return (
    <div style={{ width: '100%', height: '100%', opacity, pointerEvents: opacity < 0.1 ? 'none' : 'auto' }}>
      <CanvasErrorBoundary>
        <Canvas
          camera={{ position: [0, 0, 3.6], fov: 45 }}
          style={{ background: 'transparent', width: '100%', height: '100%' }}
          gl={{ alpha: true, antialias: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: true }}
          dpr={[1, 1.5]}>
          <Scene variant={variant} />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
