/**
 * Example: Custom Tab Type - Equation Editor
 * 
 * This demonstrates how to create a custom tab type for the Void Nexus system.
 * To integrate this:
 * 
 * 1. Import in App.tsx
 * 2. Add 'equation' to Tab type union
 * 3. Add case in renderCenterTabContent()
 * 4. Add to CommandPalette options
 */

import { useState } from 'react';
import { Copy, Download, Eye, Code } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { copyToClipboard } from '../../utils/clipboard';

interface EquationEditorTabProps {
  initialContent?: string;
  onContentChange?: (content: string) => void;
}

export function EquationEditorTab({ 
  initialContent = '', 
  onContentChange 
}: EquationEditorTabProps) {
  const [content, setContent] = useState(initialContent || 
    `# Klein-Gordon Equation
∂²φ/∂t² - c²∇²φ + m²φ = 0

# Reaction-Diffusion System
∂φ/∂t = Dφ∇²φ - φm² + α(1-φ)
∂m/∂t = Dm∇²m + φm² - (α+β)m

# Metriplectic Structure
∂z/∂t = L{H,z} + M{S,z}

where:
- L is the Poisson bracket (conservative)
- M is the dissipative bracket
- H is the Hamiltonian (energy)
- S is the entropy
`);
  const [previewMode, setPreviewMode] = useState(false);

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    onContentChange?.(newContent);
  };

  const handleCopy = async () => {
    await copyToClipboard(content);
  };

  const handleExport = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `void_nexus_equations_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderPreview = () => {
    const lines = content.split('\n');
    return (
      <div className="p-6 space-y-4">
        {lines.map((line, i) => {
          if (line.startsWith('# ')) {
            return (
              <h2 key={i} className="text-lg font-bold text-[--nexus-cyan] mt-6 first:mt-0">
                {line.replace('# ', '')}
              </h2>
            );
          }
          if (line.trim() === '') {
            return <div key={i} className="h-2" />;
          }
          if (line.includes('=') && !line.startsWith('-')) {
            return (
              <div key={i} className="bg-[#252526] p-3 rounded border border-[#3e3e42] font-mono text-sm text-[--nexus-text-secondary]">
                {line}
              </div>
            );
          }
          return (
            <p key={i} className="text-sm text-[#858585]">
              {line}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">
      {/* Toolbar */}
      <div className="h-9 bg-[#252526] border-b border-[--nexus-border] flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center gap-3">
          <Code size={14} className="text-[--nexus-cyan-muted]" />
          <span className="text-[13px] text-[--nexus-text-secondary]">Equation Editor</span>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="h-6 px-2 flex items-center gap-1.5 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
          >
            <Eye size={12} />
            {previewMode ? 'Edit' : 'Preview'}
          </button>
          
          <button
            onClick={handleCopy}
            className="h-6 px-2 flex items-center gap-1.5 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
            title="Copy to Clipboard"
          >
            <Copy size={12} />
          </button>
          
          <button
            onClick={handleExport}
            className="h-6 px-2 flex items-center gap-1.5 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
            title="Export"
          >
            <Download size={12} />
            Export
          </button>
        </div>
      </div>

      {/* Content Area */}
      <ScrollArea className="flex-1">
        {previewMode ? (
          renderPreview()
        ) : (
          <textarea
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            className="w-full h-full min-h-[600px] p-6 bg-[#1e1e1e] text-[--nexus-text-secondary] font-mono text-sm resize-none focus:outline-none"
            placeholder="Enter equations here..."
            spellCheck={false}
          />
        )}
      </ScrollArea>

      {/* Status Bar */}
      <div className="h-6 bg-[#252526] border-t border-[--nexus-border] flex items-center justify-between px-3 text-[11px] text-[#858585] shrink-0">
        <div className="flex items-center gap-4">
          <span>{content.split('\n').length} lines</span>
          <span>{content.length} characters</span>
        </div>
        <div>
          {previewMode ? 'Preview Mode' : 'Edit Mode'}
        </div>
      </div>
    </div>
  );
}

/**
 * INTEGRATION EXAMPLE:
 * 
 * // In App.tsx, update Tab type:
 * export type TabType = 'canvas' | 'plot' | 'report' | 'equation';
 * 
 * // Add to renderCenterTabContent:
 * case 'equation':
 *   return <EquationEditorTab />;
 * 
 * // Add to handleCreateTabFromPalette:
 * case 'equation':
 *   newTab = {
 *     id: `equation-${Date.now()}`,
 *     title: 'Equation Editor',
 *     type: 'equation',
 *     icon: <Code size={14} />,
 *     closable: true,
 *   };
 *   break;
 * 
 * // Add to CommandPalette:
 * <CommandItem onSelect={() => onCreateTab('equation')}>
 *   <Code className="mr-2 h-4 w-4" />
 *   <span>New Equation Editor</span>
 * </CommandItem>
 */
