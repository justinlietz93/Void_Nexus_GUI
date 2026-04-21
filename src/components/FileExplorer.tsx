import { useState } from 'react';
import { 
  Folder, 
  FolderOpen, 
  FileCode, 
  FileText, 
  File,
  ChevronRight,
  ChevronDown,
  Plus,
  Search
} from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Input } from './ui/input';

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  children?: FileNode[];
  content?: string;
  language?: string;
}

interface FileExplorerProps {
  files: FileNode[];
  selectedFile: string | null;
  onSelectFile: (file: FileNode) => void;
  onCreateFile?: () => void;
  onCreateFolder?: () => void;
}

export function FileExplorer({ 
  files, 
  selectedFile, 
  onSelectFile,
  onCreateFile,
  onCreateFolder 
}: FileExplorerProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['root']));
  const [searchQuery, setSearchQuery] = useState('');

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  const getFileIcon = (node: FileNode) => {
    if (node.type === 'folder') {
      return expandedFolders.has(node.id) ? 
        <FolderOpen size={14} className="text-[--nexus-cyan]" /> : 
        <Folder size={14} className="text-[--nexus-cyan]" />;
    }
    
    const ext = node.name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'js':
      case 'jsx':
      case 'ts':
      case 'tsx':
      case 'py':
      case 'cpp':
      case 'c':
      case 'h':
        return <FileCode size={14} className="text-[--nexus-text-secondary]" />;
      case 'md':
      case 'txt':
        return <FileText size={14} className="text-[--nexus-text-secondary]" />;
      default:
        return <File size={14} className="text-[--nexus-text-secondary]" />;
    }
  };

  const filterFiles = (nodes: FileNode[], query: string): FileNode[] => {
    if (!query) return nodes;
    
    return nodes.reduce((acc: FileNode[], node) => {
      if (node.name.toLowerCase().includes(query.toLowerCase())) {
        acc.push(node);
      } else if (node.type === 'folder' && node.children) {
        const filteredChildren = filterFiles(node.children, query);
        if (filteredChildren.length > 0) {
          acc.push({ ...node, children: filteredChildren });
        }
      }
      return acc;
    }, []);
  };

  const renderFileTree = (nodes: FileNode[], depth: number = 0) => {
    const filteredNodes = searchQuery ? filterFiles(nodes, searchQuery) : nodes;
    
    return filteredNodes.map((node) => {
      const isExpanded = expandedFolders.has(node.id);
      const isSelected = selectedFile === node.id;
      
      return (
        <div key={node.id}>
          <div
            onClick={() => {
              if (node.type === 'folder') {
                toggleFolder(node.id);
              } else {
                onSelectFile(node);
              }
            }}
            className={`
              flex items-center gap-1.5 px-2 py-1 cursor-pointer
              hover:bg-[#2a2d2e] transition-colors text-xs
              ${isSelected ? 'bg-[#37373d]' : ''}
            `}
            style={{ paddingLeft: `${8 + depth * 12}px` }}
          >
            {node.type === 'folder' && (
              <span className="text-[#858585]">
                {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              </span>
            )}
            {node.type === 'file' && <span className="w-3" />}
            {getFileIcon(node)}
            <span className={`
              flex-1 truncate
              ${node.type === 'folder' 
                ? 'text-[--nexus-text-primary] font-medium' 
                : 'text-[--nexus-text-secondary]'
              }
            `}>
              {node.name}
            </span>
          </div>
          
          {node.type === 'folder' && isExpanded && node.children && (
            <div>
              {renderFileTree(node.children, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">
      {/* Header */}
      <div className="p-3 border-b border-[--nexus-border] shrink-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-[--nexus-text-primary]">Explorer</span>
          <div className="flex items-center gap-1">
            <button
              onClick={onCreateFile}
              className="p-1 hover:bg-[#2a2d2e] rounded transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
              title="New File"
            >
              <FileText size={14} />
            </button>
            <button
              onClick={onCreateFolder}
              className="p-1 hover:bg-[#2a2d2e] rounded transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
              title="New Folder"
            >
              <Folder size={14} />
            </button>
          </div>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search size={12} className="absolute left-2 top-1/2 -translate-y-1/2 text-[#858585]" />
          <Input
            type="text"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-7 pl-7 pr-2 text-[10px] bg-[#252526] border-[#3e3e42] text-[--nexus-text-secondary] placeholder:text-[#858585]"
          />
        </div>
      </div>

      {/* File Tree */}
      <ScrollArea className="flex-1">
        <div className="py-1">
          {files.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-[#858585] text-[10px]">
              <Folder size={32} className="opacity-20 mb-2" />
              <p>No files yet</p>
            </div>
          ) : (
            renderFileTree(files)
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="h-6 bg-[#252526] border-t border-[--nexus-border] flex items-center px-3 text-[10px] text-[#858585] shrink-0">
        {files.length} items
      </div>
    </div>
  );
}
