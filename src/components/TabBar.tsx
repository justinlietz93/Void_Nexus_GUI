import { X, Plus, FileText } from 'lucide-react';
import { useState } from 'react';

export interface Tab {
  id: string;
  title: string;
  type: 'canvas' | 'plot' | 'report' | 'editor' | 'experiment' | 'custom';
  icon?: React.ReactNode;
  closable?: boolean;
  modified?: boolean;
}

interface TabBarProps {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  onTabClose?: (tabId: string) => void;
  onTabAdd?: () => void;
  addButtonLabel?: string;
  onReportAdd?: () => void;
  reportButtonLabel?: string;
}

export function TabBar({ 
  tabs, 
  activeTab, 
  onTabChange, 
  onTabClose,
  onTabAdd,
  addButtonLabel = 'New Tab',
  onReportAdd,
  reportButtonLabel = 'New Report'
}: TabBarProps) {
  const [draggedTab, setDraggedTab] = useState<string | null>(null);
  const [dragOverTab, setDragOverTab] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, tabId: string) => {
    setDraggedTab(tabId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', tabId);
  };

  const handleDragOver = (e: React.DragEvent, tabId: string) => {
    e.preventDefault();
    if (draggedTab !== tabId) {
      setDragOverTab(tabId);
    }
  };

  const handleDragEnd = () => {
    setDraggedTab(null);
    setDragOverTab(null);
  };

  return (
    <div className="h-9 bg-[#252526] border-b border-[#2d2d2d] flex items-center shrink-0">
      <div className="flex items-center flex-1 overflow-x-auto overflow-y-hidden scrollbar-thin">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          const isDragging = tab.id === draggedTab;
          const isDragOver = tab.id === dragOverTab;
          
          return (
            <div
              key={tab.id}
              draggable
              onDragStart={(e) => handleDragStart(e, tab.id)}
              onDragOver={(e) => handleDragOver(e, tab.id)}
              onDragEnd={handleDragEnd}
              onClick={() => onTabChange(tab.id)}
              className={`
                group flex items-center gap-2 px-3 h-9 border-r border-[#252526]
                cursor-pointer select-none transition-colors relative
                ${isActive 
                  ? 'bg-[#1e1e1e] text-[--nexus-text-primary]' 
                  : 'bg-[#2d2d30] text-[#858585] hover:bg-[#323233]'
                }
                ${isDragging ? 'opacity-50' : ''}
                ${isDragOver ? 'border-l-2 border-l-[--nexus-cyan]' : ''}
              `}
            >
              {/* Active indicator */}
              {isActive && (
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-[--nexus-cyan]" />
              )}
              
              {/* Icon */}
              {tab.icon && (
                <div className="w-4 h-4 flex items-center justify-center">
                  {tab.icon}
                </div>
              )}
              
              {/* Title */}
              <span className="text-[13px] whitespace-nowrap">
                {tab.title}
                {tab.modified && <span className="ml-1">●</span>}
              </span>
              
              {/* Close button */}
              {tab.closable !== false && onTabClose && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onTabClose(tab.id);
                  }}
                  className={`
                    w-4 h-4 flex items-center justify-center rounded
                    transition-colors ml-auto
                    ${isActive 
                      ? 'hover:bg-[#2a2d2e] opacity-100' 
                      : 'opacity-0 group-hover:opacity-100 hover:bg-[#3e3e42]'
                    }
                  `}
                >
                  <X size={12} />
                </button>
              )}
            </div>
          );
        })}
      </div>
      
      {/* Report builder button */}
      {onReportAdd && (
        <button
          onClick={onReportAdd}
          className="h-9 px-2 flex items-center justify-center hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary] border-r border-[#252526]"
          title={reportButtonLabel}
        >
          <FileText size={16} />
        </button>
      )}
      
      {/* Add editor tab button */}
      {onTabAdd && (
        <button
          onClick={onTabAdd}
          className="h-9 px-2 flex items-center justify-center hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
          title={addButtonLabel}
        >
          <Plus size={16} />
        </button>
      )}
    </div>
  );
}
