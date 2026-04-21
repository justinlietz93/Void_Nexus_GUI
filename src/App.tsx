import { useState, useMemo, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Toolbar } from './components/Toolbar';
import { SimulationCanvas } from './components/SimulationCanvas';
import { PropertiesPanel } from './components/PropertiesPanel';
import { ConsolePanel } from './components/ConsolePanel';
import { DiagnosticsPanel } from './components/DiagnosticsPanel';
import { DataPanel } from './components/DataPanel';
import { ResearchAPIPanel } from './components/ResearchAPIPanel';
import { FileExplorer, FileNode } from './components/FileExplorer';
import { CodeEditor } from './components/CodeEditor';
import { ExperimentDesigner } from './components/ExperimentDesigner';
import { DataExportSidebar, ExportConfig } from './components/DataExportSidebar';
import { DataExportMain } from './components/DataExportMain';
import { ConvergenceSidebar } from './components/ConvergenceSidebar';
import { ConvergenceMain } from './components/ConvergenceMain';
import { AnalysisSidebar } from './components/AnalysisSidebar';
import { AnalysisMain } from './components/AnalysisMain';
import { ReproducibilitySidebar, ReproPackageConfig } from './components/ReproducibilitySidebar';
import { ReproducibilityMain } from './components/ReproducibilityMain';
import { ParameterSweepManager } from './components/ParameterSweepManager';
import { ActivityBar } from './components/ActivityBar';
import { StatusBar } from './components/StatusBar';
import { PanelContainer } from './components/PanelContainer';
import { TabBar, Tab } from './components/TabBar';
import { PlotView } from './components/PlotView';
import { ReportBuilder } from './components/ReportBuilder';
import { CommandPalette } from './components/CommandPalette';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from './components/ui/resizable';
import { KernelFamily } from './types/kernels';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Box, TrendingUp, FileText, FileCode, FileCode2, Network, BarChart3, Download, Package } from 'lucide-react';

export interface KernelInstance {
  id: string;
  name: string;
  type: KernelFamily;
  active: boolean;
  params: Record<string, number>;
  equation?: string;
}

export default function App() {
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedKernel, setSelectedKernel] = useState<string | null>('rd_main');
  const [simulationTime, setSimulationTime] = useState(0);
  const [fps, setFps] = useState(60);
  
  // Panel visibility state
  const [activeView, setActiveView] = useState('kernels');
  const [showSidebar, setShowSidebar] = useState(true);
  const [showBottomPanel, setShowBottomPanel] = useState(true);
  const [showProperties, setShowProperties] = useState(true);
  const [bottomPanelTab, setBottomPanelTab] = useState('console');
  const [dataViewMode, setDataViewMode] = useState<'timeseries' | 'kernels'>('timeseries');
  
  // Center tabs state
  const [centerTabs, setCenterTabs] = useState<Tab[]>([
    { id: 'canvas-1', title: 'Simulation Canvas', type: 'canvas', icon: <Box size={14} />, closable: false },
    { id: 'plot-1', title: 'Real-time Plot', type: 'plot', icon: <TrendingUp size={14} />, closable: true },
    { id: 'experiment-1', title: 'Experiment Designer', type: 'experiment', icon: <Network size={14} />, closable: true },
  ]);
  const [activeCenterTab, setActiveCenterTab] = useState('canvas-1');
  
  // Command palette state
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  
  // Research panel states
  const [exportConfig, setExportConfig] = useState<ExportConfig | null>(null);
  const [reproPackageConfig, setReproPackageConfig] = useState<ReproPackageConfig | null>(null);
  const [analysisTab, setAnalysisTab] = useState('fft');
  
  const [consoleMessages, setConsoleMessages] = useState<Array<{ type: string; message: string; time: string }>>([ 
    { type: 'success', message: 'Void Nexus Physics Engine v3.0.0 initialized', time: '10:23:45' },
    { type: 'info', message: 'Klein-Gordon:Reaction-Diffusion core loaded', time: '10:23:45' },
    { type: 'info', message: 'Canonical equation registry: 136 entries active', time: '10:23:46' },
    { type: 'success', message: 'Metriplectic degeneracy gates online', time: '10:23:46' },
    { type: 'info', message: 'VDM-E-015: RD Gradient Flow ready', time: '10:23:47' },
  ]);

  const [kernels, setKernels] = useState<KernelInstance[]>([
    {
      id: 'rd_main',
      name: 'RD_Primary',
      type: 'ReactionDiffusion',
      active: true,
      params: { Dφ: 1.0, Dm: 0.5, α: 0.25, β: 0.1, γ: 0.0 },
      equation: 'VDM-E-015',
    },
    {
      id: 'metric_core',
      name: 'Metriplectic_Core',
      type: 'MetriplecticCore',
      active: true,
      params: { H_weight: 1.0, S_weight: 0.5, degeneracy_tol: 1e-6 },
      equation: 'VDM-E-104',
    },
    {
      id: 'kg_1',
      name: 'KG_Wave',
      type: 'KleinGordon',
      active: false,
      params: { c2: 2.0, m2: 1.0, V_cubic: 0.1 },
      equation: 'VDM-E-014',
    },
    {
      id: 'agency_1',
      name: 'Agency_Steering',
      type: 'AgencyField',
      active: false,
      params: { D: 0.5, γ: 0.1, S0: 1.0 },
      equation: 'VDM-E-001',
    },
    {
      id: 'telegraph_1',
      name: 'Telegraph_Flux',
      type: 'TelegraphTransport',
      active: false,
      params: { c_speed: 1.0, tau_relax: 0.1, fisher_bound: 10.0 },
      equation: 'VDM-E-062',
    },
  ]);

  const [globalParams, setGlobalParams] = useState({
    timeStep: 0.001,
    spatialRes: 128,
    cflFactor: 0.5,
    tolerance: 1e-8,
  });

  const [invariants, setInvariants] = useState({
    energy: 1.234,
    entropy: 0.567,
    lyapunov: 2.345,
    deltaLyapunov: -0.0001,
    mass: 1.0,
    energyDrift: 2.3e-8,
  });

  // Data table state - starts with sample data
  const [dataTableRows, setDataTableRows] = useState<Array<Record<string, string | number>>>([
    { time: 0.000, energy: 1.234, entropy: 0.567, lyapunov: 2.345, mass: 1.000, drift: 2.3e-8 },
  ]);

  // Generate kernel summary data for display
  const kernelSummaryData = useMemo(() => {
    return kernels.map(kernel => ({
      kernel: kernel.name,
      type: kernel.type,
      active: kernel.active,
      equation: kernel.equation || 'N/A',
      ...Object.entries(kernel.params).reduce((acc, [key, val]) => ({
        ...acc,
        [key]: val,
      }), {}),
    }));
  }, [kernels]);

  // File system state
  const [fileTree, setFileTree] = useState<FileNode[]>([
    {
      id: 'examples',
      name: 'examples',
      type: 'folder',
      path: '/examples',
      children: [
        {
          id: 'ex-rd',
          name: 'reaction_diffusion.py',
          type: 'file',
          path: '/examples/reaction_diffusion.py',
          language: 'python',
          content: `# Reaction-Diffusion Simulation
# Void Nexus Physics Engine

import numpy as np
from voidnexus import ReactionDiffusionKernel

# Initialize kernel with VDM-E-015 parameters
kernel = ReactionDiffusionKernel(
    Dφ=1.0,
    Dm=0.5,
    α=0.25,
    β=0.1,
    γ=0.0
)

# Run simulation
result = kernel.simulate(
    steps=1000,
    dt=0.001,
    grid_size=128
)

print(f"Mass conserved: {result.mass_error < 1e-8}")
print(f"Energy drift: {result.energy_drift:.2e}")
`,
        },
        {
          id: 'ex-kg',
          name: 'klein_gordon.cpp',
          type: 'file',
          path: '/examples/klein_gordon.cpp',
          language: 'cpp',
          content: `// Klein-Gordon Wave Equation
// VDM-E-014 Implementation

#include "voidnexus/klein_gordon.h"

int main() {
    // Initialize Klein-Gordon kernel
    KleinGordonKernel kg(
        /*c2=*/ 2.0,
        /*m2=*/ 1.0,
        /*V_cubic=*/ 0.1
    );
    
    // Set initial conditions
    kg.set_gaussian_wave(sigma=0.1, k0=5.0);
    
    // Evolve system
    for (int step = 0; step < 10000; step++) {
        kg.step(dt=0.001);
        
        if (step % 100 == 0) {
            std::cout << "Step " << step 
                      << ", Energy: " << kg.energy() 
                      << std::endl;
        }
    }
    
    return 0;
}
`,
        },
      ],
    },
    {
      id: 'kernels',
      name: 'kernels',
      type: 'folder',
      path: '/kernels',
      children: [
        {
          id: 'ker-config',
          name: 'kernel_config.json',
          type: 'file',
          path: '/kernels/kernel_config.json',
          language: 'json',
          content: `{
  "kernels": [
    {
      "id": "rd_main",
      "name": "RD_Primary",
      "type": "ReactionDiffusion",
      "equation": "VDM-E-015",
      "parameters": {
        "Dφ": 1.0,
        "Dm": 0.5,
        "α": 0.25,
        "β": 0.1,
        "γ": 0.0
      }
    },
    {
      "id": "metric_core",
      "name": "Metriplectic_Core",
      "type": "MetriplecticCore",
      "equation": "VDM-E-104",
      "parameters": {
        "H_weight": 1.0,
        "S_weight": 0.5,
        "degeneracy_tol": 1e-6
      }
    }
  ]
}
`,
        },
      ],
    },
    {
      id: 'docs',
      name: 'documentation',
      type: 'folder',
      path: '/documentation',
      children: [
        {
          id: 'doc-readme',
          name: 'README.md',
          type: 'file',
          path: '/documentation/README.md',
          language: 'markdown',
          content: `# Void Nexus Physics Engine

## Overview

Void Nexus is a comprehensive physics simulation framework based on metriplectic split Klein-Gordon:Reaction-Diffusion dynamics.

## Features

- **11 Kernel Families**: Reaction-Diffusion, Klein-Gordon, Metriplectic, Agency Fields, and more
- **Mass Conservation**: Exact conservation to machine precision
- **Energy Stability**: Controlled energy drift with degeneracy conditions
- **Real-time Visualization**: 2D and 3D rendering with live invariant monitoring

## Canonical Equations

The system is driven by 136+ canonical equations from the VDM (Void Dynamics Model):

- VDM-E-001 to VDM-E-015: Core dynamics
- VDM-E-016 to VDM-E-062: Transport and Telegraph equations
- VDM-E-063 to VDM-E-104: Metriplectic framework
- VDM-E-105 to VDM-E-136: Advanced coupling and stability

## Usage

See examples/ directory for implementation samples.
`,
        },
      ],
    },
    {
      id: 'notes',
      name: 'notes.txt',
      type: 'file',
      path: '/notes.txt',
      language: 'text',
      content: `Void Nexus Research Notes
==========================

TODO:
- Test metriplectic degeneracy at high coupling
- Verify mass conservation in agency field interactions
- Analyze Lyapunov exponent stability margins
- Benchmark GPU acceleration vs CPU baseline

Ideas:
- Multi-scale coupling between RD and KG kernels
- Adaptive mesh refinement for sharp gradients
- Quantum correction terms for extreme field values

References:
- arXiv:2401.xxxxx - Metriplectic frameworks
- Nature Physics (2024) - Reaction-diffusion patterns
`,
    },
  ]);
  
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [openEditorTabs, setOpenEditorTabs] = useState<Map<string, FileNode>>(new Map());

  // Find file by id in tree
  const findFileById = (nodes: FileNode[], id: string): FileNode | null => {
    for (const node of nodes) {
      if (node.id === id) return node;
      if (node.children) {
        const found = findFileById(node.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const selectedFile = selectedFileId ? findFileById(fileTree, selectedFileId) : null;

  const handleSimulationToggle = () => {
    setIsSimulating(!isSimulating);
    const newMessage = {
      type: isSimulating ? 'info' : 'success',
      message: isSimulating ? 'Simulation paused - all kernels frozen' : 'Simulation running - active kernels engaged',
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
    };
    setConsoleMessages([...consoleMessages, newMessage]);
  };

  const handleReset = () => {
    setIsSimulating(false);
    setSimulationTime(0);
    setDataTableRows([]);
    const newMessage = {
      type: 'info',
      message: 'All kernels reset to initial conditions (t=0)',
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
    };
    setConsoleMessages([...consoleMessages, newMessage]);
  };

  // Auto-capture data when simulation is running
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setDataTableRows((prev) => {
        // Keep last 100 rows to avoid memory issues
        const newRow = {
          time: simulationTime,
          energy: invariants.energy,
          entropy: invariants.entropy,
          lyapunov: invariants.lyapunov,
          mass: invariants.mass,
          drift: invariants.energyDrift,
        };
        
        const updated = [...prev, newRow];
        if (updated.length > 100) {
          updated.shift();
        }
        return updated;
      });
    }, 1000); // Capture every 1 second

    return () => clearInterval(interval);
  }, [isSimulating, simulationTime, invariants]);

  const handleKernelParamUpdate = (kernelId: string, params: Record<string, number>) => {
    setKernels((prev) =>
      prev.map((k) => (k.id === kernelId ? { ...k, params } : k))
    );
    const newMessage = {
      type: 'success',
      message: `Kernel ${kernelId} parameters updated - recalculating invariants`,
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
    };
    setConsoleMessages([...consoleMessages, newMessage]);
  };

  const selectedKernelData = kernels.find((k) => k.id === selectedKernel) || null;

  // Center tab management
  const handleAddEditorTab = () => {
    const newTab: Tab = {
      id: `editor-${Date.now()}`,
      title: 'untitled.txt',
      type: 'editor',
      icon: <FileCode2 size={14} />,
      closable: true,
      modified: false,
    };
    setCenterTabs([...centerTabs, newTab]);
    setActiveCenterTab(newTab.id);
  };

  const handleAddReportTab = () => {
    const newTab: Tab = {
      id: `report-${Date.now()}`,
      title: 'New Report',
      type: 'report',
      icon: <FileText size={14} />,
      closable: true,
    };
    setCenterTabs([...centerTabs, newTab]);
    setActiveCenterTab(newTab.id);
  };

  const handleCreateTabFromPalette = (type: 'canvas' | 'plot' | 'report' | 'experiment') => {
    let newTab: Tab;
    
    switch (type) {
      case 'canvas':
        newTab = {
          id: `canvas-${Date.now()}`,
          title: 'Simulation Canvas',
          type: 'canvas',
          icon: <Box size={14} />,
          closable: true,
        };
        break;
      case 'plot':
        newTab = {
          id: `plot-${Date.now()}`,
          title: 'Real-time Plot',
          type: 'plot',
          icon: <TrendingUp size={14} />,
          closable: true,
        };
        break;
      case 'report':
        newTab = {
          id: `report-${Date.now()}`,
          title: 'New Report',
          type: 'report',
          icon: <FileText size={14} />,
          closable: true,
        };
        break;
      case 'experiment':
        newTab = {
          id: `experiment-${Date.now()}`,
          title: 'Experiment Designer',
          type: 'experiment',
          icon: <Network size={14} />,
          closable: true,
        };
        break;
    }
    
    setCenterTabs([...centerTabs, newTab]);
    setActiveCenterTab(newTab.id);
  };

  const handleCloseCenterTab = (tabId: string) => {
    const tabIndex = centerTabs.findIndex(t => t.id === tabId);
    if (tabIndex === -1) return;
    
    const newTabs = centerTabs.filter(t => t.id !== tabId);
    setCenterTabs(newTabs);
    
    // Clean up editor tab if it's an editor
    if (tabId.startsWith('editor-')) {
      setOpenEditorTabs(prev => {
        const next = new Map(prev);
        next.delete(tabId);
        return next;
      });
    }
    
    if (activeCenterTab === tabId && newTabs.length > 0) {
      const newActiveIndex = Math.min(tabIndex, newTabs.length - 1);
      setActiveCenterTab(newTabs[newActiveIndex].id);
    }
  };

  const renderCenterTabContent = (tabId: string) => {
    const tab = centerTabs.find(t => t.id === tabId);
    if (!tab) return null;

    switch (tab.type) {
      case 'canvas':
        return (
          <SimulationCanvas 
            isSimulating={isSimulating}
            kernels={kernels}
            selectedKernel={selectedKernel}
            globalParams={globalParams}
            onTimeUpdate={setSimulationTime}
            onInvariantsUpdate={setInvariants}
            onFpsUpdate={setFps}
            showBottomPanel={showBottomPanel}
          />
        );
      
      case 'plot':
        return (
          <PlotView 
            isSimulating={isSimulating}
            invariants={invariants}
          />
        );
      
      case 'report':
        return (
          <ReportBuilder 
            onExport={(report) => {
              console.log('Exporting report:', report);
            }}
          />
        );
      
      case 'editor':
        // Get the file associated with this editor tab
        const editorFile = openEditorTabs.get(tabId);
        
        // Handle untitled files (new editors)
        if (!editorFile) {
          return (
            <CodeEditor 
              initialContent={''}
              fileName={tab.title || 'untitled.txt'}
              language={'text'}
              onSave={(content) => {
                // Create a new file in the file tree when saving untitled
                const fileName = tab.title || 'untitled.txt';
                const newFile: FileNode = {
                  id: `file-${Date.now()}`,
                  name: fileName,
                  type: 'file',
                  path: `/${fileName}`,
                  language: 'text',
                  content: content,
                };
                
                setFileTree([...fileTree, newFile]);
                
                // Associate this tab with the new file
                setOpenEditorTabs(prev => new Map(prev).set(tabId, newFile));
                
                // Update tab to show saved state
                setCenterTabs(prev => prev.map(t => 
                  t.id === tabId ? { ...t, modified: false, title: fileName } : t
                ));
                
                const newMessage = {
                  type: 'success' as const,
                  message: `File saved: ${fileName}`,
                  time: new Date().toLocaleTimeString('en-US', { hour12: false }),
                };
                setConsoleMessages([...consoleMessages, newMessage]);
              }}
            />
          );
        }
        
        return (
          <CodeEditor 
            initialContent={editorFile.content || ''}
            fileName={editorFile.name}
            language={editorFile.language || 'text'}
            onSave={(content) => {
              console.log(`Saving ${editorFile.name}:`, content);
              // Update file content in tree
              const updateFileContent = (nodes: FileNode[]): FileNode[] => {
                return nodes.map(node => {
                  if (node.id === editorFile.id) {
                    return { ...node, content };
                  }
                  if (node.children) {
                    return { ...node, children: updateFileContent(node.children) };
                  }
                  return node;
                });
              };
              
              setFileTree(updateFileContent(fileTree));
              
              // Update in open editors
              setOpenEditorTabs(prev => {
                const next = new Map(prev);
                next.set(tabId, { ...editorFile, content });
                return next;
              });
              
              const newMessage = {
                type: 'success',
                message: `File saved: ${editorFile.name}`,
                time: new Date().toLocaleTimeString('en-US', { hour12: false }),
              };
              setConsoleMessages([...consoleMessages, newMessage]);
            }}
          />
        );
      
      case 'experiment':
        return (
          <ExperimentDesigner 
            onSave={(graph) => {
              console.log('Saving experiment graph:', graph);
              const newMessage = {
                type: 'success',
                message: `Experiment saved: ${graph.nodes.length} nodes, ${graph.connections.length} connections`,
                time: new Date().toLocaleTimeString('en-US', { hour12: false }),
              };
              setConsoleMessages([...consoleMessages, newMessage]);
            }}
            onRun={(graph) => {
              console.log('Running experiment:', graph);
              const newMessage = {
                type: 'info',
                message: `Executing experiment graph with ${graph.nodes.length} nodes...`,
                time: new Date().toLocaleTimeString('en-US', { hour12: false }),
              };
              setConsoleMessages([...consoleMessages, newMessage]);
            }}
          />
        );
      
      case 'sweep':
        return <ParameterSweepManager />;
      
      case 'analysis':
        return (
          <AnalysisMain 
            activeTab={analysisTab}
          />
        );
      
      case 'convergence':
        return (
          <ConvergenceMain 
            globalParams={globalParams}
          />
        );
      
      case 'export-main':
        return (
          <DataExportMain 
            exportConfig={exportConfig || undefined}
          />
        );
      
      case 'repro-main':
        return (
          <ReproducibilityMain 
            packageConfig={reproPackageConfig}
          />
        );
      
      default:
        return (
          <div className="flex items-center justify-center h-full text-[#858585]">
            Unknown tab type
          </div>
        );
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#1e1e1e] text-[--nexus-text-primary] overflow-hidden">
      <Toolbar 
        isSimulating={isSimulating}
        onSimulationToggle={handleSimulationToggle}
        onReset={handleReset}
        onToggleSidebar={() => setShowSidebar(!showSidebar)}
        onTogglePanel={() => setShowBottomPanel(!showBottomPanel)}
        onToggleProperties={() => setShowProperties(!showProperties)}
        showSidebar={showSidebar}
        showPanel={showBottomPanel}
        showProperties={showProperties}
      />
      
      <div className="flex-1 flex min-h-0">
        {/* Activity Bar */}
        <ActivityBar 
          activeView={activeView} 
          onViewChange={(view) => {
            // Research-grade tools open BOTH sidebar AND center tab
            if (view === 'analysis') {
              setActiveView('analysis');
              setShowSidebar(true);
              const existingTab = centerTabs.find(t => t.type === 'analysis');
              if (!existingTab) {
                const newTab: Tab = {
                  id: `analysis-${Date.now()}`,
                  title: 'Analysis Toolbox',
                  type: 'analysis',
                  icon: <BarChart3 size={14} />,
                  closable: true,
                };
                setCenterTabs([...centerTabs, newTab]);
                setActiveCenterTab(newTab.id);
              } else {
                setActiveCenterTab(existingTab.id);
              }
              return;
            }
            if (view === 'convergence') {
              setActiveView('convergence');
              setShowSidebar(true);
              const existingTab = centerTabs.find(t => t.type === 'convergence');
              if (!existingTab) {
                const newTab: Tab = {
                  id: `convergence-${Date.now()}`,
                  title: 'Convergence Analysis',
                  type: 'convergence',
                  icon: <TrendingUp size={14} />,
                  closable: true,
                };
                setCenterTabs([...centerTabs, newTab]);
                setActiveCenterTab(newTab.id);
              } else {
                setActiveCenterTab(existingTab.id);
              }
              return;
            }
            // Default sidebar behavior
            setActiveView(view);
            setShowSidebar(true);
          }} 
        />
        
        {/* Main Content Area */}
        <div className="flex-1 flex min-h-0">
          <ResizablePanelGroup direction="horizontal" className="flex-1">
            {/* Left Sidebar */}
            {showSidebar && (
              <>
                <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
                  {activeView === 'files' && (
                    <PanelContainer
                      title="File Explorer"
                      onClose={() => setShowSidebar(false)}
                    >
                      <FileExplorer 
                        files={fileTree}
                        selectedFile={selectedFileId}
                        onSelectFile={(file) => {
                          setSelectedFileId(file.id);
                          
                          // Open file in editor tab
                          const editorTabId = `editor-${file.id}`;
                          const existingTab = centerTabs.find(t => t.id === editorTabId);
                          
                          if (!existingTab) {
                            setCenterTabs(prev => [
                              ...prev,
                              {
                                id: editorTabId,
                                title: file.name,
                                type: 'editor',
                                icon: <FileCode size={14} />,
                                closable: true,
                              }
                            ]);
                          }
                          
                          setActiveCenterTab(editorTabId);
                          
                          // Store file in open editors
                          setOpenEditorTabs(prev => new Map(prev).set(editorTabId, file));
                        }}
                        onCreateFile={() => {
                          console.log('Create new file');
                        }}
                        onCreateFolder={() => {
                          console.log('Create new folder');
                        }}
                      />
                    </PanelContainer>
                  )}
                  
                  {activeView === 'kernels' && (
                    <PanelContainer
                      title="Kernel Explorer"
                      onClose={() => setShowSidebar(false)}
                      actions={
                        <span className="text-[10px] text-[#858585] mr-2">
                          {kernels.filter(k => k.active).length} active
                        </span>
                      }
                    >
                      <Sidebar 
                        kernels={kernels}
                        onSelectKernel={setSelectedKernel} 
                        selectedKernel={selectedKernel}
                        onToggleKernel={(id) => {
                          setKernels((prev) =>
                            prev.map((k) => (k.id === id ? { ...k, active: !k.active } : k))
                          );
                          const kernel = kernels.find(k => k.id === id);
                          const newMessage = {
                            type: 'info',
                            message: `Kernel ${kernel?.name} ${!kernel?.active ? 'activated' : 'deactivated'}`,
                            time: new Date().toLocaleTimeString('en-US', { hour12: false }),
                          };
                          setConsoleMessages([...consoleMessages, newMessage]);
                        }}
                      />
                    </PanelContainer>
                  )}
                  
                  {activeView === 'research' && (
                    <PanelContainer
                      title="Research API"
                      onClose={() => setShowSidebar(false)}
                    >
                      <ResearchAPIPanel 
                        onAddToReport={(paper) => {
                          console.log('Adding paper to report:', paper);
                          // In future, this could add the paper to an active report tab
                        }}
                      />
                    </PanelContainer>
                  )}
                  
                  {activeView === 'diagnostics' && (
                    <PanelContainer
                      title="Diagnostics"
                      onClose={() => setShowSidebar(false)}
                    >
                      <DiagnosticsPanel 
                        invariants={invariants}
                        time={simulationTime}
                        activeKernels={kernels.filter(k => k.active).length}
                      />
                    </PanelContainer>
                  )}
                  
                  {activeView === 'export' && (
                    <PanelContainer
                      title="Data Export"
                      onClose={() => setShowSidebar(false)}
                    >
                      <DataExportSidebar 
                        onExport={(config) => {
                          // Actually export the data (download)
                          const exportData = {
                            timestamp: new Date().toISOString(),
                            name: config.name,
                            format: config.format,
                            precision: config.precision,
                            metadata: config.includeMetadata ? { /* metadata here */ } : undefined,
                            provenance: config.includeProvenance ? { /* provenance here */ } : undefined,
                            customMetadata: config.customMetadata ? JSON.parse(config.customMetadata) : undefined,
                          };
                          
                          const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `${config.name}_${Date.now()}.${config.format}`;
                          a.click();
                          URL.revokeObjectURL(url);
                          
                          setConsoleMessages([...consoleMessages, {
                            type: 'success',
                            message: `Data exported: ${config.name}.${config.format}`,
                            time: new Date().toLocaleTimeString('en-US', { hour12: false }),
                          }]);
                        }}
                        onViewHistory={() => {
                          // Open the export history tab
                          const existingTab = centerTabs.find(t => t.type === 'export-main');
                          if (!existingTab) {
                            const newTab: Tab = {
                              id: `export-main-${Date.now()}`,
                              title: 'Export History',
                              type: 'export-main',
                              icon: <Download size={14} />,
                              closable: true,
                            };
                            setCenterTabs([...centerTabs, newTab]);
                            setActiveCenterTab(newTab.id);
                          } else {
                            setActiveCenterTab(existingTab.id);
                          }
                        }}
                      />
                    </PanelContainer>
                  )}
                  
                  {activeView === 'reproducibility' && (
                    <PanelContainer
                      title="Reproducibility Package"
                      onClose={() => setShowSidebar(false)}
                    >
                      <ReproducibilitySidebar 
                        onGenerate={(config) => {
                          // Actually generate and download the package
                          setReproPackageConfig(config);
                          
                          const packageBundle = {
                            packageInfo: {
                              name: config.packageName,
                              author: config.author,
                              description: config.description,
                              generated: new Date().toISOString()
                            },
                            files: {
                              'manifest.json': JSON.stringify({ 
                                package: config.packageName,
                                author: config.author,
                                timestamp: new Date().toISOString()
                              }, null, 2),
                              ...(config.includeReadme && { 'README.md': `# ${config.packageName}\n\n${config.description}` }),
                              ...(config.includeDocker && { 'Dockerfile': 'FROM node:18-alpine\n...' }),
                            }
                          };
                          
                          const blob = new Blob([JSON.stringify(packageBundle, null, 2)], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `${config.packageName.replace(/\s+/g, '_')}_repro_${Date.now()}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                          
                          setConsoleMessages([...consoleMessages, {
                            type: 'success',
                            message: `Reproducibility package generated: ${config.packageName}`,
                            time: new Date().toLocaleTimeString('en-US', { hour12: false }),
                          }]);
                        }}
                        onPreview={() => {
                          // Just open the preview tab
                          const existingTab = centerTabs.find(t => t.type === 'repro-main');
                          if (!existingTab) {
                            const newTab: Tab = {
                              id: `repro-main-${Date.now()}`,
                              title: 'Package Preview',
                              type: 'repro-main',
                              icon: <Package size={14} />,
                              closable: true,
                            };
                            setCenterTabs([...centerTabs, newTab]);
                            setActiveCenterTab(newTab.id);
                          } else {
                            setActiveCenterTab(existingTab.id);
                          }
                        }}
                      />
                    </PanelContainer>
                  )}
                  
                  {activeView === 'convergence' && (
                    <PanelContainer
                      title="Convergence Analysis"
                      onClose={() => setShowSidebar(false)}
                    >
                      <ConvergenceSidebar />
                    </PanelContainer>
                  )}
                  
                  {activeView === 'analysis' && (
                    <PanelContainer
                      title="Analysis Toolbox"
                      onClose={() => setShowSidebar(false)}
                    >
                      <AnalysisSidebar 
                        activeTab={analysisTab}
                        onTabChange={setAnalysisTab}
                      />
                    </PanelContainer>
                  )}
                  
                  {activeView === 'ai-assistant' && (
                    <PanelContainer
                      title="AI Assistant"
                      onClose={() => setShowSidebar(false)}
                    >
                      <div className="p-4 space-y-3">
                        <div className="text-xs text-[--nexus-text-secondary]">
                          AI Assistant (Coming Soon)
                        </div>
                        <div className="text-[10px] text-[#858585] space-y-2">
                          <p>Planned features:</p>
                          <ul className="list-disc list-inside space-y-1 pl-2">
                            <li>Natural language kernel configuration</li>
                            <li>Equation derivation assistance</li>
                            <li>Paper summarization</li>
                            <li>Code generation for custom kernels</li>
                            <li>Simulation optimization suggestions</li>
                            <li>Research question answering</li>
                          </ul>
                        </div>
                      </div>
                    </PanelContainer>
                  )}
                  

                  
                  {activeView === 'layout' && (
                    <PanelContainer
                      title="Layout Manager"
                      onClose={() => setShowSidebar(false)}
                    >
                      <div className="p-4 text-xs text-[#858585]">
                        Layout management coming soon
                      </div>
                    </PanelContainer>
                  )}
                </ResizablePanel>
              </>
            )}
            
            {/* Editor Area with Tabs */}
            {showSidebar && (
              <ResizableHandle className="w-[1px] bg-[--nexus-border] hover:bg-[--nexus-cyan] transition-colors" />
            )}
            <ResizablePanel defaultSize={showSidebar ? 55 : 70} minSize={30}>
              <ResizablePanelGroup direction="vertical">
                {/* Center Canvas with Tab Bar */}
                <ResizablePanel defaultSize={showBottomPanel ? 70 : 100} minSize={30}>
                  <div className="h-full bg-[#1e1e1e] flex flex-col">
                    {/* Tab Bar */}
                    <TabBar
                      tabs={centerTabs}
                      activeTab={activeCenterTab}
                      onTabChange={setActiveCenterTab}
                      onTabClose={handleCloseCenterTab}
                      onTabAdd={handleAddEditorTab}
                      addButtonLabel="New Editor"
                      onReportAdd={handleAddReportTab}
                      reportButtonLabel="New Report"
                    />
                    
                    {/* Tab Content */}
                    <div className="flex-1 overflow-hidden">
                      {renderCenterTabContent(activeCenterTab)}
                    </div>
                  </div>
                </ResizablePanel>
                
                {/* Bottom Panel */}
                {showBottomPanel && (
                  <>
                    <ResizableHandle className="h-[1px] bg-[#2d2d2d] hover:bg-[--nexus-cyan] transition-colors" />
                    <ResizablePanel defaultSize={30} minSize={15} maxSize={50}>
                      <div className="h-full bg-[#1e1e1e] border-t border-[#2d2d2d]">
                        <Tabs value={bottomPanelTab} onValueChange={setBottomPanelTab} className="h-full flex flex-col">
                          <div className="h-9 bg-[#252526] border-b border-[#2d2d2d] flex items-center justify-between px-2 shrink-0">
                            <TabsList className="h-8 bg-transparent p-0 gap-1">
                              <TabsTrigger 
                                value="console" 
                                className="h-8 px-3 text-[13px] data-[state=active]:bg-[#1e1e1e] data-[state=active]:text-[--nexus-text-primary] text-[#858585] rounded-none border-t-2 border-transparent data-[state=active]:border-[--nexus-cyan]"
                              >
                                Console
                              </TabsTrigger>
                              <TabsTrigger 
                                value="data"
                                className="h-8 px-3 text-[13px] data-[state=active]:bg-[#1e1e1e] data-[state=active]:text-[--nexus-text-primary] text-[#858585] rounded-none border-t-2 border-transparent data-[state=active]:border-[--nexus-cyan]"
                              >
                                Data
                              </TabsTrigger>
                            </TabsList>
                            <button
                              onClick={() => setShowBottomPanel(false)}
                              className="p-1 hover:bg-[#2a2d2e] rounded transition-colors text-[#858585]"
                            >
                              ×
                            </button>
                          </div>
                          
                          <TabsContent value="console" className="flex-1 m-0 overflow-hidden">
                            <ConsolePanel messages={consoleMessages} />
                          </TabsContent>
                          
                          <TabsContent value="data" className="flex-1 m-0 overflow-hidden">
                            <div className="h-full flex flex-col">
                              {/* View Mode Selector */}
                              <div className="h-9 bg-[#252526] border-b border-[#2d2d2d] flex items-center justify-between px-3 shrink-0">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => setDataViewMode('timeseries')}
                                    className={`h-6 px-3 text-[11px] rounded transition-colors ${
                                      dataViewMode === 'timeseries'
                                        ? 'bg-[--nexus-cyan] text-[#1e1e1e]'
                                        : 'bg-[#1e1e1e] text-[#858585] hover:text-[--nexus-text-primary]'
                                    }`}
                                  >
                                    Time Series
                                  </button>
                                  <button
                                    onClick={() => setDataViewMode('kernels')}
                                    className={`h-6 px-3 text-[11px] rounded transition-colors ${
                                      dataViewMode === 'kernels'
                                        ? 'bg-[--nexus-cyan] text-[#1e1e1e]'
                                        : 'bg-[#1e1e1e] text-[#858585] hover:text-[--nexus-text-primary]'
                                    }`}
                                  >
                                    Kernel Parameters
                                  </button>
                                </div>
                              </div>
                              
                              {/* Data Panel */}
                              <div className="flex-1 overflow-hidden">
                                <DataPanel 
                                  data={dataViewMode === 'timeseries' ? dataTableRows : kernelSummaryData}
                                  title={dataViewMode === 'timeseries' ? 'Time Series Data' : 'Kernel Configuration'}
                                  onRefresh={dataViewMode === 'timeseries' ? () => {
                                    // Add a new data row with current invariants
                                    setDataTableRows(prev => [
                                      ...prev,
                                      {
                                        time: simulationTime,
                                        energy: invariants.energy,
                                        entropy: invariants.entropy,
                                        lyapunov: invariants.lyapunov,
                                        mass: invariants.mass,
                                        drift: invariants.energyDrift,
                                      }
                                    ]);
                                  } : undefined}
                                />
                              </div>
                            </div>
                          </TabsContent>
                        </Tabs>
                      </div>
                    </ResizablePanel>
                  </>
                )}
              </ResizablePanelGroup>
            </ResizablePanel>
            
            {/* Right Sidebar (Properties) */}
            {showProperties && (
              <>
                <ResizableHandle className="w-[1px] bg-[--nexus-border] hover:bg-[--nexus-cyan] transition-colors" />
                <ResizablePanel defaultSize={25} minSize={20} maxSize={35}>
                  <PanelContainer
                    title="Properties"
                    onClose={() => setShowProperties(false)}
                    borderSide="left"
                  >
                    <PropertiesPanel 
                      selectedKernel={selectedKernelData}
                      globalParams={globalParams}
                      onGlobalParamsChange={setGlobalParams}
                      onKernelParamsChange={handleKernelParamUpdate}
                    />
                  </PanelContainer>
                </ResizablePanel>
              </>
            )}
          </ResizablePanelGroup>
        </div>
      </div>
      
      {/* Status Bar */}
      <StatusBar 
        isSimulating={isSimulating}
        fps={fps}
        activeKernels={kernels.filter(k => k.active).length}
        time={simulationTime}
        errors={0}
        warnings={0}
      />
      
      {/* Command Palette (Ctrl/Cmd + P) */}
      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        onCreateTab={handleCreateTabFromPalette}
        onNavigateToTab={setActiveCenterTab}
        existingTabs={centerTabs.map(t => ({ 
          id: t.id, 
          title: t.title, 
          type: t.type 
        }))}
      />
      
      {/* Welcome Overlay (First time users) */}
      <WelcomeOverlay onDismiss={() => {}} />
    </div>
  );
}
