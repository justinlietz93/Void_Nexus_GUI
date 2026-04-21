import { 
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
} from './ui/context-menu';
import { X, Copy, Pin, SplitSquareHorizontal } from 'lucide-react';

interface TabContextMenuProps {
  children: React.ReactNode;
  onClose?: () => void;
  onDuplicate?: () => void;
  onSplit?: () => void;
  closable?: boolean;
}

export function TabContextMenu({ 
  children, 
  onClose, 
  onDuplicate,
  onSplit,
  closable = true 
}: TabContextMenuProps) {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48 bg-[#252526] border-[--nexus-border]">
        {closable && onClose && (
          <>
            <ContextMenuItem 
              onClick={onClose}
              className="text-[--nexus-text-secondary] focus:bg-[#2a2d2e] focus:text-[--nexus-text-primary]"
            >
              <X className="mr-2 h-4 w-4" />
              Close
            </ContextMenuItem>
            <ContextMenuSeparator className="bg-[--nexus-border]" />
          </>
        )}
        
        {onDuplicate && (
          <ContextMenuItem 
            onClick={onDuplicate}
            className="text-[--nexus-text-secondary] focus:bg-[#2a2d2e] focus:text-[--nexus-text-primary]"
          >
            <Copy className="mr-2 h-4 w-4" />
            Duplicate Tab
          </ContextMenuItem>
        )}
        
        {onSplit && (
          <ContextMenuItem 
            onClick={onSplit}
            className="text-[--nexus-text-secondary] focus:bg-[#2a2d2e] focus:text-[--nexus-text-primary]"
          >
            <SplitSquareHorizontal className="mr-2 h-4 w-4" />
            Split View
          </ContextMenuItem>
        )}
      </ContextMenuContent>
    </ContextMenu>
  );
}
