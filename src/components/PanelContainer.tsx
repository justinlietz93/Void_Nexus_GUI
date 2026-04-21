import { ReactNode } from 'react';
import { X, Maximize2, Minimize2 } from 'lucide-react';

interface PanelContainerProps {
  title: string;
  children: ReactNode;
  onClose?: () => void;
  onMaximize?: () => void;
  isMaximized?: boolean;
  actions?: ReactNode;
  borderSide?: 'left' | 'right';
}

export function PanelContainer({
  title,
  children,
  onClose,
  onMaximize,
  isMaximized = false,
  actions,
  borderSide = 'right',
}: PanelContainerProps) {
  const borderClass = borderSide === 'left' ? 'border-l' : 'border-r';
  
  return (
    <div className={`flex flex-col h-full bg-[#1e1e1e] ${borderClass} border-[#2d2d2d]`}>
      <div className="h-9 bg-[#252526] border-b border-[#2d2d2d] flex items-center justify-between px-3 shrink-0">
        <span className="text-[13px] text-[--nexus-text-primary] uppercase tracking-wide">
          {title}
        </span>
        <div className="flex items-center gap-1">
          {actions}
          {onMaximize && (
            <button
              onClick={onMaximize}
              className="p-1 hover:bg-[#2a2d2e] rounded transition-colors"
              title={isMaximized ? 'Restore' : 'Maximize'}
            >
              {isMaximized ? (
                <Minimize2 size={14} className="text-[#858585]" />
              ) : (
                <Maximize2 size={14} className="text-[#858585]" />
              )}
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-[#2a2d2e] rounded transition-colors"
              title="Close"
            >
              <X size={14} className="text-[#858585]" />
            </button>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
