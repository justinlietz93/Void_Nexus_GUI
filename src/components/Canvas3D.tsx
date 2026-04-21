import { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { KernelInstance } from '../App';

interface Canvas3DProps {
  isSimulating: boolean;
  kernels: KernelInstance[];
  selectedKernel: string | null;
  showGrid: boolean;
  onFpsUpdate: (fps: number) => void;
  globalParams: {
    timeStep: number;
    spatialRes: number;
    cflFactor: number;
    tolerance: number;
  };
  onInvariantsUpdate: (invariants: any) => void;
  brightness?: number;
  lightIntensity?: number;
}

function ReactionDiffusionSurface({
  isSimulating,
  kernel,
}: {
  isSimulating: boolean;
  kernel: KernelInstance;
}) {
  const meshRef = useRef<any>(null);
  const res = 64;
  const phiRef = useRef<Float32Array>(new Float32Array(res * res));
  const mRef = useRef<Float32Array>(new Float32Array(res * res));
  
  useEffect(() => {
    for (let i = 0; i < res * res; i++) {
      phiRef.current[i] = Math.random() * 0.5 + 0.25;
      mRef.current[i] = Math.random() * 0.3 + 0.35;
    }
    
    const cx = Math.floor(res / 2);
    const cy = Math.floor(res / 2);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const idx = (cy + dy) * res + (cx + dx);
        if (idx >= 0 && idx < res * res) {
          phiRef.current[idx] = 1.0;
        }
      }
    }
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current || !isSimulating) return;
    
    const phi = phiRef.current;
    const m = mRef.current;
    const newPhi = new Float32Array(res * res);
    const newM = new Float32Array(res * res);
    
    const Dφ = kernel.params.Dφ || 1.0;
    const Dm = kernel.params.Dm || 0.5;
    const α = kernel.params.α || 0.1;
    const β = kernel.params.β || 0.9;
    const dt = 0.01;
    
    for (let y = 1; y < res - 1; y++) {
      for (let x = 1; x < res - 1; x++) {
        const idx = y * res + x;
        
        const lapPhi = (
          phi[(y-1)*res + x] + phi[(y+1)*res + x] +
          phi[y*res + (x-1)] + phi[y*res + (x+1)] -
          4 * phi[idx]
        );
        
        const lapM = (
          m[(y-1)*res + x] + m[(y+1)*res + x] +
          m[y*res + (x-1)] + m[y*res + (x+1)] -
          4 * m[idx]
        );
        
        const reaction = phi[idx] * m[idx] * m[idx];
        
        newPhi[idx] = phi[idx] + dt * (Dφ * lapPhi - reaction + α * (1 - phi[idx]));
        newM[idx] = m[idx] + dt * (Dm * lapM + reaction - (α + β) * m[idx]);
        
        newPhi[idx] = Math.max(0, Math.min(1, newPhi[idx]));
        newM[idx] = Math.max(0, Math.min(1, newM[idx]));
      }
    }
    
    phiRef.current = newPhi;
    mRef.current = newM;
    
    if (meshRef.current.geometry) {
      const geometry = meshRef.current.geometry;
      const positions = geometry.attributes.position.array;
      
      for (let i = 0; i < positions.length / 3; i++) {
        const gridIdx = Math.min(i, res * res - 1);
        const height = phiRef.current[gridIdx] * 2;
        positions[i * 3 + 2] = height;
      }
      
      geometry.attributes.position.needsUpdate = true;
      geometry.computeVertexNormals();
      
      if (!geometry.attributes.color) {
        const colors = new Float32Array(positions.length);
        for (let i = 0; i < positions.length / 3; i++) {
          const gridIdx = Math.min(i, res * res - 1);
          const phi = phiRef.current[gridIdx];
          const m = mRef.current[gridIdx];
          
          colors[i * 3] = phi;
          colors[i * 3 + 1] = m;
          colors[i * 3 + 2] = 1 - phi * 0.5;
        }
        
        const posAttr = geometry.attributes.position;
        const colorAttr = posAttr.clone();
        colorAttr.array = colors;
        colorAttr.itemSize = 3;
        colorAttr.count = colors.length / 3;
        geometry.setAttribute('color', colorAttr);
      } else {
        const colors = geometry.attributes.color.array;
        for (let i = 0; i < positions.length / 3; i++) {
          const gridIdx = Math.min(i, res * res - 1);
          const phi = phiRef.current[gridIdx];
          const m = mRef.current[gridIdx];
          
          colors[i * 3] = phi;
          colors[i * 3 + 1] = m;
          colors[i * 3 + 2] = 1 - phi * 0.5;
        }
        geometry.attributes.color.needsUpdate = true;
      }
    }
  });
  
  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[10, 10, res - 1, res - 1]} />
      <meshStandardMaterial vertexColors side={2} wireframe={false} />
    </mesh>
  );
}

function SimpleGrid({ showGrid }: { showGrid: boolean }) {
  if (!showGrid) return null;
  
  return (
    <gridHelper args={[20, 20, 0x3e3e42, 0x2d2d30]} />
  );
}



function Scene({
  isSimulating,
  kernels,
  showGrid,
  onFpsUpdate,
  brightness = 1.0,
  lightIntensity = 1.0,
}: Omit<Canvas3DProps, 'onFpsUpdate' | 'onInvariantsUpdate' | 'selectedKernel'> & { 
  onFpsUpdate: (fps: number) => void;
}) {
  const lastFpsUpdate = useRef(performance.now());
  const frameCount = useRef(0);

  useFrame(() => {
    frameCount.current++;
    const now = performance.now();
    if (now - lastFpsUpdate.current > 1000) {
      onFpsUpdate(frameCount.current);
      frameCount.current = 0;
      lastFpsUpdate.current = now;
    }
  });

  const rdKernel = kernels.find(k => k.type === 'ReactionDiffusion');

  return (
    <>
      <color attach="background" args={['#1e1e1e']} />
      <ambientLight intensity={0.4 * brightness * lightIntensity} />
      <directionalLight position={[10, 10, 5]} intensity={1 * brightness * lightIntensity} />
      <directionalLight position={[-10, 10, -5]} intensity={0.5 * brightness * lightIntensity} />
      <pointLight position={[0, 10, 0]} intensity={0.5 * brightness * lightIntensity} color="#4ec9b0" />

      <SimpleGrid showGrid={showGrid} />

      {rdKernel && rdKernel.active && (
        <ReactionDiffusionSurface
          isSimulating={isSimulating}
          kernel={rdKernel}
        />
      )}

      <OrbitControls 
        enableDamping 
        dampingFactor={0.05}
        rotateSpeed={0.5}
        zoomSpeed={0.8}
        minDistance={5}
        maxDistance={50}
        maxPolarAngle={Math.PI / 2}
      />
      <axesHelper args={[5]} />
    </>
  );
}

export function Canvas3D(props: Canvas3DProps) {
  return (
    <Canvas 
      camera={{ position: [12, 8, 12], fov: 50 }}
      gl={{ 
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      }}
      onCreated={(state) => {
        // Suppress Three.js multiple instances warning
        state.gl.debug = { checkShaderErrors: false };
      }}
    >
      <Scene {...props} />
    </Canvas>
  );
}
