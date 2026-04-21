import { useState, useRef, useCallback, useEffect } from 'react';
import { 
  Play, 
  Square, 
  Save, 
  FolderOpen, 
  Plus, 
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Settings,
  ChevronRight,
  ChevronDown,
  Activity,
  Database,
  CheckCircle,
  Calculator,
  FileCode2,
  Wrench
} from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { ExperimentNode, NodeConnection, ExperimentGraph, CustomNodeDefinition, NodePortType } from '../types/nodes';

interface ExperimentDesignerProps {
  onSave?: (graph: ExperimentGraph) => void;
  onRun?: (graph: ExperimentGraph) => void;
}

// Default node library
const defaultNodeLibrary: CustomNodeDefinition[] = [
  // Instrument Nodes
  {
    id: 'mass-meter',
    type: 'mass_meter',
    name: 'Mass Meter',
    category: 'instrument',
    description: 'Measures total mass of the field',
    color: '#60A5FA',
    icon: '⚖️',
    inputs: [
      { name: 'Field', type: 'field', isInput: true, isConnected: false }
    ],
    outputs: [
      { name: 'Mass', type: 'number', isInput: false, isConnected: false }
    ],
    defaultData: { precision: 1e-8 }
  },
  {
    id: 'energy-meter',
    type: 'energy_meter',
    name: 'Energy Meter',
    category: 'instrument',
    description: 'Measures total energy',
    color: '#F59E0B',
    icon: '⚡',
    inputs: [
      { name: 'Field', type: 'field', isInput: true, isConnected: false }
    ],
    outputs: [
      { name: 'Energy', type: 'number', isInput: false, isConnected: false }
    ],
    defaultData: { precision: 1e-8 }
  },
  {
    id: 'lyapunov-meter',
    type: 'lyapunov_meter',
    name: 'Lyapunov Meter',
    category: 'instrument',
    description: 'Calculates Lyapunov exponent',
    color: '#8B5CF6',
    icon: '📊',
    inputs: [
      { name: 'Field', type: 'field', isInput: true, isConnected: false }
    ],
    outputs: [
      { name: 'Exponent', type: 'number', isInput: false, isConnected: false }
    ],
    defaultData: { window: 100 }
  },
  
  // Gate Nodes
  {
    id: 'threshold-gate',
    type: 'threshold_gate',
    name: 'Threshold Gate',
    category: 'gate',
    description: 'Pass if value exceeds threshold',
    color: '#10B981',
    icon: '🚦',
    inputs: [
      { name: 'Value', type: 'number', isInput: true, isConnected: false },
      { name: 'Threshold', type: 'number', isInput: true, isConnected: false }
    ],
    outputs: [
      { name: 'Pass', type: 'boolean', isInput: false, isConnected: false },
      { name: 'Trigger', type: 'trigger', isInput: false, isConnected: false }
    ],
    defaultData: { threshold: 1.0, mode: 'greater' }
  },
  {
    id: 'conservation-gate',
    type: 'conservation_gate',
    name: 'Conservation Gate',
    category: 'gate',
    description: 'Verify conservation law',
    color: '#10B981',
    icon: '✓',
    inputs: [
      { name: 'Initial', type: 'number', isInput: true, isConnected: false },
      { name: 'Current', type: 'number', isInput: true, isConnected: false }
    ],
    outputs: [
      { name: 'Pass', type: 'boolean', isInput: false, isConnected: false },
      { name: 'Error', type: 'number', isInput: false, isConnected: false }
    ],
    defaultData: { tolerance: 1e-6 }
  },
  
  // Storage Nodes
  {
    id: 'timeseries-storage',
    type: 'timeseries_storage',
    name: 'Time Series Storage',
    category: 'storage',
    description: 'Store values over time',
    color: '#EC4899',
    icon: '💾',
    inputs: [
      { name: 'Value', type: 'number', isInput: true, isConnected: false },
      { name: 'Timestamp', type: 'number', isInput: true, isConnected: false }
    ],
    outputs: [
      { name: 'Data', type: 'data', isInput: false, isConnected: false }
    ],
    defaultData: { maxSamples: 1000 }
  },
  {
    id: 'csv-export',
    type: 'csv_export',
    name: 'CSV Export',
    category: 'storage',
    description: 'Export data to CSV file',
    color: '#EC4899',
    icon: '📄',
    inputs: [
      { name: 'Data', type: 'data', isInput: true, isConnected: false }
    ],
    outputs: [],
    defaultData: { filename: 'export.csv', autoSave: false }
  },
  
  // Math Nodes
  {
    id: 'add',
    type: 'add',
    name: 'Add',
    category: 'math',
    description: 'Add two numbers',
    color: '#6366F1',
    icon: '+',
    inputs: [
      { name: 'A', type: 'number', isInput: true, isConnected: false },
      { name: 'B', type: 'number', isInput: true, isConnected: false }
    ],
    outputs: [
      { name: 'Result', type: 'number', isInput: false, isConnected: false }
    ],
    defaultData: {}
  },
  {
    id: 'multiply',
    type: 'multiply',
    name: 'Multiply',
    category: 'math',
    description: 'Multiply two numbers',
    color: '#6366F1',
    icon: '×',
    inputs: [
      { name: 'A', type: 'number', isInput: true, isConnected: false },
      { name: 'B', type: 'number', isInput: true, isConnected: false }
    ],
    outputs: [
      { name: 'Result', type: 'number', isInput: false, isConnected: false }
    ],
    defaultData: {}
  },
  
  // Kernel Nodes
  {
    id: 'rd-kernel',
    type: 'rd_kernel',
    name: 'Reaction-Diffusion',
    category: 'kernel',
    description: 'RD kernel output',
    color: '#14B8A6',
    icon: '🌊',
    inputs: [],
    outputs: [
      { name: 'Field', type: 'field', isInput: false, isConnected: false }
    ],
    defaultData: { kernelId: 'rd_main' }
  },
];

const getPortColor = (type: NodePortType): string => {
  switch (type) {
    case 'number': return '#60A5FA';
    case 'vector': return '#F59E0B';
    case 'field': return '#14B8A6';
    case 'boolean': return '#10B981';
    case 'data': return '#EC4899';
    case 'trigger': return '#8B5CF6';
    default: return '#858585';
  }
};

export function ExperimentDesigner({ onSave, onRun }: ExperimentDesignerProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const [nodes, setNodes] = useState<ExperimentNode[]>([]);
  const [connections, setConnections] = useState<NodeConnection[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<{ nodeId: string; portId: string } | null>(null);
  const [viewport, setViewport] = useState({ zoom: 1, pan: { x: 0, y: 0 } });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [isRunning, setIsRunning] = useState(false);
  const [nodeLibrary, setNodeLibrary] = useState<CustomNodeDefinition[]>(defaultNodeLibrary);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(['instrument', 'gate', 'storage']));
  const [showNodeBuilder, setShowNodeBuilder] = useState(false);

  const categoryIcons = {
    instrument: Activity,
    gate: CheckCircle,
    storage: Database,
    math: Calculator,
    kernel: FileCode2,
    custom: Wrench,
  };

  const categoryLabels = {
    instrument: 'Instruments',
    gate: 'Gates',
    storage: 'Storage',
    math: 'Math',
    kernel: 'Kernels',
    custom: 'Custom',
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const createNodeFromDefinition = (def: CustomNodeDefinition, position: { x: number; y: number }): ExperimentNode => {
    const nodeId = `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      id: nodeId,
      type: def.type,
      category: def.category,
      label: def.name,
      position,
      inputs: def.inputs.map((input, idx) => ({
        ...input,
        id: `${nodeId}-input-${idx}`,
        isConnected: false,
      })),
      outputs: def.outputs.map((output, idx) => ({
        ...output,
        id: `${nodeId}-output-${idx}`,
        isConnected: false,
      })),
      data: { ...def.defaultData },
      color: def.color,
      description: def.description,
    };
  };

  const handleAddNode = (definition: CustomNodeDefinition) => {
    const canvasRect = canvasRef.current?.getBoundingClientRect();
    if (!canvasRect) return;

    const position = {
      x: (canvasRect.width / 2 - viewport.pan.x) / viewport.zoom - 100,
      y: (canvasRect.height / 2 - viewport.pan.y) / viewport.zoom - 50,
    };

    const newNode = createNodeFromDefinition(definition, position);
    setNodes([...nodes, newNode]);
  };

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    setDraggingNode(nodeId);
    setSelectedNode(nodeId);
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0 && e.target === canvasRef.current) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - viewport.pan.x, y: e.clientY - viewport.pan.y });
      setSelectedNode(null);
    }
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (draggingNode) {
      setNodes(prev => prev.map(node => {
        if (node.id === draggingNode) {
          return {
            ...node,
            position: {
              x: node.position.x + e.movementX / viewport.zoom,
              y: node.position.y + e.movementY / viewport.zoom,
            },
          };
        }
        return node;
      }));
    } else if (isPanning) {
      setViewport(prev => ({
        ...prev,
        pan: {
          x: e.clientX - panStart.x,
          y: e.clientY - panStart.y,
        },
      }));
    }
  }, [draggingNode, isPanning, panStart, viewport.zoom]);

  const handleMouseUp = useCallback(() => {
    setDraggingNode(null);
    setIsPanning(false);
  }, []);

  useEffect(() => {
    if (draggingNode || isPanning) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingNode, isPanning, handleMouseMove, handleMouseUp]);

  const handlePortClick = (nodeId: string, portId: string, isInput: boolean) => {
    if (!connectingFrom) {
      if (!isInput) {
        setConnectingFrom({ nodeId, portId });
      }
    } else {
      if (isInput && connectingFrom.nodeId !== nodeId) {
        const sourcePort = nodes
          .find(n => n.id === connectingFrom.nodeId)
          ?.outputs.find(p => p.id === connectingFrom.portId);
        const targetPort = nodes
          .find(n => n.id === nodeId)
          ?.inputs.find(p => p.id === portId);

        if (sourcePort && targetPort && sourcePort.type === targetPort.type) {
          const newConnection: NodeConnection = {
            id: `conn-${Date.now()}`,
            sourceNodeId: connectingFrom.nodeId,
            sourcePortId: connectingFrom.portId,
            targetNodeId: nodeId,
            targetPortId: portId,
            type: sourcePort.type,
          };
          setConnections([...connections, newConnection]);
        }
      }
      setConnectingFrom(null);
    }
  };

  const handleDeleteNode = () => {
    if (selectedNode) {
      setNodes(nodes.filter(n => n.id !== selectedNode));
      setConnections(connections.filter(c => 
        c.sourceNodeId !== selectedNode && c.targetNodeId !== selectedNode
      ));
      setSelectedNode(null);
    }
  };

  const handleZoom = (delta: number) => {
    setViewport(prev => ({
      ...prev,
      zoom: Math.max(0.25, Math.min(2, prev.zoom + delta)),
    }));
  };

  const handleReset = () => {
    setViewport({ zoom: 1, pan: { x: 0, y: 0 } });
  };

  const getNodePosition = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    return node ? node.position : { x: 0, y: 0 };
  };

  const selectedNodeData = selectedNode ? nodes.find(n => n.id === selectedNode) : null;

  const groupedLibrary = nodeLibrary.reduce((acc, node) => {
    if (!acc[node.category]) {
      acc[node.category] = [];
    }
    acc[node.category].push(node);
    return acc;
  }, {} as Record<string, CustomNodeDefinition[]>);

  return (
    <div className="h-full bg-[#1e1e1e] flex">
      {/* Left Toolbox */}
      <div className="w-64 bg-[#252526] border-r border-[--nexus-border] flex flex-col">
        <div className="p-3 border-b border-[--nexus-border]">
          <h3 className="text-xs font-medium text-[--nexus-text-primary] mb-2">Node Library</h3>
          <Button
            onClick={() => setShowNodeBuilder(!showNodeBuilder)}
            className="w-full h-7 text-xs bg-[--nexus-cyan] hover:bg-[--nexus-cyan]/90 text-[#1e1e1e]"
          >
            <Plus size={12} className="mr-1" />
            Create Custom Node
          </Button>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2">
            {Object.entries(groupedLibrary).map(([category, defs]) => {
              const Icon = categoryIcons[category as keyof typeof categoryIcons];
              const isExpanded = expandedCategories.has(category);

              return (
                <div key={category} className="mb-2">
                  <button
                    onClick={() => toggleCategory(category)}
                    className="w-full flex items-center gap-2 px-2 py-1.5 hover:bg-[#2a2d2e] rounded text-xs text-[--nexus-text-secondary] transition-colors"
                  >
                    {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                    <Icon size={12} />
                    <span className="flex-1 text-left">{categoryLabels[category as keyof typeof categoryLabels]}</span>
                    <span className="text-[10px] text-[#858585]">{defs.length}</span>
                  </button>

                  {isExpanded && (
                    <div className="ml-2 mt-1 space-y-1">
                      {defs.map(def => (
                        <button
                          key={def.id}
                          onClick={() => handleAddNode(def)}
                          className="w-full flex items-center gap-2 px-2 py-1.5 hover:bg-[#2a2d2e] rounded text-xs transition-colors group"
                          title={def.description}
                        >
                          <span className="text-base">{def.icon}</span>
                          <span className="flex-1 text-left text-[--nexus-text-secondary] group-hover:text-[--nexus-text-primary]">
                            {def.name}
                          </span>
                          <div 
                            className="w-2 h-2 rounded-full" 
                            style={{ backgroundColor: def.color }}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="h-10 bg-[#252526] border-b border-[--nexus-border] flex items-center justify-between px-3">
          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                setIsRunning(!isRunning);
                if (onRun) {
                  onRun({
                    id: 'experiment-1',
                    name: 'Untitled Experiment',
                    nodes,
                    connections,
                    viewport,
                    metadata: {
                      created: new Date().toISOString(),
                      modified: new Date().toISOString(),
                    },
                  });
                }
              }}
              className={`h-7 px-3 text-xs ${
                isRunning 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-[--nexus-cyan] hover:bg-[--nexus-cyan]/90'
              } text-white`}
            >
              {isRunning ? (
                <>
                  <Square size={12} className="mr-1" />
                  Stop
                </>
              ) : (
                <>
                  <Play size={12} className="mr-1" />
                  Run Experiment
                </>
              )}
            </Button>

            <Separator orientation="vertical" className="h-5 bg-[#3e3e42]" />

            <Button
              onClick={() => {
                if (onSave) {
                  onSave({
                    id: 'experiment-1',
                    name: 'Untitled Experiment',
                    nodes,
                    connections,
                    viewport,
                    metadata: {
                      created: new Date().toISOString(),
                      modified: new Date().toISOString(),
                    },
                  });
                }
              }}
              className="h-7 px-3 text-xs bg-[#1e1e1e] hover:bg-[#2a2d2e] text-[--nexus-text-secondary]"
            >
              <Save size={12} className="mr-1" />
              Save
            </Button>

            <Button
              className="h-7 px-3 text-xs bg-[#1e1e1e] hover:bg-[#2a2d2e] text-[--nexus-text-secondary]"
            >
              <FolderOpen size={12} className="mr-1" />
              Load
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => handleZoom(-0.1)}
              className="h-7 w-7 p-0 bg-[#1e1e1e] hover:bg-[#2a2d2e] text-[--nexus-text-secondary]"
            >
              <ZoomOut size={14} />
            </Button>
            <span className="text-xs text-[#858585] w-12 text-center">
              {Math.round(viewport.zoom * 100)}%
            </span>
            <Button
              onClick={() => handleZoom(0.1)}
              className="h-7 w-7 p-0 bg-[#1e1e1e] hover:bg-[#2a2d2e] text-[--nexus-text-secondary]"
            >
              <ZoomIn size={14} />
            </Button>
            <Button
              onClick={handleReset}
              className="h-7 w-7 p-0 bg-[#1e1e1e] hover:bg-[#2a2d2e] text-[--nexus-text-secondary]"
            >
              <Maximize2 size={14} />
            </Button>

            {selectedNode && (
              <Button
                onClick={handleDeleteNode}
                className="h-7 px-3 text-xs bg-red-600 hover:bg-red-700 text-white"
              >
                <Trash2 size={12} className="mr-1" />
                Delete
              </Button>
            )}
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative overflow-hidden">
          <div
            ref={canvasRef}
            onMouseDown={handleCanvasMouseDown}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
            style={{
              backgroundImage: `
                linear-gradient(#2a2d2e 1px, transparent 1px),
                linear-gradient(90deg, #2a2d2e 1px, transparent 1px)
              `,
              backgroundSize: `${20 * viewport.zoom}px ${20 * viewport.zoom}px`,
              backgroundPosition: `${viewport.pan.x}px ${viewport.pan.y}px`,
            }}
          >
            <div
              style={{
                transform: `translate(${viewport.pan.x}px, ${viewport.pan.y}px) scale(${viewport.zoom})`,
                transformOrigin: '0 0',
              }}
            >
              {/* Render Connections */}
              <svg className="absolute inset-0 pointer-events-none" style={{ width: '10000px', height: '10000px' }}>
                {connections.map(conn => {
                  const sourceNode = nodes.find(n => n.id === conn.sourceNodeId);
                  const targetNode = nodes.find(n => n.id === conn.targetNodeId);
                  const sourcePort = sourceNode?.outputs.find(p => p.id === conn.sourcePortId);
                  const targetPort = targetNode?.inputs.find(p => p.id === conn.targetPortId);

                  if (!sourceNode || !targetNode || !sourcePort || !targetPort) return null;

                  const sourceX = sourceNode.position.x + 200;
                  const sourceY = sourceNode.position.y + 20 + sourceNode.outputs.indexOf(sourcePort) * 24 + 12;
                  const targetX = targetNode.position.x;
                  const targetY = targetNode.position.y + 40 + targetNode.inputs.indexOf(targetPort) * 24 + 12;

                  const dx = targetX - sourceX;
                  const controlOffset = Math.min(Math.abs(dx) * 0.5, 100);

                  return (
                    <path
                      key={conn.id}
                      d={`M ${sourceX} ${sourceY} C ${sourceX + controlOffset} ${sourceY}, ${targetX - controlOffset} ${targetY}, ${targetX} ${targetY}`}
                      stroke={getPortColor(conn.type)}
                      strokeWidth="2"
                      fill="none"
                      opacity="0.8"
                    />
                  );
                })}
              </svg>

              {/* Render Nodes */}
              {nodes.map(node => (
                <div
                  key={node.id}
                  onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                  className={`absolute cursor-move ${
                    selectedNode === node.id ? 'ring-2 ring-[--nexus-cyan]' : ''
                  }`}
                  style={{
                    left: node.position.x,
                    top: node.position.y,
                    width: '200px',
                  }}
                >
                  {/* Node Header */}
                  <div 
                    className="px-3 py-2 rounded-t border border-[#3e3e42] text-xs font-medium text-white"
                    style={{ backgroundColor: node.color }}
                  >
                    {node.label}
                  </div>

                  {/* Node Body */}
                  <div className="bg-[#1e1e1e] border-x border-b border-[#3e3e42] rounded-b">
                    {/* Input Ports */}
                    {node.inputs.length > 0 && (
                      <div className="p-2 space-y-1">
                        {node.inputs.map(port => (
                          <div key={port.id} className="flex items-center gap-2 text-[10px]">
                            <button
                              onClick={() => handlePortClick(node.id, port.id, true)}
                              className="w-3 h-3 rounded-full border-2 hover:scale-125 transition-transform"
                              style={{ 
                                borderColor: getPortColor(port.type),
                                backgroundColor: port.isConnected ? getPortColor(port.type) : 'transparent'
                              }}
                            />
                            <span className="text-[--nexus-text-secondary]">{port.name}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Output Ports */}
                    {node.outputs.length > 0 && (
                      <div className="p-2 space-y-1">
                        {node.outputs.map(port => (
                          <div key={port.id} className="flex items-center justify-end gap-2 text-[10px]">
                            <span className="text-[--nexus-text-secondary]">{port.name}</span>
                            <button
                              onClick={() => handlePortClick(node.id, port.id, false)}
                              className="w-3 h-3 rounded-full border-2 hover:scale-125 transition-transform"
                              style={{ 
                                borderColor: getPortColor(port.type),
                                backgroundColor: port.isConnected ? getPortColor(port.type) : 'transparent'
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="h-6 bg-[#252526] border-t border-[--nexus-border] flex items-center justify-between px-3 text-[10px] text-[#858585]">
          <span>{nodes.length} nodes, {connections.length} connections</span>
          <span>{isRunning ? '🟢 Running' : '⚪ Idle'}</span>
        </div>
      </div>

      {/* Right Properties Panel */}
      {selectedNodeData && (
        <div className="w-64 bg-[#252526] border-l border-[--nexus-border] flex flex-col">
          <div className="p-3 border-b border-[--nexus-border]">
            <div className="flex items-center gap-2 mb-2">
              <Settings size={14} className="text-[--nexus-cyan]" />
              <h3 className="text-xs font-medium text-[--nexus-text-primary]">Node Properties</h3>
            </div>
            <p className="text-[10px] text-[#858585]">{selectedNodeData.label}</p>
          </div>

          <ScrollArea className="flex-1 p-3">
            <div className="space-y-3">
              <div>
                <Label className="text-[10px] text-[#858585]">Type</Label>
                <Input
                  value={selectedNodeData.type}
                  readOnly
                  className="h-7 mt-1 text-xs bg-[#1e1e1e] border-[#3e3e42] text-[--nexus-text-secondary]"
                />
              </div>

              <div>
                <Label className="text-[10px] text-[#858585]">Position</Label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <Input
                    value={Math.round(selectedNodeData.position.x)}
                    readOnly
                    className="h-7 text-xs bg-[#1e1e1e] border-[#3e3e42] text-[--nexus-text-secondary]"
                  />
                  <Input
                    value={Math.round(selectedNodeData.position.y)}
                    readOnly
                    className="h-7 text-xs bg-[#1e1e1e] border-[#3e3e42] text-[--nexus-text-secondary]"
                  />
                </div>
              </div>

              {Object.entries(selectedNodeData.data).map(([key, value]) => (
                <div key={key}>
                  <Label className="text-[10px] text-[#858585] capitalize">{key}</Label>
                  <Input
                    value={value?.toString() || ''}
                    onChange={(e) => {
                      setNodes(nodes.map(n => {
                        if (n.id === selectedNode) {
                          return {
                            ...n,
                            data: {
                              ...n.data,
                              [key]: e.target.value,
                            },
                          };
                        }
                        return n;
                      }));
                    }}
                    className="h-7 mt-1 text-xs bg-[#1e1e1e] border-[#3e3e42] text-[--nexus-text-secondary]"
                  />
                </div>
              ))}

              {selectedNodeData.description && (
                <div>
                  <Label className="text-[10px] text-[#858585]">Description</Label>
                  <p className="mt-1 text-xs text-[--nexus-text-secondary] leading-relaxed">
                    {selectedNodeData.description}
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      )}
    </div>
  );
}
