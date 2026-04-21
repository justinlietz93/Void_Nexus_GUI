import { useState, useRef, useEffect } from 'react';
import { 
  Type, Image, Table2, BarChart3, FileText, Download, 
  Trash2, AlignLeft, Eye, Bold, Italic, Strikethrough,
  Lock, Unlock, Copy, EyeOff, Settings, ChevronUp, ChevronDown,
  Hash
} from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

interface ReportElement {
  id: string;
  type: 'text' | 'heading' | 'image' | 'table' | 'plot' | 'equation';
  content: any;
  position: { x: number; y: number };
  size: { width: number; height: number };
  locked: boolean;
  visible: boolean;
  layerName: string;
  // Text styling
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
  color?: string;
}

interface ReportConfig {
  autoPageNumber: boolean;
  pageNumberPosition: { x: number; y: number };
  pageNumberFormat: string; // e.g., "Page {n}"
}

interface ReportBuilderProps {
  onExport?: (report: any) => void;
}

export function ReportBuilder({ onExport }: ReportBuilderProps) {
  const [elements, setElements] = useState<ReportElement[]>([
    {
      id: '1',
      type: 'heading',
      content: 'Void Nexus Simulation Report',
      position: { x: 50, y: 50 },
      size: { width: 600, height: 60 },
      locked: false,
      visible: true,
      layerName: 'Title',
      fontFamily: 'Arial',
      fontSize: 32,
      fontWeight: 'bold',
      color: '#000000',
    },
    {
      id: '2',
      type: 'text',
      content: 'Generated from Klein-Gordon:Reaction-Diffusion metriplectic dynamics simulation.',
      position: { x: 50, y: 130 },
      size: { width: 600, height: 80 },
      locked: false,
      visible: true,
      layerName: 'Description',
      fontFamily: 'Arial',
      fontSize: 14,
      color: '#333333',
    },
  ]);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string>('');
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ 
    mouseX: 0, 
    mouseY: 0, 
    elementX: 0, 
    elementY: 0, 
    elementWidth: 0, 
    elementHeight: 0 
  });
  const [isPreview, setIsPreview] = useState(false);
  const [showLayers, setShowLayers] = useState(true);
  const [showConfig, setShowConfig] = useState(false);
  const [config, setConfig] = useState<ReportConfig>({
    autoPageNumber: true,
    pageNumberPosition: { x: 400, y: 950 },
    pageNumberFormat: 'Page {n}',
  });
  const [sidebarWidth, setSidebarWidth] = useState(280);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [textToolbarPosition, setTextToolbarPosition] = useState<{ x: number; y: number } | null>(null);

  const selectedElementData = elements.find(el => el.id === selectedElement);

  const handleAddElement = (type: ReportElement['type']) => {
    const newElement: ReportElement = {
      id: Date.now().toString(),
      type,
      content: getDefaultContent(type),
      position: { x: 100, y: 100 + elements.length * 100 },
      size: getDefaultSize(type),
      locked: false,
      visible: true,
      layerName: `${type.charAt(0).toUpperCase() + type.slice(1)} ${elements.length + 1}`,
      fontFamily: 'Arial',
      fontSize: type === 'heading' ? 24 : 14,
      fontWeight: type === 'heading' ? 'bold' : 'normal',
      color: '#000000',
    };
    setElements([...elements, newElement]);
    setSelectedElement(newElement.id);
  };

  const getDefaultContent = (type: ReportElement['type']) => {
    switch (type) {
      case 'heading':
        return 'New Heading';
      case 'text':
        return 'Double-click to edit text content...';
      case 'image':
        return { url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400', alt: 'Placeholder' };
      case 'table':
        return {
          headers: ['Parameter', 'Value', 'Unit'],
          rows: [
            ['Dφ', '1.0', 'a.u.'],
            ['Dm', '0.5', 'a.u.'],
            ['α', '0.25', 'a.u.'],
          ],
        };
      case 'plot':
        return { type: 'energy-plot', caption: 'Energy vs Time' };
      case 'equation':
        return '∂φ/∂t = Dφ∇²φ - φm² + α(1-φ)';
      default:
        return '';
    }
  };

  const getDefaultSize = (type: ReportElement['type']) => {
    switch (type) {
      case 'heading':
        return { width: 600, height: 60 };
      case 'text':
        return { width: 600, height: 100 };
      case 'image':
        return { width: 400, height: 300 };
      case 'table':
        return { width: 500, height: 200 };
      case 'plot':
        return { width: 600, height: 400 };
      case 'equation':
        return { width: 400, height: 60 };
      default:
        return { width: 400, height: 200 };
    }
  };

  const handleMouseDown = (e: React.MouseEvent, elementId: string) => {
    if (isPreview) return;
    const element = elements.find(el => el.id === elementId);
    if (!element || element.locked) return;

    setSelectedElement(elementId);
    
    // Update toolbar position for text elements
    if (element.type === 'text' || element.type === 'heading') {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setTextToolbarPosition({ x: rect.left, y: rect.top - 45 });
    }

    setIsDragging(true);
    setDragOffset({
      x: e.clientX - element.position.x,
      y: e.clientY - element.position.y,
    });
  };

  const handleResizeStart = (e: React.MouseEvent, elementId: string, handle: string) => {
    e.stopPropagation();
    if (isPreview) return;
    const element = elements.find(el => el.id === elementId);
    if (!element || element.locked) return;

    setSelectedElement(elementId);
    setIsResizing(true);
    setResizeHandle(handle);
    
    // Store initial state for resize calculation
    setResizeStart({
      mouseX: e.clientX,
      mouseY: e.clientY,
      elementX: element.position.x,
      elementY: element.position.y,
      elementWidth: element.size.width,
      elementHeight: element.size.height,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!selectedElement) return;
    const element = elements.find(el => el.id === selectedElement);
    if (!element || element.locked) return;

    if (isDragging) {
      setElements(prev =>
        prev.map(el =>
          el.id === selectedElement
            ? {
                ...el,
                position: {
                  x: e.clientX - dragOffset.x,
                  y: e.clientY - dragOffset.y,
                },
              }
            : el
        )
      );
    } else if (isResizing) {
      // Calculate mouse delta from start
      const deltaX = e.clientX - resizeStart.mouseX;
      const deltaY = e.clientY - resizeStart.mouseY;

      setElements(prev =>
        prev.map(el => {
          if (el.id !== selectedElement) return el;

          let newWidth = resizeStart.elementWidth;
          let newHeight = resizeStart.elementHeight;
          let newX = resizeStart.elementX;
          let newY = resizeStart.elementY;

          // Apply deltas based on which handle is being dragged
          if (resizeHandle.includes('e')) {
            newWidth = Math.max(50, resizeStart.elementWidth + deltaX);
          }
          if (resizeHandle.includes('w')) {
            newX = resizeStart.elementX + deltaX;
            newWidth = Math.max(50, resizeStart.elementWidth - deltaX);
          }
          if (resizeHandle.includes('s')) {
            newHeight = Math.max(30, resizeStart.elementHeight + deltaY);
          }
          if (resizeHandle.includes('n')) {
            newY = resizeStart.elementY + deltaY;
            newHeight = Math.max(30, resizeStart.elementHeight - deltaY);
          }

          return {
            ...el,
            position: { x: newX, y: newY },
            size: { width: newWidth, height: newHeight },
          };
        })
      );
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle('');
    setIsResizingSidebar(false);
    setResizeStart({ 
      mouseX: 0, 
      mouseY: 0, 
      elementX: 0, 
      elementY: 0, 
      elementWidth: 0, 
      elementHeight: 0 
    });
  };

  const handleSidebarResize = (e: React.MouseEvent) => {
    if (!isResizingSidebar) return;
    e.preventDefault();
    e.stopPropagation();
    
    const container = canvasRef.current?.parentElement?.parentElement;
    if (!container) return;
    
    const containerRect = container.getBoundingClientRect();
    const newWidth = containerRect.right - e.clientX;
    
    // Constrain width between 200px and 600px
    setSidebarWidth(Math.max(200, Math.min(600, newWidth)));
  };

  const handleGlobalMouseMove = (e: React.MouseEvent) => {
    if (isResizingSidebar) {
      handleSidebarResize(e);
    } else {
      handleMouseMove(e);
    }
  };

  const handleGlobalMouseUp = () => {
    if (isResizingSidebar) {
      setIsResizingSidebar(false);
    } else {
      handleMouseUp();
    }
  };

  const handleDeleteElement = (elementId: string) => {
    setElements(prev => prev.filter(el => el.id !== elementId));
    if (selectedElement === elementId) {
      setSelectedElement(null);
      setTextToolbarPosition(null);
    }
  };

  const handleDuplicateElement = (elementId: string) => {
    const element = elements.find(el => el.id === elementId);
    if (!element) return;

    const newElement: ReportElement = {
      ...element,
      id: Date.now().toString(),
      position: { x: element.position.x + 20, y: element.position.y + 20 },
      layerName: `${element.layerName} (Copy)`,
    };
    setElements([...elements, newElement]);
  };

  const handleToggleLock = (elementId: string) => {
    setElements(prev =>
      prev.map(el =>
        el.id === elementId ? { ...el, locked: !el.locked } : el
      )
    );
  };

  const handleToggleVisibility = (elementId: string) => {
    setElements(prev =>
      prev.map(el =>
        el.id === elementId ? { ...el, visible: !el.visible } : el
      )
    );
  };

  const handleLayerReorder = (elementId: string, direction: 'up' | 'down') => {
    setElements(prev => {
      const index = prev.findIndex(el => el.id === elementId);
      if (index === -1) return prev;
      
      const newElements = [...prev];
      const newIndex = direction === 'up' ? index + 1 : index - 1;
      
      if (newIndex < 0 || newIndex >= newElements.length) return prev;
      
      [newElements[index], newElements[newIndex]] = [newElements[newIndex], newElements[index]];
      return newElements;
    });
  };

  const handleLayerNameChange = (elementId: string, newName: string) => {
    setElements(prev =>
      prev.map(el =>
        el.id === elementId ? { ...el, layerName: newName } : el
      )
    );
  };

  const handleContentEdit = (elementId: string, newContent: string) => {
    setElements(prev =>
      prev.map(el =>
        el.id === elementId ? { ...el, content: newContent } : el
      )
    );
  };

  const handleFontStyleChange = (property: string, value: any) => {
    if (!selectedElement) return;
    setElements(prev =>
      prev.map(el =>
        el.id === selectedElement ? { ...el, [property]: value } : el
      )
    );
  };

  const toggleFontWeight = () => {
    if (!selectedElementData) return;
    const newWeight = selectedElementData.fontWeight === 'bold' ? 'normal' : 'bold';
    handleFontStyleChange('fontWeight', newWeight);
  };

  const toggleFontStyle = () => {
    if (!selectedElementData) return;
    const newStyle = selectedElementData.fontStyle === 'italic' ? 'normal' : 'italic';
    handleFontStyleChange('fontStyle', newStyle);
  };

  const toggleStrikethrough = () => {
    if (!selectedElementData) return;
    const newDecoration = selectedElementData.textDecoration === 'line-through' ? 'none' : 'line-through';
    handleFontStyleChange('textDecoration', newDecoration);
  };

  const renderElement = (element: ReportElement) => {
    if (!element.visible) return null;

    const baseStyles: React.CSSProperties = {
      fontFamily: element.fontFamily || 'Arial',
      fontSize: element.fontSize ? `${element.fontSize}px` : undefined,
      fontWeight: element.fontWeight || 'normal',
      fontStyle: element.fontStyle || 'normal',
      textDecoration: element.textDecoration || 'none',
      color: element.color || '#000000',
    };

    switch (element.type) {
      case 'heading':
        return (
          <div
            className={`p-4 ${!isPreview && !element.locked ? 'cursor-move' : ''}`}
            contentEditable={!isPreview && !element.locked}
            suppressContentEditableWarning
            onBlur={(e) => handleContentEdit(element.id, e.currentTarget.textContent || '')}
            style={baseStyles}
          >
            {element.content}
          </div>
        );

      case 'text':
        return (
          <div
            className={`p-4 ${!isPreview && !element.locked ? 'cursor-move' : ''}`}
            contentEditable={!isPreview && !element.locked}
            suppressContentEditableWarning
            onBlur={(e) => handleContentEdit(element.id, e.currentTarget.textContent || '')}
            style={baseStyles}
          >
            {element.content}
          </div>
        );

      case 'image':
        return (
          <div className="p-4">
            <img
              src={element.content.url}
              alt={element.content.alt}
              className="w-full h-full object-cover rounded"
            />
            <div className="text-xs text-[#858585] mt-2 text-center italic">
              {element.content.alt}
            </div>
          </div>
        );

      case 'table':
        return (
          <div className="p-4">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-300">
                  {element.content.headers.map((header: string, i: number) => (
                    <th key={i} className="text-left p-2 text-sm font-medium">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {element.content.rows.map((row: string[], i: number) => (
                  <tr key={i} className="border-b border-gray-200">
                    {row.map((cell, j) => (
                      <td key={j} className="p-2 text-sm">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case 'plot':
        return (
          <div className="p-4">
            <div className="w-full h-full bg-gray-100 rounded flex items-center justify-center border border-gray-300">
              <BarChart3 className="w-16 h-16 text-gray-400" />
            </div>
            <div className="text-xs text-gray-600 mt-2 text-center italic">
              {element.content.caption}
            </div>
          </div>
        );

      case 'equation':
        return (
          <div className="p-4 bg-gray-50 rounded border border-gray-300">
            <div className="text-center text-blue-600 font-mono text-sm">
              {element.content}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full bg-[#1e1e1e] flex flex-col">
      {/* Toolbar */}
      <div className="h-9 bg-[#252526] border-b border-[#2d2d2d] flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center gap-3">
          <FileText size={14} className="text-[--nexus-cyan-muted]" />
          <span className="text-[13px] text-[--nexus-text-secondary]">Report Builder</span>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowConfig(!showConfig)}
            className="h-6 px-2 flex items-center gap-1.5 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
            title="Report Configuration"
          >
            <Settings size={12} />
            Config
          </button>
          
          <button
            onClick={() => setIsPreview(!isPreview)}
            className="h-6 px-2 flex items-center gap-1.5 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
          >
            <Eye size={12} />
            {isPreview ? 'Edit' : 'Preview'}
          </button>
          
          <button
            onClick={() => onExport?.({ elements, config })}
            className="h-6 px-2 flex items-center gap-1.5 text-[11px] rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
          >
            <Download size={12} />
            Export
          </button>
        </div>
      </div>

      <div 
        className="flex-1 flex overflow-hidden select-none"
        onMouseMove={handleGlobalMouseMove}
        onMouseUp={handleGlobalMouseUp}
        onMouseLeave={handleGlobalMouseUp}
        style={{ cursor: isResizingSidebar ? 'col-resize' : 'default' }}
      >
        {/* Toolbox */}
        {!isPreview && (
          <div className="w-16 bg-[#252526] border-r border-[#2d2d2d] flex flex-col items-center py-3 gap-2">
            <button
              onClick={() => handleAddElement('heading')}
              className="w-10 h-10 flex items-center justify-center rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
              title="Add Heading"
            >
              <Type size={18} />
            </button>
            
            <button
              onClick={() => handleAddElement('text')}
              className="w-10 h-10 flex items-center justify-center rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
              title="Add Text"
            >
              <AlignLeft size={18} />
            </button>
            
            <button
              onClick={() => handleAddElement('image')}
              className="w-10 h-10 flex items-center justify-center rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
              title="Add Image"
            >
              <Image size={18} />
            </button>
            
            <button
              onClick={() => handleAddElement('table')}
              className="w-10 h-10 flex items-center justify-center rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
              title="Add Table"
            >
              <Table2 size={18} />
            </button>
            
            <button
              onClick={() => handleAddElement('plot')}
              className="w-10 h-10 flex items-center justify-center rounded hover:bg-[#2a2d2e] transition-colors text-[#858585] hover:text-[--nexus-text-primary]"
              title="Add Plot"
            >
              <BarChart3 size={18} />
            </button>
          </div>
        )}

        {/* Canvas */}
        <ScrollArea className="flex-1">
          <div
            ref={canvasRef}
            className="relative min-h-[1200px] bg-[#1e1e1e] p-8"
          >
            {/* Paper background */}
            <div className="relative bg-white min-h-[1000px] shadow-2xl mx-auto" style={{ width: '8.5in' }}>
              {elements.map((element, index) => {
                const isSelected = element.id === selectedElement && !isPreview;
                
                return (
                  <div
                    key={element.id}
                    className={`absolute ${!isPreview && !element.locked ? 'group' : ''}`}
                    style={{
                      left: element.position.x,
                      top: element.position.y,
                      width: element.size.width,
                      height: element.size.height,
                      zIndex: index,
                      display: element.visible ? 'block' : 'none',
                    }}
                    onMouseDown={(e) => handleMouseDown(e, element.id)}
                  >
                    {/* Selection border and controls */}
                    {isSelected && !isPreview && (
                      <>
                        <div className="absolute inset-0 border-2 border-[--nexus-cyan] pointer-events-none" />
                        
                        {/* Resize handles */}
                        {!element.locked && (
                          <>
                            {/* Corner handles */}
                            <div
                              className="absolute -top-1 -left-1 w-3 h-3 bg-white border-2 border-[--nexus-cyan] cursor-nw-resize"
                              onMouseDown={(e) => handleResizeStart(e, element.id, 'nw')}
                            />
                            <div
                              className="absolute -top-1 -right-1 w-3 h-3 bg-white border-2 border-[--nexus-cyan] cursor-ne-resize"
                              onMouseDown={(e) => handleResizeStart(e, element.id, 'ne')}
                            />
                            <div
                              className="absolute -bottom-1 -left-1 w-3 h-3 bg-white border-2 border-[--nexus-cyan] cursor-sw-resize"
                              onMouseDown={(e) => handleResizeStart(e, element.id, 'sw')}
                            />
                            <div
                              className="absolute -bottom-1 -right-1 w-3 h-3 bg-white border-2 border-[--nexus-cyan] cursor-se-resize"
                              onMouseDown={(e) => handleResizeStart(e, element.id, 'se')}
                            />
                            {/* Edge handles */}
                            <div
                              className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-2 border-[--nexus-cyan] cursor-n-resize"
                              onMouseDown={(e) => handleResizeStart(e, element.id, 'n')}
                            />
                            <div
                              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-2 border-[--nexus-cyan] cursor-s-resize"
                              onMouseDown={(e) => handleResizeStart(e, element.id, 's')}
                            />
                            <div
                              className="absolute -left-1 top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-[--nexus-cyan] cursor-w-resize"
                              onMouseDown={(e) => handleResizeStart(e, element.id, 'w')}
                            />
                            <div
                              className="absolute -right-1 top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-2 border-[--nexus-cyan] cursor-e-resize"
                              onMouseDown={(e) => handleResizeStart(e, element.id, 'e')}
                            />
                          </>
                        )}

                        {/* Control buttons */}
                        <div className="absolute -top-8 right-0 flex gap-1">
                          <button
                            onClick={() => handleToggleLock(element.id)}
                            className="p-1 bg-[#252526] hover:bg-[#2a2d2e] rounded transition-colors"
                            title={element.locked ? 'Unlock' : 'Lock'}
                          >
                            {element.locked ? (
                              <Lock size={14} className="text-red-400" />
                            ) : (
                              <Unlock size={14} className="text-green-400" />
                            )}
                          </button>
                          <button
                            onClick={() => handleDuplicateElement(element.id)}
                            className="p-1 bg-[#252526] hover:bg-blue-600 rounded text-white transition-colors"
                            title="Duplicate"
                          >
                            <Copy size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteElement(element.id)}
                            className="p-1 bg-[#252526] hover:bg-red-600 rounded text-white transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </>
                    )}
                    
                    {/* Element content */}
                    <div className="w-full h-full text-black overflow-hidden">
                      {renderElement(element)}
                    </div>
                  </div>
                );
              })}

              {/* Auto page number */}
              {config.autoPageNumber && (
                <div
                  className="absolute text-xs text-gray-500"
                  style={{
                    left: config.pageNumberPosition.x,
                    top: config.pageNumberPosition.y,
                  }}
                >
                  {config.pageNumberFormat.replace('{n}', '1')}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>

        {/* Right Sidebar - Layers & Config */}
        {!isPreview && showLayers && (
          <>
            {/* Resize Handle */}
            <div
              className="w-1 bg-[#2d2d2d] hover:bg-[--nexus-cyan] cursor-col-resize transition-colors shrink-0 relative z-50"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsResizingSidebar(true);
              }}
            >
              {/* Expanded hit area for easier grabbing */}
              <div className="absolute inset-y-0 -left-2 -right-2" />
            </div>

            <div 
              className="bg-[#252526] border-l border-[#2d2d2d] flex flex-col shrink-0 overflow-hidden"
              style={{ width: `${sidebarWidth}px` }}
            >
            <div className="p-3 border-b border-[#2d2d2d]">
              <h3 className="text-xs text-[--nexus-text-secondary]">Layers</h3>
            </div>
            
            <ScrollArea className="flex-1">
              <div className="p-2 space-y-1">
                {[...elements].reverse().map((element, reverseIndex) => {
                  const actualIndex = elements.length - 1 - reverseIndex;
                  return (
                    <div
                      key={element.id}
                      className={`p-2 rounded cursor-pointer transition-colors ${
                        element.id === selectedElement
                          ? 'bg-[#2a2d2e] border border-[--nexus-cyan-dim]'
                          : 'hover:bg-[#2a2d2e]'
                      }`}
                      onClick={() => setSelectedElement(element.id)}
                    >
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleVisibility(element.id);
                          }}
                          className="text-[#858585] hover:text-[--nexus-text-primary]"
                        >
                          {element.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                        </button>
                        
                        <input
                          type="text"
                          value={element.layerName}
                          onChange={(e) => handleLayerNameChange(element.id, e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="flex-1 bg-transparent text-xs text-[--nexus-text-secondary] outline-none"
                        />
                        
                        <div className="flex items-center gap-0.5">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLayerReorder(element.id, 'up');
                            }}
                            disabled={reverseIndex === 0}
                            className="text-[#858585] hover:text-[--nexus-text-primary] disabled:opacity-30"
                          >
                            <ChevronUp size={12} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleLayerReorder(element.id, 'down');
                            }}
                            disabled={reverseIndex === elements.length - 1}
                            className="text-[#858585] hover:text-[--nexus-text-primary] disabled:opacity-30"
                          >
                            <ChevronDown size={12} />
                          </button>
                        </div>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicateElement(element.id);
                          }}
                          className="text-[#858585] hover:text-[--nexus-text-primary]"
                        >
                          <Copy size={12} />
                        </button>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteElement(element.id);
                          }}
                          className="text-[#858585] hover:text-red-400"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      
                      <div className="flex items-center gap-2 mt-1.5 text-[10px] text-[#858585]">
                        <span>{element.type}</span>
                        <span>•</span>
                        <span>{element.size.width}×{element.size.height}</span>
                        {element.locked && (
                          <>
                            <span>•</span>
                            <Lock size={10} className="text-red-400" />
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            {/* Config Panel */}
            {showConfig && (
              <>
                <Separator className="bg-[#2d2d2d]" />
                <div className="p-3 space-y-3">
                  <h3 className="text-xs text-[--nexus-text-secondary]">Report Configuration</h3>
                  
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-xs text-[--nexus-text-tertiary]">
                      <input
                        type="checkbox"
                        checked={config.autoPageNumber}
                        onChange={(e) => setConfig({ ...config, autoPageNumber: e.target.checked })}
                        className="rounded"
                      />
                      Auto Page Numbers
                    </label>
                    
                    {config.autoPageNumber && (
                      <div className="ml-5 space-y-2">
                        <div>
                          <label className="text-[10px] text-[#858585]">Format</label>
                          <input
                            type="text"
                            value={config.pageNumberFormat}
                            onChange={(e) => setConfig({ ...config, pageNumberFormat: e.target.value })}
                            className="w-full mt-1 px-2 py-1 bg-[#1e1e1e] border border-[#2d2d2d] rounded text-xs text-[--nexus-text-secondary]"
                            placeholder="Page {n}"
                          />
                          <div className="text-[9px] text-[#858585] mt-0.5">Use {'{n}'} for page number</div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[10px] text-[#858585]">X Position</label>
                            <input
                              type="number"
                              value={config.pageNumberPosition.x}
                              onChange={(e) => setConfig({
                                ...config,
                                pageNumberPosition: { ...config.pageNumberPosition, x: Number(e.target.value) }
                              })}
                              className="w-full mt-1 px-2 py-1 bg-[#1e1e1e] border border-[#2d2d2d] rounded text-xs text-[--nexus-text-secondary]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] text-[#858585]">Y Position</label>
                            <input
                              type="number"
                              value={config.pageNumberPosition.y}
                              onChange={(e) => setConfig({
                                ...config,
                                pageNumberPosition: { ...config.pageNumberPosition, y: Number(e.target.value) }
                              })}
                              className="w-full mt-1 px-2 py-1 bg-[#1e1e1e] border border-[#2d2d2d] rounded text-xs text-[--nexus-text-secondary]"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
            </div>
          </>
        )}
      </div>

      {/* Floating Text Toolbar */}
      {selectedElementData && (selectedElementData.type === 'text' || selectedElementData.type === 'heading') && !isPreview && textToolbarPosition && (
        <div
          className="fixed bg-[#252526] border border-[#2d2d2d] rounded shadow-lg flex items-center gap-1 px-2 py-1.5 z-50"
          style={{
            left: textToolbarPosition.x,
            top: textToolbarPosition.y,
          }}
        >
          {/* Font Family */}
          <select
            value={selectedElementData.fontFamily || 'Arial'}
            onChange={(e) => handleFontStyleChange('fontFamily', e.target.value)}
            className="px-2 py-1 bg-[#1e1e1e] border border-[#2d2d2d] rounded text-xs text-[--nexus-text-secondary]"
          >
            <option value="Arial">Arial</option>
            <option value="Times New Roman">Times New Roman</option>
            <option value="Courier New">Courier New</option>
            <option value="Georgia">Georgia</option>
            <option value="Verdana">Verdana</option>
            <option value="Comic Sans MS">Comic Sans MS</option>
          </select>

          <Separator orientation="vertical" className="h-5 bg-[#2d2d2d]" />

          {/* Font Size */}
          <select
            value={selectedElementData.fontSize || 14}
            onChange={(e) => handleFontStyleChange('fontSize', Number(e.target.value))}
            className="px-2 py-1 bg-[#1e1e1e] border border-[#2d2d2d] rounded text-xs text-[--nexus-text-secondary]"
          >
            {[8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64].map(size => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>

          <Separator orientation="vertical" className="h-5 bg-[#2d2d2d]" />

          {/* Bold */}
          <button
            onClick={toggleFontWeight}
            className={`p-1.5 rounded transition-colors ${
              selectedElementData.fontWeight === 'bold'
                ? 'bg-[--nexus-cyan-dim] text-[--nexus-cyan]'
                : 'hover:bg-[#2a2d2e] text-[#858585]'
            }`}
            title="Bold"
          >
            <Bold size={14} />
          </button>

          {/* Italic */}
          <button
            onClick={toggleFontStyle}
            className={`p-1.5 rounded transition-colors ${
              selectedElementData.fontStyle === 'italic'
                ? 'bg-[--nexus-cyan-dim] text-[--nexus-cyan]'
                : 'hover:bg-[#2a2d2e] text-[#858585]'
            }`}
            title="Italic"
          >
            <Italic size={14} />
          </button>

          {/* Strikethrough */}
          <button
            onClick={toggleStrikethrough}
            className={`p-1.5 rounded transition-colors ${
              selectedElementData.textDecoration === 'line-through'
                ? 'bg-[--nexus-cyan-dim] text-[--nexus-cyan]'
                : 'hover:bg-[#2a2d2e] text-[#858585]'
            }`}
            title="Strikethrough"
          >
            <Strikethrough size={14} />
          </button>

          <Separator orientation="vertical" className="h-5 bg-[#2d2d2d]" />

          {/* Color Picker */}
          <Popover>
            <PopoverTrigger asChild>
              <button
                className="p-1.5 rounded hover:bg-[#2a2d2e] transition-colors flex items-center gap-1"
                title="Text Color"
              >
                <div
                  className="w-4 h-4 rounded border border-[#2d2d2d]"
                  style={{ backgroundColor: selectedElementData.color || '#000000' }}
                />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2 bg-[#252526] border-[#2d2d2d]">
              <div className="space-y-2">
                <input
                  type="color"
                  value={selectedElementData.color || '#000000'}
                  onChange={(e) => handleFontStyleChange('color', e.target.value)}
                  className="w-full h-8"
                />
                <div className="grid grid-cols-5 gap-1">
                  {['#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#808080', '#FFA500'].map(color => (
                    <button
                      key={color}
                      onClick={() => handleFontStyleChange('color', color)}
                      className="w-6 h-6 rounded border border-[#2d2d2d] hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      )}
    </div>
  );
}
