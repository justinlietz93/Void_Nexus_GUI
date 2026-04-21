import { useState, useEffect } from 'react';
import { X, Zap, TrendingUp, FileText, Keyboard, BookOpen, Network } from 'lucide-react';

interface WelcomeOverlayProps {
  onDismiss: () => void;
}

export function WelcomeOverlay({ onDismiss }: WelcomeOverlayProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem('void-nexus-welcome-seen');
    if (!hasSeenWelcome) {
      setShow(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('void-nexus-welcome-seen', 'true');
    setShow(false);
    onDismiss();
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-8">
      <div className="bg-[#252526] border border-[--nexus-border] rounded-lg max-w-2xl w-full shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-[--nexus-border]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl text-[--nexus-text-primary] mb-1">
                Welcome to Void Nexus
              </h2>
              <p className="text-sm text-[#858585]">
                Physics Simulation & Documentation Platform
              </p>
            </div>
            <button
              onClick={handleDismiss}
              className="p-2 hover:bg-[#2a2d2e] rounded transition-colors"
            >
              <X size={20} className="text-[#858585]" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Tab System */}
          <div>
            <h3 className="text-sm font-medium text-[--nexus-text-secondary] mb-3 flex items-center gap-2">
              <Zap size={16} className="text-[--nexus-cyan]" />
              Multi-Tab Workspace
            </h3>
            <p className="text-sm text-[#858585] mb-3">
              Organize your work across multiple tabs in the center editor area:
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#1e1e1e] p-3 rounded border border-[#3e3e42]">
                <Zap size={20} className="text-[--nexus-cyan] mb-2" />
                <div className="text-xs text-[--nexus-text-secondary] font-medium mb-1">
                  Simulation Canvas
                </div>
                <div className="text-[10px] text-[#858585]">
                  2D/3D visualization
                </div>
              </div>
              
              <div className="bg-[#1e1e1e] p-3 rounded border border-[#3e3e42]">
                <TrendingUp size={20} className="text-[--nexus-cyan] mb-2" />
                <div className="text-xs text-[--nexus-text-secondary] font-medium mb-1">
                  Real-time Plots
                </div>
                <div className="text-[10px] text-[#858585]">
                  Monitor invariants live
                </div>
              </div>
              
              <div className="bg-[#1e1e1e] p-3 rounded border border-[#3e3e42]">
                <FileText size={20} className="text-[--nexus-cyan] mb-2" />
                <div className="text-xs text-[--nexus-text-secondary] font-medium mb-1">
                  Report Builder
                </div>
                <div className="text-[10px] text-[#858585]">
                  Document findings
                </div>
              </div>
              
              <div className="bg-[#1e1e1e] p-3 rounded border border-[#3e3e42]">
                <Network size={20} className="text-[--nexus-cyan] mb-2" />
                <div className="text-xs text-[--nexus-text-secondary] font-medium mb-1">
                  Experiment Designer
                </div>
                <div className="text-[10px] text-[#858585]">
                  Visual node graphs
                </div>
              </div>
            </div>
          </div>

          {/* Keyboard Shortcuts */}
          <div>
            <h3 className="text-sm font-medium text-[--nexus-text-secondary] mb-3 flex items-center gap-2">
              <Keyboard size={16} className="text-[--nexus-cyan]" />
              Quick Actions
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm bg-[#1e1e1e] p-2 rounded">
                <span className="text-[#858585]">Open Command Palette</span>
                <kbd className="px-2 py-1 bg-[#3e3e42] rounded text-xs text-[--nexus-text-secondary]">
                  Ctrl+P / ⌘P
                </kbd>
              </div>
              <div className="flex items-center justify-between text-sm bg-[#1e1e1e] p-2 rounded">
                <span className="text-[#858585]">New Report Tab</span>
                <kbd className="px-2 py-1 bg-[#3e3e42] rounded text-xs text-[--nexus-text-secondary]">
                  Click + button
                </kbd>
              </div>
              <div className="flex items-center justify-between text-sm bg-[#1e1e1e] p-2 rounded">
                <span className="text-[#858585]">Toggle Panels</span>
                <kbd className="px-2 py-1 bg-[#3e3e42] rounded text-xs text-[--nexus-text-secondary]">
                  Toolbar icons
                </kbd>
              </div>
            </div>
          </div>

          {/* Activity Bar Features */}
          <div>
            <h3 className="text-sm font-medium text-[--nexus-text-secondary] mb-3 flex items-center gap-2">
              <BookOpen size={16} className="text-[--nexus-cyan]" />
              Left Activity Bar
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-[#1e1e1e] p-2 rounded border border-[#3e3e42]">
                <div className="text-[--nexus-text-secondary] font-medium mb-1">File Explorer</div>
                <div className="text-[10px] text-[#858585]">Browse and edit files</div>
              </div>
              <div className="bg-[#1e1e1e] p-2 rounded border border-[#3e3e42]">
                <div className="text-[--nexus-text-secondary] font-medium mb-1">Kernel Explorer</div>
                <div className="text-[10px] text-[#858585]">Manage physics kernels</div>
              </div>
              <div className="bg-[#1e1e1e] p-2 rounded border border-[#3e3e42]">
                <div className="text-[--nexus-text-secondary] font-medium mb-1">Research API</div>
                <div className="text-[10px] text-[#858585]">Search arXiv, PubMed</div>
              </div>
              <div className="bg-[#1e1e1e] p-2 rounded border border-[#3e3e42]">
                <div className="text-[--nexus-text-secondary] font-medium mb-1">AI Assistant</div>
                <div className="text-[10px] text-[#858585]">Coming soon</div>
              </div>
            </div>
          </div>

          {/* Quick Tips */}
          <div className="bg-[#1e1e1e] p-4 rounded border border-[#3e3e42]">
            <h4 className="text-xs font-medium text-[--nexus-cyan] mb-2">
              💡 Quick Tips
            </h4>
            <ul className="space-y-1 text-xs text-[#858585]">
              <li>• Click files in Explorer to open in editor tabs</li>
              <li>• Design experiments with visual node graphs</li>
              <li>• Switch visualization modes: wave, light, gravity, quantum, etc.</li>
              <li>• Use corner overlays to control camera and rendering</li>
              <li>• Use Ctrl+P to quickly create new tabs</li>
              <li>• Search papers in arXiv/PubMed via Research API</li>
              <li>• All panels are resizable - drag the borders</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-[--nexus-border] flex justify-end">
          <button
            onClick={handleDismiss}
            className="px-4 py-2 bg-[--nexus-cyan] hover:bg-[--nexus-cyan]/90 text-[#1e1e1e] rounded transition-colors text-sm font-medium"
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
}
