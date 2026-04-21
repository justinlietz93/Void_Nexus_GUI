import { ReactNode } from 'react';

interface TabDropZoneProps {
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
  active?: boolean;
  onDrop?: (e: React.DragEvent) => void;
  children?: ReactNode;
}

export function TabDropZone({ 
  position, 
  active = false, 
  onDrop,
  children 
}: TabDropZoneProps) {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onDrop?.(e);
  };

  const getPositionClasses = () => {
    const base = 'absolute transition-all duration-200';
    const activeClasses = active 
      ? 'bg-[--nexus-cyan]/20 border-2 border-[--nexus-cyan]' 
      : 'bg-transparent border-2 border-transparent';
    
    switch (position) {
      case 'top':
        return `${base} top-0 left-0 right-0 h-1/3 ${activeClasses}`;
      case 'bottom':
        return `${base} bottom-0 left-0 right-0 h-1/3 ${activeClasses}`;
      case 'left':
        return `${base} left-0 top-0 bottom-0 w-1/3 ${activeClasses}`;
      case 'right':
        return `${base} right-0 top-0 bottom-0 w-1/3 ${activeClasses}`;
      case 'center':
        return `${base} inset-0 ${activeClasses}`;
      default:
        return base;
    }
  };

  return (
    <div
      className={getPositionClasses()}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {active && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="px-4 py-2 bg-[--nexus-cyan] text-[#1e1e1e] rounded shadow-lg text-sm font-medium">
            Drop here to dock
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
