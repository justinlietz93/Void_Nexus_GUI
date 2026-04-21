import { Layers, CheckCircle2, AlertCircle, Clock, Sparkles, ChevronRight } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';
import { KernelInstance } from '../App';

interface SidebarProps {
  kernels: KernelInstance[];
  selectedKernel: string | null;
  onSelectKernel: (id: string) => void;
  onToggleKernel: (id: string) => void;
}

const statusConfig = {
  PROVEN: { icon: CheckCircle2, color: 'text-[--status-proven]', badge: 'nexus-badge-proven' },
  PLAUSIBLE: { icon: AlertCircle, color: 'text-[--status-plausible]', badge: 'nexus-badge-plausible' },
  ACTIVE: { icon: Clock, color: 'text-[--status-active]', badge: 'nexus-badge-active' },
  SPEC: { icon: Sparkles, color: 'text-[--status-spec]', badge: 'nexus-badge-spec' },
};

export function Sidebar({ kernels, selectedKernel, onSelectKernel, onToggleKernel }: SidebarProps) {
  const getKernelStatus = (kernel: KernelInstance): 'PROVEN' | 'PLAUSIBLE' | 'ACTIVE' | 'SPEC' => {
    // Map kernel equation to status (simplified - would come from equation registry)
    if (kernel.type === 'ReactionDiffusion') return 'PROVEN';
    if (kernel.type === 'MetriplecticCore') return 'ACTIVE';
    if (kernel.type === 'KleinGordon') return 'PLAUSIBLE';
    return 'SPEC';
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">
      {/* Kernel List */}
      <ScrollArea className="flex-1 h-full">
        <div className="p-2 space-y-1">
          {kernels.map((kernel) => {
            const status = getKernelStatus(kernel);
            const StatusIcon = statusConfig[status].icon;
            const isSelected = kernel.id === selectedKernel;

            return (
              <div
                key={kernel.id}
                onClick={() => onSelectKernel(kernel.id)}
                className={`
                  nexus-card cursor-pointer group relative p-2.5
                  ${isSelected ? 'border-[--nexus-cyan-muted]/30 bg-[--nexus-surface]' : ''}
                  ${!kernel.active ? 'opacity-40' : ''}
                `}
              >
                <div className="flex items-start gap-2">
                  {/* Status Icon */}
                  <div className={`mt-0.5 ${statusConfig[status].color}`}>
                    <StatusIcon className="w-3.5 h-3.5" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <h4 className="text-xs font-medium text-[--nexus-text-secondary] truncate">
                        {kernel.name}
                      </h4>
                      {isSelected && (
                        <ChevronRight className="w-2.5 h-2.5 text-[--nexus-cyan-muted]" />
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className="text-[10px] text-[--nexus-text-tertiary]">{kernel.type}</span>
                      {kernel.equation && (
                        <>
                          <span className="text-[--nexus-text-dim]">•</span>
                          <code className="text-[9px] text-mono text-[--nexus-cyan-muted]">{kernel.equation}</code>
                        </>
                      )}
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-1.5">
                      <Badge className={`${statusConfig[status].badge} text-[9px] px-1.5 py-0`}>
                        {status}
                      </Badge>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleKernel(kernel.id);
                        }}
                        className={`
                          ml-auto px-1.5 py-0 rounded text-[9px] font-medium
                          transition-colors border
                          ${kernel.active
                            ? 'bg-[--nexus-surface] text-[--nexus-cyan-muted] border-[--nexus-cyan-dim]'
                            : 'bg-[--nexus-dark] text-[--nexus-text-dim] border-[--nexus-border]'
                          }
                        `}
                      >
                        {kernel.active ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Footer Info */}
      <div className="border-t border-[#2d2d2d] p-2">
        <div className="bg-[--nexus-surface] border border-[--nexus-border-subtle] rounded p-2">
          <div className="text-[9px] text-[--nexus-text-dim] uppercase tracking-wider mb-0.5">
            Equation Registry
          </div>
          <div className="text-base font-semibold text-[--nexus-text-tertiary]">136</div>
          <div className="text-[9px] text-[--nexus-text-dim] mt-0.5">
            VDM Canonical Equations
          </div>
        </div>
      </div>
    </div>
  );
}
