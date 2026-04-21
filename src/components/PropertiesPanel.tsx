import { Label } from './ui/label';
import { Input } from './ui/input';
import { Slider } from './ui/slider';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { KernelInstance } from '../App';

interface PropertiesPanelProps {
  selectedKernel: KernelInstance | null;
  globalParams: {
    timeStep: number;
    spatialRes: number;
    cflFactor: number;
    tolerance: number;
  };
  onGlobalParamsChange: (params: any) => void;
  onKernelParamsChange: (kernelId: string, params: Record<string, number>) => void;
}

const kernelDescriptions: Record<string, { purpose: string; outputs: string[]; invariants: string[] }> = {
  ReactionDiffusion: {
    purpose: 'φ, m fields (pattern formation, memory)',
    outputs: ['φ(x) grid', 'm(x) grid', 'Pattern wavelength'],
    invariants: ['Mass conservation', 'SIE invariant drift', 'L² norm stability'],
  },
  TelegraphTransport: {
    purpose: 'Finite-speed diffusion / flux relaxation',
    outputs: ['u(x) density', 'flux J(x)', 'Wave fronts'],
    invariants: ['Causality speed bound', 'Fisher info bound', 'Flux continuity'],
  },
  AgencyField: {
    purpose: 'Steering potential / curvature modulation',
    outputs: ['∇m(x) gradient', 'curvature κ', 'Control force'],
    invariants: ['Curvature scaling linearity', 'Stability band', 'Energy bounds'],
  },
  Connectome: {
    purpose: 'Sparse graph of neural / void walkers',
    outputs: ['Adjacency matrix', 'Activation levels', 'Spike trains'],
    invariants: ['B₁ spike detector stats', 'Entropy trend', 'Graph Laplacian spectrum'],
  },
  Topology: {
    purpose: 'Loop/defect counting from threshold sets',
    outputs: ['Loop count', 'Lyapunov exp', 'Betti numbers'],
    invariants: ['Loop suppression correlation', 'Euler characteristic', 'Persistence'],
  },
  MetriplecticCore: {
    purpose: 'Combined Hamiltonian + dissipative parts',
    outputs: ['Energy H', 'Entropy S', 'Casimir invariants'],
    invariants: ['Degeneracy (M∇H=0, J∇S=0)', 'Closure (Casimirs only H,S)', 'GENERIC structure'],
  },
  QuantumModel: {
    purpose: 'High-level quantum circuit synthesis',
    outputs: ['Circuit descriptors', 'QGT metric', 'Gate fidelity'],
    invariants: ['Metric/J bracket consistency', 'Decoherence bound', 'Unitarity'],
  },
  NBody: {
    purpose: 'Particle gravitational or general pair potentials',
    outputs: ['x,v,m arrays', 'Force vectors', 'Trajectories'],
    invariants: ['Energy drift gate', 'Symplectic fidelity', 'Angular momentum'],
  },
  StateEncoding: {
    purpose: 'Amplitude / angle / QSVT encodings',
    outputs: ['Encoded vectors', 'Circuit depth', 'Gate count'],
    invariants: ['Encoding fidelity vs target', 'Normalization', 'Coherence time'],
  },
  FinanceOption: {
    purpose: 'Rainbow option pricing amplitude loads',
    outputs: ['Registers', 'Probabilities', 'Option value'],
    invariants: ['Error & variance gates', 'Monte Carlo convergence', 'Risk neutrality'],
  },
  CFDLinearSolver: {
    purpose: 'QSVT / Chebyshev LCU inversion for CFD matrices',
    outputs: ['Solution vector', 'Residual norm', 'Convergence'],
    invariants: ['Residual contraction threshold', 'Condition number bound', 'Matrix hermiticity'],
  },
};

export function PropertiesPanel({
  selectedKernel,
  globalParams,
  onGlobalParamsChange,
  onKernelParamsChange,
}: PropertiesPanelProps) {
  const updateGlobalParam = (key: string, value: number) => {
    onGlobalParamsChange({
      ...globalParams,
      [key]: value,
    });
  };

  const updateKernelParam = (key: string, value: number) => {
    if (!selectedKernel) return;
    onKernelParamsChange(selectedKernel.id, {
      ...selectedKernel.params,
      [key]: value,
    });
  };

  const info = selectedKernel ? kernelDescriptions[selectedKernel.type] : null;

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">
      
      <Tabs defaultValue="kernel" className="flex-1 flex flex-col">
        <TabsList className="bg-[--nexus-dark] border-b border-[#2d2d2d] rounded-none h-8 w-full justify-start p-0 px-3 gap-3">
          <TabsTrigger 
            value="kernel" 
            className="rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b data-[state=active]:border-[--nexus-cyan-muted] text-[--nexus-text-tertiary] data-[state=active]:text-[--nexus-text-secondary] h-8 text-[10px] font-medium px-0"
          >
            Kernel
          </TabsTrigger>
          <TabsTrigger 
            value="invariants" 
            className="rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b data-[state=active]:border-[--nexus-cyan-muted] text-[--nexus-text-tertiary] data-[state=active]:text-[--nexus-text-secondary] h-8 text-[10px] font-medium px-0"
          >
            Invariants
          </TabsTrigger>
          <TabsTrigger 
            value="global" 
            className="rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b data-[state=active]:border-[--nexus-cyan-muted] text-[--nexus-text-tertiary] data-[state=active]:text-[--nexus-text-secondary] h-8 text-[10px] font-medium px-0"
          >
            Global
          </TabsTrigger>
        </TabsList>

        <TabsContent value="kernel" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-3 space-y-3">
              {selectedKernel ? (
                <>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Kernel Name</Label>
                    <Input 
                      value={selectedKernel.name}
                      className="nexus-input text-xs h-7"
                      readOnly
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Type</Label>
                    <Badge className="nexus-badge nexus-badge-plausible text-xs">
                      {selectedKernel.type}
                    </Badge>
                  </div>

                  <Separator className="bg-[--nexus-border-subtle]" />

                  {info && (
                    <div className="space-y-1.5">
                      <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Purpose</Label>
                      <p className="text-[10px] text-[--nexus-text-tertiary] leading-relaxed">
                        {info.purpose}
                      </p>
                    </div>
                  )}

                  <Separator className="bg-[--nexus-border-subtle]" />

                  <div className="space-y-2.5">
                    <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Parameters</Label>
                    {Object.entries(selectedKernel.params).map(([key, value]) => (
                      <div key={key} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label className="text-[10px] text-[--nexus-text-secondary]">{key}</Label>
                          <span className="text-[10px] text-[--nexus-green-muted] text-mono">{value.toFixed(4)}</span>
                        </div>
                        <Slider
                          value={[value]}
                          onValueChange={(v) => updateKernelParam(key, v[0])}
                          min={0}
                          max={2}
                          step={0.01}
                          className="[&_[role=slider]]:bg-[--nexus-green-muted] [&_[role=slider]]:border-[--nexus-green-muted] [&_[role=slider]]:w-3 [&_[role=slider]]:h-3"
                        />
                      </div>
                    ))}
                  </div>

                  {info && info.outputs.length > 0 && (
                    <>
                      <Separator className="bg-[--nexus-border-subtle]" />
                      <div className="space-y-1.5">
                        <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Key Outputs</Label>
                        <div className="space-y-1">
                          {info.outputs.map((output, i) => (
                            <div key={i} className="text-[10px] text-[--nexus-text-tertiary] flex items-center gap-1.5">
                              <div className="w-1 h-1 rounded-full bg-[--nexus-cyan-muted]" />
                              {output}
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="text-[--nexus-text-tertiary] text-[10px]">
                  No kernel selected
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="invariants" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-3 space-y-3">
              {selectedKernel && info ? (
                <>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Invariants & Gates</Label>
                    <div className="space-y-1.5">
                      {info.invariants.map((invariant, i) => (
                        <div
                          key={i}
                          className="bg-[--nexus-surface] border border-[--nexus-border-subtle] rounded p-2"
                        >
                          <div className="text-[10px] text-[--nexus-text-secondary] mb-1.5">{invariant}</div>
                          <div className="flex items-center justify-between text-[9px]">
                            <span className="text-[--nexus-text-tertiary]">Status:</span>
                            <Badge className="nexus-badge nexus-badge-proven text-[9px]">
                              PASS
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator className="bg-[--nexus-border-subtle]" />

                  <div className="space-y-1.5">
                    <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Live Metrics</Label>
                    <div className="bg-[--nexus-surface] border border-[--nexus-border-subtle] rounded p-2 space-y-1.5">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-[--nexus-text-tertiary]">Energy drift:</span>
                        <span className="text-[--nexus-green-muted] text-mono">2.3e-8</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span className="text-[--nexus-text-tertiary]">Conservation error:</span>
                        <span className="text-[--nexus-green-muted] text-mono">1.1e-9</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span className="text-[--nexus-text-tertiary]">Stability margin:</span>
                        <span className="text-[--nexus-green-muted] text-mono">0.847</span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-[--nexus-text-tertiary] text-[10px]">
                  No kernel selected
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="global" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-3 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Time Step (Δt)</Label>
                  <span className="text-[10px] text-[--nexus-green-muted] text-mono">{globalParams.timeStep.toFixed(6)}</span>
                </div>
                <Slider
                  value={[Math.log10(globalParams.timeStep)]}
                  onValueChange={(v) => updateGlobalParam('timeStep', Math.pow(10, v[0]))}
                  min={-6}
                  max={-1}
                  step={0.1}
                  className="[&_[role=slider]]:bg-[--nexus-green-muted] [&_[role=slider]]:border-[--nexus-green-muted] [&_[role=slider]]:w-3 [&_[role=slider]]:h-3"
                />
              </div>

              <Separator className="bg-[--nexus-border-subtle]" />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Spatial Resolution</Label>
                  <span className="text-[10px] text-[--nexus-green-muted] text-mono">{globalParams.spatialRes}</span>
                </div>
                <Slider
                  value={[globalParams.spatialRes]}
                  onValueChange={(v) => updateGlobalParam('spatialRes', Math.round(v[0]))}
                  min={32}
                  max={512}
                  step={16}
                  className="[&_[role=slider]]:bg-[--nexus-green-muted] [&_[role=slider]]:border-[--nexus-green-muted] [&_[role=slider]]:w-3 [&_[role=slider]]:h-3"
                />
              </div>

              <Separator className="bg-[--nexus-border-subtle]" />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">CFL Factor</Label>
                  <span className="text-[10px] text-[--nexus-green-muted] text-mono">{globalParams.cflFactor.toFixed(2)}</span>
                </div>
                <Slider
                  value={[globalParams.cflFactor]}
                  onValueChange={(v) => updateGlobalParam('cflFactor', v[0])}
                  min={0.1}
                  max={1.0}
                  step={0.05}
                  className="[&_[role=slider]]:bg-[--nexus-green-muted] [&_[role=slider]]:border-[--nexus-green-muted] [&_[role=slider]]:w-3 [&_[role=slider]]:h-3"
                />
              </div>

              <Separator className="bg-[--nexus-border-subtle]" />

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Tolerance</Label>
                  <span className="text-[10px] text-[--nexus-green-muted] text-mono">{globalParams.tolerance.toExponential(1)}</span>
                </div>
                <Slider
                  value={[Math.log10(globalParams.tolerance)]}
                  onValueChange={(v) => updateGlobalParam('tolerance', Math.pow(10, v[0]))}
                  min={-12}
                  max={-4}
                  step={0.5}
                  className="[&_[role=slider]]:bg-[--nexus-green-muted] [&_[role=slider]]:border-[--nexus-green-muted] [&_[role=slider]]:w-3 [&_[role=slider]]:h-3"
                />
              </div>

              <Separator className="bg-[--nexus-border-subtle]" />

              <div className="space-y-1.5">
                <Label className="text-[10px] text-[--nexus-text-dim] uppercase tracking-wider">Metriplectic Structure</Label>
                <div className="bg-[--nexus-surface] border border-[--nexus-border-subtle] rounded p-2 space-y-1.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-[--nexus-text-tertiary]">M∇H degeneracy:</span>
                    <span className="text-[--nexus-green-muted]">✓</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-[--nexus-text-tertiary]">J∇S degeneracy:</span>
                    <span className="text-[--nexus-green-muted]">✓</span>
                  </div>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-[--nexus-text-tertiary]">Jacobi identity:</span>
                    <span className="text-[--nexus-green-muted]">✓</span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}
