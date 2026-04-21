import { useState, useEffect } from 'react';
import { 
  Grid3x3, 
  Move, 
  RotateCw, 
  Maximize2,
  Radio,
  Sparkles,
  Gauge,
  Magnet,
  Globe,
  Dna,
  Wind,
  Flame,
  Atom,
  Cpu,
  Eye,
  Camera,
  SunMedium,
  Orbit,
  Layers,
  Box,
  Waves,
  Zap,
  ChevronRight,
  ChevronDown,
  Settings2,
  Palette,
  Ruler,
  Crosshair,
  Focus
} from 'lucide-react';
import { Button } from './ui/button';
import { Canvas2D } from './Canvas2D';
import { Canvas3D } from './Canvas3D';
import { Separator } from './ui/separator';
import { KernelInstance } from '../App';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { Slider } from './ui/slider';
import { Label } from './ui/label';
import { Switch } from './ui/switch';

interface SimulationCanvasProps {
  isSimulating: boolean;
  kernels: KernelInstance[];
  selectedKernel: string | null;
  globalParams: {
    timeStep: number;
    spatialRes: number;
    cflFactor: number;
    tolerance: number;
  };
  onTimeUpdate: (time: number) => void;
  onInvariantsUpdate: (invariants: any) => void;
  onFpsUpdate?: (fps: number) => void;
  showBottomPanel?: boolean;
}

type VisualizationMode = 
  | 'field' 
  | 'wave' 
  | 'light' 
  | 'gravity' 
  | 'magnetic' 
  | 'cosmology' 
  | 'biological' 
  | 'fluid' 
  | 'stress' 
  | 'quantum' 
  | 'qubit';

type CameraMode = 'perspective' | 'orthographic' | 'free';
type ShadingMode = 'wireframe' | 'solid' | 'material' | 'heatmap';

export function SimulationCanvas({ 
  isSimulating, 
  kernels, 
  selectedKernel, 
  globalParams, 
  onTimeUpdate, 
  onInvariantsUpdate, 
  onFpsUpdate,
  showBottomPanel = false
}: SimulationCanvasProps) {
  const [viewMode, setViewMode] = useState<'2D' | '3D'>('3D');
  const [showGrid, setShowGrid] = useState(true);
  const [showAxes, setShowAxes] = useState(true);
  const [showBoundingBox, setShowBoundingBox] = useState(false);
  const [fps, setFps] = useState(60);
  
  // Visualization settings
  const [visualizationMode, setVisualizationMode] = useState<VisualizationMode>('field');
  const [cameraMode, setCameraMode] = useState<CameraMode>('perspective');
  const [shadingMode, setShadingMode] = useState<ShadingMode>('material');
  
  // Display settings
  const [fieldOpacity, setFieldOpacity] = useState(0.8);
  const [brightness, setBrightness] = useState(1.0);
  const [lightIntensity, setLightIntensity] = useState(1.0);
  const [colorScale, setColorScale] = useState('viridis');
  const [gridDensity, setGridDensity] = useState(20);
  const [particleDensity, setParticleDensity] = useState(1000);
  
  // Advanced options
  const [showVectorField, setShowVectorField] = useState(false);
  const [showStreamlines, setShowStreamlines] = useState(false);
  const [showIsosurfaces, setShowIsosurfaces] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  
  const [vizMenuOpen, setVizMenuOpen] = useState(false);
  const [displayMenuOpen, setDisplayMenuOpen] = useState(false);
  const [cameraMenuOpen, setCameraMenuOpen] = useState(false);
  
  const handleFpsUpdate = (newFps: number) => {
    setFps(newFps);
    if (onFpsUpdate) {
      onFpsUpdate(newFps);
    }
  };

  // Simulation time tracking
  useEffect(() => {
    if (!isSimulating) return;
    
    const interval = setInterval(() => {
      onTimeUpdate(prev => prev + globalParams.timeStep * 10);
    }, 100);
    
    return () => clearInterval(interval);
  }, [isSimulating, globalParams.timeStep, onTimeUpdate]);

  const visualizationModes = [
    { id: 'field', name: 'Field Dynamics', icon: Waves, color: '#14B8A6', description: 'Standard field visualization' },
    { id: 'wave', name: 'Wave Frequencies', icon: Radio, color: '#60A5FA', description: 'Electromagnetic wave spectrum' },
    { id: 'light', name: 'Light/Photon', icon: Sparkles, color: '#FBBF24', description: 'Optical frequencies & photon paths' },
    { id: 'gravity', name: 'Gravity Field', icon: Gauge, color: '#8B5CF6', description: 'Gravitational field lines & curvature' },
    { id: 'magnetic', name: 'Magnetic Field', icon: Magnet, color: '#EC4899', description: 'Magnetic flux & field lines' },
    { id: 'cosmology', name: 'Cosmology', icon: Globe, color: '#F59E0B', description: 'Large-scale structure & expansion' },
    { id: 'biological', name: 'Biological Systems', icon: Dna, color: '#10B981', description: 'Biomolecular dynamics' },
    { id: 'fluid', name: 'Fluid/Smoke', icon: Wind, color: '#6366F1', description: 'Fluid dynamics & turbulence' },
    { id: 'stress', name: 'Stress/Tension', icon: Flame, color: '#EF4444', description: 'Material stress heatmap' },
    { id: 'quantum', name: 'Quantum Phenomena', icon: Atom, color: '#A855F7', description: 'Quantum state visualization' },
    { id: 'qubit', name: 'Quantum Chip', icon: Cpu, color: '#06B6D4', description: 'Qubit array & entanglement' },
  ] as const;

  return (
    <div className="h-full flex flex-col bg-[--nexus-black] relative">
      {/* Top Header */}
      <div className="h-9 bg-[--nexus-dark] border-b border-[--nexus-border] flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-xs text-[--nexus-text-tertiary]">Visualization</span>
          <span className="text-[10px] text-[--nexus-text-dim]">FPS: {fps}</span>
          
          <Separator orientation="vertical" className="h-4 bg-[--nexus-border]" />
          
          <div className="flex items-center gap-1 bg-[--nexus-black] rounded p-0.5">
            <button
              onClick={() => setViewMode('2D')}
              className={`h-5 px-2 text-[10px] rounded transition-colors ${
                viewMode === '2D' 
                  ? 'bg-[--nexus-surface] text-[--nexus-text-tertiary] border border-[--nexus-cyan-dim]' 
                  : 'text-[--nexus-text-dim] hover:text-[--nexus-text-tertiary]'
              }`}
            >
              2D Field
            </button>
            <button
              onClick={() => setViewMode('3D')}
              className={`h-5 px-2 text-[10px] rounded transition-colors ${
                viewMode === '3D' 
                  ? 'bg-[--nexus-surface] text-[--nexus-text-tertiary] border border-[--nexus-cyan-dim]' 
                  : 'text-[--nexus-text-dim] hover:text-[--nexus-text-tertiary]'
              }`}
            >
              3D Surface
            </button>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`h-6 w-6 flex items-center justify-center rounded transition-colors ${
              showGrid 
                ? 'bg-[--nexus-surface] border border-[--nexus-cyan-dim]' 
                : 'hover:bg-[--nexus-surface]'
            }`}
            title="Toggle Grid"
          >
            <Grid3x3 className="w-3 h-3 text-[--nexus-text-dim]" />
          </button>
        </div>
      </div>
      
      {/* Canvas with Overlays */}
      <div className="flex-1 relative">
        {viewMode === '2D' ? (
          <Canvas2D
            isSimulating={isSimulating}
            kernels={kernels}
            selectedKernel={selectedKernel}
            showGrid={showGrid}
            onFpsUpdate={handleFpsUpdate}
            globalParams={globalParams}
            onInvariantsUpdate={onInvariantsUpdate}
            brightness={brightness}
          />
        ) : (
          <Canvas3D
            isSimulating={isSimulating}
            kernels={kernels}
            selectedKernel={selectedKernel}
            showGrid={showGrid}
            onFpsUpdate={handleFpsUpdate}
            globalParams={globalParams}
            onInvariantsUpdate={onInvariantsUpdate}
            brightness={brightness}
            lightIntensity={lightIntensity}
          />
        )}

        {/* TOP-LEFT: Visualization Mode Selector */}
        <div className="absolute top-3 left-3 z-50">
          <Popover open={vizMenuOpen} onOpenChange={setVizMenuOpen}>
            <PopoverTrigger asChild>
              <button 
                className="flex items-center gap-2 px-3 py-2 bg-[#1e1e1e]/90 backdrop-blur-sm border border-[#3e3e42] rounded hover:bg-[#2a2d2e]/90 transition-colors shadow-lg"
                title="Visualization Mode"
              >
                {(() => {
                  const mode = visualizationModes.find(m => m.id === visualizationMode);
                  const Icon = mode?.icon || Eye;
                  return (
                    <>
                      <Icon size={14} style={{ color: mode?.color }} />
                      <span className="text-xs text-[--nexus-text-secondary]">{mode?.name}</span>
                      <ChevronDown size={12} className="text-[#858585]" />
                    </>
                  );
                })()}
              </button>
            </PopoverTrigger>
            <PopoverContent 
              className="w-80 bg-[#1e1e1e] border-[#3e3e42] p-0"
              align="start"
            >
              <div className="p-2 border-b border-[#3e3e42]">
                <h4 className="text-xs font-medium text-[--nexus-text-primary]">Visualization Mode</h4>
                <p className="text-[10px] text-[#858585] mt-0.5">Select physics domain to visualize</p>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {visualizationModes.map((mode) => {
                  const Icon = mode.icon;
                  const isActive = visualizationMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      onClick={() => {
                        setVisualizationMode(mode.id as VisualizationMode);
                        setVizMenuOpen(false);
                      }}
                      className={`w-full flex items-start gap-3 px-3 py-2 hover:bg-[#2a2d2e] transition-colors ${
                        isActive ? 'bg-[#2a2d2e]' : ''
                      }`}
                    >
                      <Icon size={16} style={{ color: mode.color }} className="mt-0.5 shrink-0" />
                      <div className="flex-1 text-left">
                        <div className="text-xs text-[--nexus-text-secondary] flex items-center gap-2">
                          {mode.name}
                          {isActive && (
                            <div className="w-1.5 h-1.5 rounded-full bg-[--nexus-cyan]" />
                          )}
                        </div>
                        <div className="text-[10px] text-[#858585] mt-0.5">{mode.description}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* TOP-RIGHT: Camera & View Controls */}
        <div className="absolute top-3 right-3 z-50 flex flex-col gap-2">
          <Popover open={cameraMenuOpen} onOpenChange={setCameraMenuOpen}>
            <PopoverTrigger asChild>
              <button 
                className="flex items-center gap-2 px-3 py-2 bg-[#1e1e1e]/90 backdrop-blur-sm border border-[#3e3e42] rounded hover:bg-[#2a2d2e]/90 transition-colors shadow-lg"
                title="Camera Settings"
              >
                <Camera size={14} className="text-[--nexus-text-secondary]" />
                <span className="text-xs text-[--nexus-text-secondary] capitalize">{cameraMode}</span>
                <ChevronDown size={12} className="text-[#858585]" />
              </button>
            </PopoverTrigger>
            <PopoverContent 
              className="w-64 bg-[#1e1e1e] border-[#3e3e42]"
              align="end"
            >
              <div className="space-y-3">
                <div>
                  <Label className="text-[10px] text-[#858585] mb-2 block">Camera Mode</Label>
                  <div className="space-y-1">
                    {[
                      { id: 'perspective', name: 'Perspective', icon: Eye },
                      { id: 'orthographic', name: 'Orthographic', icon: Box },
                      { id: 'free', name: 'Free Fly', icon: Orbit },
                    ].map((cam) => {
                      const Icon = cam.icon;
                      return (
                        <button
                          key={cam.id}
                          onClick={() => setCameraMode(cam.id as CameraMode)}
                          className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs transition-colors ${
                            cameraMode === cam.id
                              ? 'bg-[--nexus-cyan]/20 text-[--nexus-cyan] border border-[--nexus-cyan]/50'
                              : 'text-[--nexus-text-secondary] hover:bg-[#2a2d2e]'
                          }`}
                        >
                          <Icon size={14} />
                          {cam.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Separator className="bg-[#3e3e42]" />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] text-[#858585]">Show Axes</Label>
                    <Switch checked={showAxes} onCheckedChange={setShowAxes} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] text-[#858585]">Bounding Box</Label>
                    <Switch checked={showBoundingBox} onCheckedChange={setShowBoundingBox} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] text-[#858585]">Vector Field</Label>
                    <Switch checked={showVectorField} onCheckedChange={setShowVectorField} />
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {/* Quick view buttons */}
          <div className="flex gap-1">
            <button
              onClick={() => setShowAxes(!showAxes)}
              className={`p-2 bg-[#1e1e1e]/90 backdrop-blur-sm border border-[#3e3e42] rounded hover:bg-[#2a2d2e]/90 transition-colors shadow-lg ${
                showAxes ? 'border-[--nexus-cyan]/50' : ''
              }`}
              title="Toggle Axes"
            >
              <Crosshair size={14} className="text-[--nexus-text-secondary]" />
            </button>
            <button
              className="p-2 bg-[#1e1e1e]/90 backdrop-blur-sm border border-[#3e3e42] rounded hover:bg-[#2a2d2e]/90 transition-colors shadow-lg"
              title="Reset View"
            >
              <Focus size={14} className="text-[--nexus-text-secondary]" />
            </button>
          </div>
        </div>

        {/* BOTTOM-LEFT: Display & Rendering Options */}
        <div 
          className="absolute left-3 z-50 transition-all duration-200"
          style={{ bottom: '12px' }}
        >
          <Popover open={displayMenuOpen} onOpenChange={setDisplayMenuOpen}>
            <PopoverTrigger asChild>
              <button 
                className="flex items-center gap-2 px-3 py-2 bg-[#1e1e1e]/90 backdrop-blur-sm border border-[#3e3e42] rounded hover:bg-[#2a2d2e]/90 transition-colors shadow-lg"
                title="Display Settings"
              >
                <Palette size={14} className="text-[--nexus-text-secondary]" />
                <span className="text-xs text-[--nexus-text-secondary]">Display</span>
                <ChevronRight size={12} className="text-[#858585]" />
              </button>
            </PopoverTrigger>
            <PopoverContent 
              className="w-72 bg-[#1e1e1e] border-[#3e3e42]"
              align="start"
              side="top"
            >
              <div className="space-y-4">
                <div>
                  <Label className="text-[10px] text-[#858585] mb-2 block">Shading Mode</Label>
                  <div className="grid grid-cols-2 gap-1">
                    {[
                      { id: 'wireframe', name: 'Wireframe' },
                      { id: 'solid', name: 'Solid' },
                      { id: 'material', name: 'Material' },
                      { id: 'heatmap', name: 'Heatmap' },
                    ].map((shade) => (
                      <button
                        key={shade.id}
                        onClick={() => setShadingMode(shade.id as ShadingMode)}
                        className={`px-2 py-1 rounded text-[10px] transition-colors ${
                          shadingMode === shade.id
                            ? 'bg-[--nexus-cyan]/20 text-[--nexus-cyan] border border-[--nexus-cyan]/50'
                            : 'text-[--nexus-text-secondary] hover:bg-[#2a2d2e] border border-[#3e3e42]'
                        }`}
                      >
                        {shade.name}
                      </button>
                    ))}
                  </div>
                </div>

                <Separator className="bg-[#3e3e42]" />

                <div className="space-y-3">
                  <div>
                    <Label className="text-[10px] text-[#858585] mb-2 block">
                      Brightness: {Math.round(brightness * 100)}%
                    </Label>
                    <Slider
                      value={[brightness]}
                      onValueChange={([val]) => setBrightness(val)}
                      min={0.1}
                      max={2.0}
                      step={0.05}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <Label className="text-[10px] text-[#858585] mb-2 block">
                      Lumens (Light): {Math.round(lightIntensity * 100)}%
                    </Label>
                    <Slider
                      value={[lightIntensity]}
                      onValueChange={([val]) => setLightIntensity(val)}
                      min={0.1}
                      max={3.0}
                      step={0.1}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <Label className="text-[10px] text-[#858585] mb-2 block">
                      Field Opacity: {Math.round(fieldOpacity * 100)}%
                    </Label>
                    <Slider
                      value={[fieldOpacity]}
                      onValueChange={([val]) => setFieldOpacity(val)}
                      min={0}
                      max={1}
                      step={0.01}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <Label className="text-[10px] text-[#858585] mb-2 block">
                      Grid Density: {gridDensity}
                    </Label>
                    <Slider
                      value={[gridDensity]}
                      onValueChange={([val]) => setGridDensity(val)}
                      min={5}
                      max={50}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  <div>
                    <Label className="text-[10px] text-[#858585] mb-2 block">
                      Particle Density: {particleDensity}
                    </Label>
                    <Slider
                      value={[particleDensity]}
                      onValueChange={([val]) => setParticleDensity(val)}
                      min={100}
                      max={5000}
                      step={100}
                      className="w-full"
                    />
                  </div>
                </div>

                <Separator className="bg-[#3e3e42]" />

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] text-[#858585]">Streamlines</Label>
                    <Switch checked={showStreamlines} onCheckedChange={setShowStreamlines} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] text-[#858585]">Isosurfaces</Label>
                    <Switch checked={showIsosurfaces} onCheckedChange={setShowIsosurfaces} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] text-[#858585]">Particles</Label>
                    <Switch checked={showParticles} onCheckedChange={setShowParticles} />
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* BOTTOM-RIGHT: Quick Info Display */}
        <div 
          className="absolute right-3 z-50 transition-all duration-200"
          style={{ bottom: '12px' }}
        >
          <div className="flex flex-col gap-1 items-end">
            <div className="px-2 py-1 bg-[#1e1e1e]/90 backdrop-blur-sm border border-[#3e3e42] rounded shadow-lg">
              <div className="text-[10px] text-[#858585]">
                Mode: <span className="text-[--nexus-cyan]">{visualizationMode.toUpperCase()}</span>
              </div>
            </div>
            <div className="px-2 py-1 bg-[#1e1e1e]/90 backdrop-blur-sm border border-[#3e3e42] rounded shadow-lg">
              <div className="text-[10px] text-[#858585]">
                Shading: <span className="text-[--nexus-text-secondary] capitalize">{shadingMode}</span>
              </div>
            </div>
          </div>
        </div>

        {/* CENTER-RIGHT: Orientation Gizmo (for 3D) */}
        {viewMode === '3D' && (
          <div className="absolute top-1/2 right-3 -translate-y-1/2 z-50">
            <div className="w-16 h-16 bg-[#1e1e1e]/80 backdrop-blur-sm border border-[#3e3e42] rounded-lg shadow-lg flex items-center justify-center">
              <div className="relative w-12 h-12">
                {/* Simple XYZ axis indicator */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-[10px] space-y-1">
                    <div className="text-red-500">X</div>
                    <div className="text-green-500">Y</div>
                    <div className="text-blue-500">Z</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
