import { CheckCircle2, AlertTriangle, XCircle, Activity } from 'lucide-react';

interface StatusBarProps {
  isSimulating: boolean;
  fps: number;
  activeKernels: number;
  time: number;
  errors?: number;
  warnings?: number;
}

export function StatusBar({
  isSimulating,
  fps,
  activeKernels,
  time,
  errors = 0,
  warnings = 0,
}: StatusBarProps) {
  return (
    <div className="h-6 bg-[#007acc] border-t border-[#007acc] flex items-center justify-between px-3 text-[12px] text-white shrink-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          {isSimulating ? (
            <>
              <Activity size={14} className="animate-pulse" />
              <span>Simulating</span>
            </>
          ) : (
            <>
              <CheckCircle2 size={14} />
              <span>Ready</span>
            </>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          <span className="text-white/80">Kernels:</span>
          <span>{activeKernels}</span>
        </div>
        
        {errors > 0 && (
          <div className="flex items-center gap-1 text-[#f48771]">
            <XCircle size={14} />
            <span>{errors}</span>
          </div>
        )}
        
        {warnings > 0 && (
          <div className="flex items-center gap-1 text-[#cca700]">
            <AlertTriangle size={14} />
            <span>{warnings}</span>
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <span className="text-white/80">Time:</span>
          <span>{time.toFixed(3)}s</span>
        </div>
        
        <div className="flex items-center gap-1">
          <span className="text-white/80">FPS:</span>
          <span>{fps}</span>
        </div>
        
        <button 
          className="flex items-center gap-1 hover:bg-white/10 px-2 py-0.5 rounded transition-colors"
          title="Open Command Palette"
        >
          <span className="text-white/80">⌘P / Ctrl+P</span>
        </button>
        
        <div className="flex items-center gap-1">
          <span className="text-white/80">Void Nexus</span>
        </div>
      </div>
    </div>
  );
}
