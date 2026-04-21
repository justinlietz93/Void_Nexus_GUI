import { Play, Pause, RotateCcw, Settings, Activity, Terminal, Code2, PanelLeftClose, PanelLeftOpen, PanelBottomClose, PanelBottomOpen, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import logoImage from 'figma:asset/4508dac9ce9beb0131ddbe4a1cace7af7313947e.png';

interface ToolbarProps {
  isSimulating: boolean;
  onSimulationToggle: () => void;
  onReset: () => void;
  onToggleSidebar?: () => void;
  onTogglePanel?: () => void;
  onToggleProperties?: () => void;
  showSidebar?: boolean;
  showPanel?: boolean;
  showProperties?: boolean;
}

export function Toolbar({ 
  isSimulating, 
  onSimulationToggle, 
  onReset,
  onToggleSidebar,
  onTogglePanel,
  onToggleProperties,
  showSidebar = true,
  showPanel = true,
  showProperties = true,
}: ToolbarProps) {
  return (
    <div className="h-12 bg-[#252526] border-b border-[#2d2d2d] flex items-center px-3 gap-3 shrink-0">
      {/* Branding */}
      <div className="flex items-center gap-2.5">
        <div className="relative w-8 h-8 flex items-center justify-center bg-[#2a2a2a] border border-[#404040] rounded-sm">
          <img src={logoImage} alt="Void Nexus Logo" className="w-7 h-7" />
        </div>
        <div className="flex flex-col -space-y-0.5">
          <span className="text-sm font-medium text-[--nexus-text-secondary]">
            Void Nexus
          </span>
          <span className="text-[9px] text-[--nexus-text-dim] uppercase tracking-wider">
            Physics Engine
          </span>
        </div>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Panel Toggles */}
      <div className="flex items-center gap-1">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="nexus-button h-7 w-7 p-0 flex items-center justify-center"
            title={showSidebar ? 'Hide Sidebar' : 'Show Sidebar'}
          >
            {showSidebar ? <PanelLeftClose className="w-3.5 h-3.5" /> : <PanelLeftOpen className="w-3.5 h-3.5" />}
          </button>
        )}
        {onTogglePanel && (
          <button
            onClick={onTogglePanel}
            className="nexus-button h-7 w-7 p-0 flex items-center justify-center"
            title={showPanel ? 'Hide Panel' : 'Show Panel'}
          >
            {showPanel ? <PanelBottomClose className="w-3.5 h-3.5" /> : <PanelBottomOpen className="w-3.5 h-3.5" />}
          </button>
        )}
        {onToggleProperties && (
          <button
            onClick={onToggleProperties}
            className="nexus-button h-7 w-7 p-0 flex items-center justify-center"
            title={showProperties ? 'Hide Properties' : 'Show Properties'}
          >
            {showProperties ? <PanelRightClose className="w-3.5 h-3.5" /> : <PanelRightOpen className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      <Separator orientation="vertical" className="h-6 bg-[#2d2d2d]" />

      {/* Simulation Controls */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onSimulationToggle}
          className="nexus-button h-7 flex items-center gap-1.5"
        >
          {isSimulating ? (
            <>
              <Pause className="w-3 h-3" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3" />
              <span>Run</span>
            </>
          )}
        </button>
        
        <button 
          onClick={onReset}
          className="nexus-button h-7 flex items-center gap-1.5"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1.5">
        <button className="nexus-button h-7 flex items-center gap-1.5">
          <Code2 className="w-3 h-3" />
          <span>Export</span>
        </button>
        <button className="nexus-button h-7 w-7 p-0 flex items-center justify-center">
          <Settings className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
