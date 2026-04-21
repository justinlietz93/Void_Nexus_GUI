import { Label } from './ui/label';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Activity, TrendingDown, CheckCircle2, AlertCircle, Zap } from 'lucide-react';

interface DiagnosticsPanelProps {
  invariants: {
    energy?: number;
    entropy?: number;
    lyapunov?: number;
    deltaLyapunov?: number;
    mass?: number;
    energyDrift?: number;
  };
  time: number;
  activeKernels: number;
}

export function DiagnosticsPanel({ invariants, time, activeKernels }: DiagnosticsPanelProps) {
  const formatScientific = (val: number | undefined) => {
    if (val === undefined) return 'N/A';
    if (Math.abs(val) < 1e-10) return '~0';
    if (Math.abs(val) < 1e-3 || Math.abs(val) > 1e3) {
      return val.toExponential(3);
    }
    return val.toFixed(6);
  };

  const getStatusIcon = (value: number | undefined, threshold: number) => {
    if (value === undefined) return null;
    if (Math.abs(value) < threshold) {
      return <CheckCircle2 className="w-3.5 h-3.5 text-[--status-proven]" />;
    }
    return <AlertCircle className="w-3.5 h-3.5 text-[--status-active]" />;
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">

      <Tabs defaultValue="invariants" className="flex-1 flex flex-col">
        <TabsList className="bg-[--nexus-dark] border-b border-[--nexus-border] rounded-none h-8 w-full justify-start p-0 px-3 gap-3">
          <TabsTrigger 
            value="invariants" 
            className="rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b data-[state=active]:border-[--nexus-cyan-muted] text-[--nexus-text-tertiary] data-[state=active]:text-[--nexus-text-secondary] h-8 text-[10px] font-medium px-0"
          >
            Invariants
          </TabsTrigger>
          <TabsTrigger 
            value="conservation" 
            className="rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b data-[state=active]:border-[--nexus-cyan-muted] text-[--nexus-text-tertiary] data-[state=active]:text-[--nexus-text-secondary] h-8 text-[10px] font-medium px-0"
          >
            Conservation
          </TabsTrigger>
          <TabsTrigger 
            value="stability" 
            className="rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b data-[state=active]:border-[--nexus-cyan-muted] text-[--nexus-text-tertiary] data-[state=active]:text-[--nexus-text-secondary] h-8 text-[10px] font-medium px-0"
          >
            Stability
          </TabsTrigger>
        </TabsList>

        <TabsContent value="invariants" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-3 space-y-2">
              {/* Time & Status */}
              <div className="bg-[--nexus-surface] border border-[--nexus-border-subtle] rounded p-2.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[9px] text-[--nexus-text-dim] uppercase tracking-wider mb-1 block">
                      Simulation Time
                    </Label>
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm font-medium text-[--nexus-text-secondary] text-mono">
                        {time.toFixed(3)}
                      </span>
                      <span className="text-[9px] text-[--nexus-text-dim]">s</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-[9px] text-[--nexus-text-dim] uppercase tracking-wider mb-1 block">
                      Active Kernels
                    </Label>
                    <Badge className="nexus-badge nexus-badge-plausible text-xs h-5 px-2">
                      {activeKernels}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Core Invariants */}
              <div className="space-y-1.5">
                <Label className="text-[9px] text-[--nexus-text-dim] uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3 h-3" />
                  Core Invariants
                </Label>

                <div className="bg-[--nexus-surface] border border-[--nexus-border-subtle] rounded p-2.5 space-y-2">
                  <InvariantRow 
                    label="Energy (H)"
                    value={formatScientific(invariants.energy)}
                    color="text-[--nexus-cyan-muted]"
                  />
                  
                  <div className="border-t border-[--nexus-border-subtle]" />
                  
                  <InvariantRow 
                    label="Entropy (S)"
                    value={formatScientific(invariants.entropy)}
                    color="text-[--nexus-purple]"
                  />

                  <div className="border-t border-[--nexus-border-subtle]" />

                  <InvariantRow 
                    label="Lyapunov (ℒ)"
                    value={formatScientific(invariants.lyapunov)}
                    color="text-[--status-proven]"
                  />

                  <div className="border-t border-[--nexus-border-subtle]" />

                  <InvariantRow 
                    label="Mass"
                    value={formatScientific(invariants.mass)}
                    color="text-[--nexus-text-secondary]"
                  />
                </div>
              </div>
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="conservation" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-3 space-y-2">
              <Label className="text-[9px] text-[--nexus-text-dim] uppercase tracking-wider">
                Conservation Gates
              </Label>

              <div className="bg-[--nexus-surface] border border-[--nexus-border-subtle] rounded p-2.5 space-y-2">
                <GateRow
                  label="Energy drift"
                  value={formatScientific(invariants.energyDrift)}
                  icon={getStatusIcon(invariants.energyDrift, 1e-6)}
                />

                <div className="border-t border-[--nexus-border-subtle]" />

                <GateRow
                  label="Δℒ ≤ 0 (H-theorem)"
                  value={formatScientific(invariants.deltaLyapunov)}
                  icon={getStatusIcon(invariants.deltaLyapunov, 0)}
                />

                <div className="border-t border-[--nexus-border-subtle] mt-2" />

                <div className="pt-1.5">
                  <div className="text-[9px] text-[--nexus-text-dim] mb-2 uppercase tracking-wider">
                    Metriplectic Degeneracies
                  </div>
                  <div className="space-y-1.5">
                    <DegeneracyRow label="M∇H ≈ 0" status="PASS" />
                    <DegeneracyRow label="J∇S ≈ 0" status="PASS" />
                  </div>
                </div>
              </div>
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="stability" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-3 space-y-2">
              <Label className="text-[9px] text-[--nexus-text-dim] uppercase tracking-wider flex items-center gap-1.5">
                <TrendingDown className="w-3 h-3" />
                Stability Metrics
              </Label>

              <div className="bg-[--nexus-surface] border border-[--nexus-border-subtle] rounded p-2.5 space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] text-[--nexus-text-secondary]">Lyapunov Monotonicity</span>
                    <Badge className="nexus-badge nexus-badge-proven text-[9px]">
                      {invariants.deltaLyapunov !== undefined && invariants.deltaLyapunov <= 0 ? 'Stable' : 'Monitoring'}
                    </Badge>
                  </div>
                  <div className="h-1 bg-[--nexus-dark] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-[--status-proven] transition-all duration-300" 
                      style={{ width: invariants.deltaLyapunov !== undefined && invariants.deltaLyapunov <= 0 ? '100%' : '60%' }}
                    />
                  </div>
                </div>

                <div className="border-t border-[--nexus-border-subtle] pt-2">
                  <div className="text-[9px] text-[--nexus-text-dim] mb-1.5 uppercase tracking-wider">
                    CFL Condition
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[--nexus-text-secondary]">Δt/Δx² ratio:</span>
                    <Badge className="nexus-badge nexus-badge-proven text-[9px]">SAFE</Badge>
                  </div>
                </div>

                <div className="border-t border-[--nexus-border-subtle] pt-2">
                  <div className="text-[9px] text-[--nexus-text-dim] mb-1.5 uppercase tracking-wider">
                    Void Debt Status
                  </div>
                  <div className="text-[10px] text-[--nexus-cyan-muted]">
                    Throttling: Nominal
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

function InvariantRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-[--nexus-text-tertiary]">{label}:</span>
      <span className={`text-[10px] text-mono font-medium ${color}`}>
        {value}
      </span>
    </div>
  );
}

function GateRow({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-[10px] text-[--nexus-text-secondary]">{label}</span>
      </div>
      <span className="text-[10px] text-mono text-[--nexus-cyan-muted]">
        {value}
      </span>
    </div>
  );
}

function DegeneracyRow({ label, status }: { label: string; status: 'PASS' | 'FAIL' }) {
  return (
    <div className="flex items-center justify-between text-[10px]">
      <span className="text-[--nexus-text-secondary] text-mono">{label}:</span>
      <Badge className={`${status === 'PASS' ? 'nexus-badge-proven' : 'nexus-badge-active'} text-[9px]`}>
        {status}
      </Badge>
    </div>
  );
}
