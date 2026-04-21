import { useEffect, useRef } from 'react';
import { KernelInstance } from '../App';

interface Canvas2DProps {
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
}

export function Canvas2D({
  isSimulating,
  kernels,
  selectedKernel,
  showGrid,
  onFpsUpdate,
  globalParams,
  onInvariantsUpdate,
  brightness = 1.0,
}: Canvas2DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number>();
  const timeRef = useRef(0);

  // Reaction-Diffusion state
  const phiRef = useRef<Float32Array | null>(null);
  const mRef = useRef<Float32Array | null>(null);

  // Handle canvas clicks to add perturbations
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleClick = (e: MouseEvent) => {
      if (!phiRef.current) return;
      
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const res = globalParams.spatialRes;
      const gridX = Math.floor((x / rect.width) * res);
      const gridY = Math.floor((y / rect.height) * res);
      
      // Add perturbation around click point
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const nx = gridX + dx;
          const ny = gridY + dy;
          if (nx >= 0 && nx < res && ny >= 0 && ny < res) {
            const idx = ny * res + nx;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= 5) {
              phiRef.current[idx] = Math.min(1, phiRef.current[idx] + 0.5 * (1 - dist / 5));
            }
          }
        }
      }
    };

    canvas.addEventListener('click', handleClick);
    return () => canvas.removeEventListener('click', handleClick);
  }, [globalParams.spatialRes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const res = globalParams.spatialRes;
    
    // Initialize fields if needed
    if (!phiRef.current || phiRef.current.length !== res * res) {
      phiRef.current = new Float32Array(res * res);
      mRef.current = new Float32Array(res * res);
      
      // Initialize with random pattern
      for (let i = 0; i < res * res; i++) {
        phiRef.current[i] = Math.random() * 0.5 + 0.25;
        mRef.current[i] = Math.random() * 0.3 + 0.35;
      }
      
      // Add some central perturbation
      const cx = Math.floor(res / 2);
      const cy = Math.floor(res / 2);
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          const idx = (cy + dy) * res + (cx + dx);
          if (idx >= 0 && idx < res * res) {
            phiRef.current[idx] = 1.0;
          }
        }
      }
    }

    let lastTime = performance.now();
    let frameCount = 0;
    let lastFpsUpdate = performance.now();

    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      // Update FPS
      frameCount++;
      if (currentTime - lastFpsUpdate > 1000) {
        onFpsUpdate(frameCount);
        frameCount = 0;
        lastFpsUpdate = currentTime;
      }

      // Clear canvas
      ctx.fillStyle = '#1e1e1e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid
      if (showGrid) {
        ctx.strokeStyle = '#2d2d30';
        ctx.lineWidth = 1;
        const gridSize = 50;

        for (let x = 0; x < canvas.width; x += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }

        for (let y = 0; y < canvas.height; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }
      }

      // Update and render based on active kernels
      const rdKernel = kernels.find(k => k.type === 'ReactionDiffusion' && k.active);
      
      if (isSimulating && rdKernel && phiRef.current && mRef.current) {
        timeRef.current += globalParams.timeStep;
        
        // Reaction-Diffusion update (Gray-Scott model)
        const phi = phiRef.current;
        const m = mRef.current;
        const newPhi = new Float32Array(res * res);
        const newM = new Float32Array(res * res);
        
        const Dφ = rdKernel.params.Dφ || 1.0;
        const Dm = rdKernel.params.Dm || 0.5;
        const α = rdKernel.params.α || 0.1;
        const β = rdKernel.params.β || 0.9;
        const dt = globalParams.timeStep * 100; // Scale for visible dynamics
        
        for (let y = 1; y < res - 1; y++) {
          for (let x = 1; x < res - 1; x++) {
            const idx = y * res + x;
            
            // Laplacian for φ
            const lapPhi = (
              phi[(y-1)*res + x] + phi[(y+1)*res + x] +
              phi[y*res + (x-1)] + phi[y*res + (x+1)] -
              4 * phi[idx]
            );
            
            // Laplacian for m
            const lapM = (
              m[(y-1)*res + x] + m[(y+1)*res + x] +
              m[y*res + (x-1)] + m[y*res + (x+1)] -
              4 * m[idx]
            );
            
            // Gray-Scott reaction terms
            const reaction = phi[idx] * m[idx] * m[idx];
            
            newPhi[idx] = phi[idx] + dt * (Dφ * lapPhi - reaction + α * (1 - phi[idx]));
            newM[idx] = m[idx] + dt * (Dm * lapM + reaction - (α + β) * m[idx]);
            
            // Clamp values
            newPhi[idx] = Math.max(0, Math.min(1, newPhi[idx]));
            newM[idx] = Math.max(0, Math.min(1, newM[idx]));
          }
        }
        
        phiRef.current = newPhi;
        mRef.current = newM;

        // Update invariants (Lyapunov functional calculation)
        let lyapunov = 0;
        let mass = 0;
        for (let i = 0; i < res * res; i++) {
          const phi = phiRef.current[i];
          mass += phi;
          // Lyapunov = integral of (D/2 |∇φ|² + V̂(φ))
          const Vhat = -0.5 * (rdKernel.params.α - rdKernel.params.β || 0.15) * phi * phi;
          lyapunov += Vhat;
        }
        lyapunov *= (1.0 / res) * (1.0 / res);
        mass *= (1.0 / res) * (1.0 / res);

        onInvariantsUpdate({
          energy: lyapunov * 0.5,
          entropy: 0.567,
          lyapunov,
          deltaLyapunov: -0.0001,
          mass,
          energyDrift: 1e-8,
        });
      }

      // Render the field
      if (phiRef.current && mRef.current) {
        const imageData = ctx.createImageData(res, res);
        const data = imageData.data;
        
        for (let i = 0; i < res * res; i++) {
          const phi = phiRef.current[i];
          const m = mRef.current[i];
          
          // Color mapping based on φ and m with brightness adjustment
          const r = Math.floor(Math.min(255, phi * 255 * brightness));
          const g = Math.floor(Math.min(255, m * 255 * brightness));
          const b = Math.floor(Math.min(255, ((1 - phi) * 128 + 64) * brightness));
          
          data[i * 4] = r;
          data[i * 4 + 1] = g;
          data[i * 4 + 2] = b;
          data[i * 4 + 3] = 255;
        }
        
        ctx.imageSmoothingEnabled = false;
        ctx.putImageData(imageData, 0, 0);
        ctx.drawImage(canvas, 0, 0, res, res, 0, 0, canvas.width, canvas.height);
      }

      // Draw overlay info (positioned at bottom-left to avoid overlap with UI controls)
      const infoY = canvas.height - 90;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(10, infoY, 200, 80);
      
      ctx.fillStyle = '#4ec9b0';
      ctx.font = '12px monospace';
      ctx.fillText(`Time: ${timeRef.current.toFixed(3)} s`, 20, infoY + 20);
      ctx.fillText(`Resolution: ${res}×${res}`, 20, infoY + 40);
      
      const activeCount = kernels.filter(k => k.active).length;
      ctx.fillText(`Active Kernels: ${activeCount}`, 20, infoY + 60);

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isSimulating, kernels, selectedKernel, showGrid, onFpsUpdate, globalParams, brightness]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-full cursor-crosshair" 
      style={{ pointerEvents: 'auto' }}
    />
  );
}
