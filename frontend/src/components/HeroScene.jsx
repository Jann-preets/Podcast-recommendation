import { useRef, useMemo, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Stars, OrbitControls, MeshDistortMaterial } from '@react-three/drei'

// FIX: Sphere from drei does NOT forward refs reliably — use raw <mesh> with sphereGeometry
function FloatingOrb({ position, color, speed = 1, distort = 0.4 }) {
  const meshRef = useRef()
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.2 * speed
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3 * speed
    }
  })
  return (
    <Float speed={speed * 1.5} rotationIntensity={0.5} floatIntensity={1.5}>
      <mesh ref={meshRef} position={position}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial
          color={color}
          distort={distort}
          speed={2}
          roughness={0.1}
          metalness={0.8}
          transparent
          opacity={0.7}
        />
      </mesh>
    </Float>
  )
}

function PodcastRing() {
  const groupRef = useRef()
  const count = 12
  const positions = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2
      const radius = 5
      return [Math.cos(angle) * radius, (Math.random() - 0.5) * 2, Math.sin(angle) * radius]
    })
  }, [])

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1
    }
  })

  return (
    <group ref={groupRef}>
      {positions.map((pos, i) => (
        <Float key={i} speed={1 + i * 0.1} floatIntensity={0.5}>
          <mesh position={pos}>
            <boxGeometry args={[0.4, 0.5, 0.05]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? '#00f5ff' : i % 3 === 1 ? '#ff00aa' : '#7c3aed'}
              emissive={i % 3 === 0 ? '#00f5ff' : i % 3 === 1 ? '#ff00aa' : '#7c3aed'}
              emissiveIntensity={0.5}
              metalness={0.9}
              roughness={0.1}
              transparent
              opacity={0.8}
            />
          </mesh>
        </Float>
      ))}
    </group>
  )
}

function CoreSphere() {
  const meshRef = useRef()
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.15
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.08
    }
  })
  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.5, 4]} />
      <meshStandardMaterial
        color="#7c3aed"
        emissive="#4c1d95"
        emissiveIntensity={0.6}
        metalness={1}
        roughness={0.05}
        wireframe={false}
      />
    </mesh>
  )
}

function WireframeShell() {
  const meshRef = useRef()
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = -state.clock.elapsedTime * 0.1
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.05
    }
  })
  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[2, 2]} />
      <meshStandardMaterial
        color="#00f5ff"
        emissive="#00f5ff"
        emissiveIntensity={0.3}
        wireframe
        transparent
        opacity={0.3}
      />
    </mesh>
  )
}

function ParticleField() {
  const pointsRef = useRef()
  const count = 300
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20
      arr[i * 3 + 1] = (Math.random() - 0.5) * 20
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20
    }
    return arr
  }, [])

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.03
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        {/* FIX: R3F v8+ requires array/count/itemSize — NOT args[] — for bufferAttribute */}
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={count}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#00f5ff"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  )
}

export default function HeroScene() {
  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.3} />
          <pointLight position={[5, 5, 5]} intensity={2} color="#00f5ff" />
          <pointLight position={[-5, -5, -5]} intensity={1.5} color="#ff00aa" />
          <pointLight position={[0, 5, -5]} intensity={1} color="#7c3aed" />

          <Stars radius={80} depth={50} count={3000} factor={3} fade speed={0.5} />
          <ParticleField />
          <CoreSphere />
          <WireframeShell />
          <PodcastRing />

          <FloatingOrb position={[-7, 2, -3]} color="#00f5ff" speed={0.7} distort={0.5} />
          <FloatingOrb position={[7, -2, -5]} color="#ff00aa" speed={0.9} distort={0.3} />
          <FloatingOrb position={[4, 4, -8]} color="#7c3aed" speed={0.5} distort={0.6} />

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={0.5}
            maxPolarAngle={Math.PI / 1.5}
            minPolarAngle={Math.PI / 3}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
