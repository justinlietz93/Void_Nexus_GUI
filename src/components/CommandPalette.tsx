import { useState, useEffect } from 'react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './ui/command';
import { Box, TrendingUp, FileText, Search, Plus, Network } from 'lucide-react';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateTab: (type: 'canvas' | 'plot' | 'report' | 'experiment') => void;
  onNavigateToTab?: (tabId: string) => void;
  existingTabs?: Array<{ id: string; title: string; type: string }>;
}

export function CommandPalette({ 
  open, 
  onOpenChange, 
  onCreateTab,
  onNavigateToTab,
  existingTabs = []
}: CommandPaletteProps) {
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'p' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };

    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [open, onOpenChange]);

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput 
        placeholder="Type a command or search..." 
        className="text-[--nexus-text-primary] border-[--nexus-border]"
      />
      <CommandList className="bg-[#252526]">
        <CommandEmpty className="text-[#858585] py-6 text-center">
          No results found.
        </CommandEmpty>
        
        <CommandGroup 
          heading="Create New Tab" 
          className="text-[#858585] [&_[cmdk-group-heading]]:text-[#858585] [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
        >
          <CommandItem
            onSelect={() => {
              onCreateTab('canvas');
              onOpenChange(false);
            }}
            className="text-[--nexus-text-secondary] aria-selected:bg-[#2a2d2e] aria-selected:text-[--nexus-text-primary]"
          >
            <Box className="mr-2 h-4 w-4" />
            <span>New Simulation Canvas</span>
          </CommandItem>
          
          <CommandItem
            onSelect={() => {
              onCreateTab('plot');
              onOpenChange(false);
            }}
            className="text-[--nexus-text-secondary] aria-selected:bg-[#2a2d2e] aria-selected:text-[--nexus-text-primary]"
          >
            <TrendingUp className="mr-2 h-4 w-4" />
            <span>New Real-time Plot</span>
          </CommandItem>
          
          <CommandItem
            onSelect={() => {
              onCreateTab('report');
              onOpenChange(false);
            }}
            className="text-[--nexus-text-secondary] aria-selected:bg-[#2a2d2e] aria-selected:text-[--nexus-text-primary]"
          >
            <FileText className="mr-2 h-4 w-4" />
            <span>New Report Builder</span>
          </CommandItem>
          
          <CommandItem
            onSelect={() => {
              onCreateTab('experiment');
              onOpenChange(false);
            }}
            className="text-[--nexus-text-secondary] aria-selected:bg-[#2a2d2e] aria-selected:text-[--nexus-text-primary]"
          >
            <Network className="mr-2 h-4 w-4" />
            <span>New Experiment Designer</span>
          </CommandItem>
        </CommandGroup>
        
        {existingTabs.length > 0 && (
          <CommandGroup 
            heading="Open Tabs" 
            className="text-[#858585] [&_[cmdk-group-heading]]:text-[#858585] [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
          >
            {existingTabs.map((tab) => (
              <CommandItem
                key={tab.id}
                onSelect={() => {
                  onNavigateToTab?.(tab.id);
                  onOpenChange(false);
                }}
                className="text-[--nexus-text-secondary] aria-selected:bg-[#2a2d2e] aria-selected:text-[--nexus-text-primary]"
              >
                <Search className="mr-2 h-4 w-4" />
                <span>{tab.title}</span>
                <span className="ml-auto text-[10px] text-[#858585]">{tab.type}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
