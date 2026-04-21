import { useState } from 'react';
import { 
  Grid3x3, 
  Play, 
  Pause, 
  Trash2, 
  Plus,
  Download,
  BarChart3,
  CheckCircle2,
  Clock,
  XCircle
} from 'lucide-react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Progress } from './ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

interface ParameterRange {
  id: string;
  name: string;
  min: number;
  max: number;
  steps: number;
  scale: 'linear' | 'log';
}

interface SweepRun {
  id: string;
  parameters: Record<string, number>;
  status: 'pending' | 'running' | 'complete' | 'failed';
  result?: {
    convergenceOrder: number;
    rSquared: number;
    massConservation: number;
    energyError: number;
  };
}

interface Sweep {
  id: string;
  name: string;
  kernel: string;
  parameters: ParameterRange[];
  totalRuns: number;
  completedRuns: number;
  status: 'pending' | 'running' | 'complete' | 'paused';
  runs: SweepRun[];
  createdAt: Date;
}

export function ParameterSweepManager() {
  const [sweeps, setSweeps] = useState<Sweep[]>([
    {
      id: '1',
      name: 'Gray-Scott F/k Sweep',
      kernel: 'Gray-Scott',
      parameters: [
        { id: '1', name: 'F', min: 0.02, max: 0.06, steps: 5, scale: 'linear' },
        { id: '2', name: 'k', min: 0.045, max: 0.065, steps: 5, scale: 'linear' }
      ],
      totalRuns: 25,
      completedRuns: 18,
      status: 'running',
      runs: [],
      createdAt: new Date(Date.now() - 3600000)
    }
  ]);

  const [newSweep, setNewSweep] = useState({
    name: '',
    kernel: 'Gray-Scott',
    parameters: [] as ParameterRange[]
  });

  const [editingParam, setEditingParam] = useState<Partial<ParameterRange>>({
    name: '',
    min: 0,
    max: 1,
    steps: 10,
    scale: 'linear'
  });

  const handleAddParameter = () => {
    if (!editingParam.name) return;
    
    const newParam: ParameterRange = {
      id: Date.now().toString(),
      name: editingParam.name,
      min: editingParam.min || 0,
      max: editingParam.max || 1,
      steps: editingParam.steps || 10,
      scale: editingParam.scale || 'linear'
    };

    setNewSweep(prev => ({
      ...prev,
      parameters: [...prev.parameters, newParam]
    }));

    setEditingParam({ name: '', min: 0, max: 1, steps: 10, scale: 'linear' });
  };

  const handleRemoveParameter = (paramId: string) => {
    setNewSweep(prev => ({
      ...prev,
      parameters: prev.parameters.filter(p => p.id !== paramId)
    }));
  };

  const calculateTotalRuns = () => {
    if (newSweep.parameters.length === 0) return 0;
    return newSweep.parameters.reduce((acc, p) => acc * p.steps, 1);
  };

  const handleCreateSweep = () => {
    if (!newSweep.name || newSweep.parameters.length === 0) return;

    const totalRuns = calculateTotalRuns();
    const sweep: Sweep = {
      id: Date.now().toString(),
      name: newSweep.name,
      kernel: newSweep.kernel,
      parameters: newSweep.parameters,
      totalRuns,
      completedRuns: 0,
      status: 'pending',
      runs: [],
      createdAt: new Date()
    };

    setSweeps([sweep, ...sweeps]);
    setNewSweep({ name: '', kernel: 'Gray-Scott', parameters: [] });
  };

  const handleToggleSweep = (sweepId: string) => {
    setSweeps(prev => prev.map(s => {
      if (s.id !== sweepId) return s;
      
      if (s.status === 'running') {
        return { ...s, status: 'paused' };
      } else if (s.status === 'paused' || s.status === 'pending') {
        // Simulate running
        const interval = setInterval(() => {
          setSweeps(prevSweeps => prevSweeps.map(sweep => {
            if (sweep.id !== sweepId) return sweep;
            if (sweep.completedRuns >= sweep.totalRuns) {
              clearInterval(interval);
              return { ...sweep, status: 'complete' };
            }
            return {
              ...sweep,
              completedRuns: Math.min(sweep.completedRuns + 1, sweep.totalRuns)
            };
          }));
        }, 500);
        
        return { ...s, status: 'running' };
      }
      return s;
    }));
  };

  const handleDeleteSweep = (sweepId: string) => {
    setSweeps(prev => prev.filter(s => s.id !== sweepId));
  };

  const handleExportSweep = (sweep: Sweep) => {
    const exportData = {
      sweep: {
        name: sweep.name,
        kernel: sweep.kernel,
        parameters: sweep.parameters,
        totalRuns: sweep.totalRuns,
        completedRuns: sweep.completedRuns,
        status: sweep.status,
        createdAt: sweep.createdAt.toISOString()
      },
      provenance: {
        software: 'Void Nexus',
        version: '0.1.0',
        timestamp: new Date().toISOString()
      },
      runs: sweep.runs
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sweep_${sweep.name.replace(/\s+/g, '_')}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete': return <CheckCircle2 size={14} className="text-green-500" />;
      case 'running': return <Clock size={14} className="text-yellow-500 animate-pulse" />;
      case 'failed': return <XCircle size={14} className="text-red-500" />;
      default: return <Clock size={14} className="text-[#858585]" />;
    }
  };

  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      {/* Header */}
      <div className="h-9 bg-[--nexus-dark] border-b border-[--nexus-border] flex items-center justify-between px-3 shrink-0">
        <div className="flex items-center gap-2">
          <Grid3x3 size={14} className="text-[--nexus-text-tertiary]" />
          <span className="text-xs text-[--nexus-text-tertiary]">Parameter Sweep Manager</span>
          <Badge variant="outline" className="text-[10px] h-4 px-1">
            Batch Analysis
          </Badge>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-[#858585]">
          {sweeps.length} sweeps
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex">
        {/* Left: Create New Sweep */}
        <div className="w-96 border-r border-[--nexus-border] flex flex-col">
          <div className="p-3 border-b border-[--nexus-border]">
            <h3 className="text-xs text-[--nexus-text-secondary]">Create New Sweep</h3>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              {/* Sweep Name */}
              <div className="space-y-2">
                <Label className="text-xs text-[--nexus-text-secondary]">Sweep Name</Label>
                <Input 
                  value={newSweep.name}
                  onChange={(e) => setNewSweep(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="My parameter sweep"
                  className="h-7 text-xs"
                />
              </div>

              {/* Kernel Selection */}
              <div className="space-y-2">
                <Label className="text-xs text-[--nexus-text-secondary]">Kernel</Label>
                <Select 
                  value={newSweep.kernel} 
                  onValueChange={(val) => setNewSweep(prev => ({ ...prev, kernel: val }))}
                >
                  <SelectTrigger className="h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Gray-Scott" className="text-xs">Gray-Scott</SelectItem>
                    <SelectItem value="Klein-Gordon" className="text-xs">Klein-Gordon</SelectItem>
                    <SelectItem value="FitzHugh-Nagumo" className="text-xs">FitzHugh-Nagumo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator className="bg-[--nexus-border]" />

              {/* Parameter Configuration */}
              <div className="space-y-3">
                <Label className="text-xs text-[--nexus-text-secondary]">Add Parameter Range</Label>
                
                <div className="space-y-2">
                  <Input 
                    value={editingParam.name}
                    onChange={(e) => setEditingParam(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Parameter name (e.g., F, k)"
                    className="h-7 text-xs"
                  />
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-[10px] text-[#858585]">Min</Label>
                      <Input 
                        type="number"
                        value={editingParam.min}
                        onChange={(e) => setEditingParam(prev => ({ ...prev, min: parseFloat(e.target.value) }))}
                        className="h-7 text-xs"
                        step="0.001"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px] text-[#858585]">Max</Label>
                      <Input 
                        type="number"
                        value={editingParam.max}
                        onChange={(e) => setEditingParam(prev => ({ ...prev, max: parseFloat(e.target.value) }))}
                        className="h-7 text-xs"
                        step="0.001"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label className="text-[10px] text-[#858585]">Steps</Label>
                      <Input 
                        type="number"
                        value={editingParam.steps}
                        onChange={(e) => setEditingParam(prev => ({ ...prev, steps: parseInt(e.target.value) }))}
                        className="h-7 text-xs"
                        min="2"
                      />
                    </div>
                    <div>
                      <Label className="text-[10px] text-[#858585]">Scale</Label>
                      <Select 
                        value={editingParam.scale} 
                        onValueChange={(val) => setEditingParam(prev => ({ ...prev, scale: val as 'linear' | 'log' }))}
                      >
                        <SelectTrigger className="h-7 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="linear" className="text-xs">Linear</SelectItem>
                          <SelectItem value="log" className="text-xs">Logarithmic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button 
                    onClick={handleAddParameter}
                    variant="outline"
                    className="w-full h-7 text-xs"
                    disabled={!editingParam.name}
                  >
                    <Plus size={12} className="mr-1" />
                    Add Parameter
                  </Button>
                </div>
              </div>

              {/* Added Parameters */}
              {newSweep.parameters.length > 0 && (
                <>
                  <Separator className="bg-[--nexus-border]" />
                  
                  <div className="space-y-2">
                    <Label className="text-xs text-[--nexus-text-secondary]">
                      Parameters ({newSweep.parameters.length})
                    </Label>
                    {newSweep.parameters.map(param => (
                      <div 
                        key={param.id}
                        className="p-2 bg-[--nexus-dark] rounded flex items-start justify-between"
                      >
                        <div className="text-[10px]">
                          <div className="text-[--nexus-text-secondary] font-medium mb-1">{param.name}</div>
                          <div className="text-[#858585]">
                            {param.min} → {param.max} ({param.steps} steps, {param.scale})
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-5 w-5 p-0"
                          onClick={() => handleRemoveParameter(param.id)}
                        >
                          <Trash2 size={12} />
                        </Button>
                      </div>
                    ))}

                    <div className="p-2 bg-[--nexus-surface] rounded text-[10px] text-[--nexus-cyan]">
                      Total runs: <span className="font-medium">{calculateTotalRuns()}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </ScrollArea>

          {/* Create Button */}
          <div className="p-3 border-t border-[--nexus-border]">
            <Button 
              onClick={handleCreateSweep}
              className="w-full h-8 text-xs"
              disabled={!newSweep.name || newSweep.parameters.length === 0}
            >
              <Grid3x3 size={14} className="mr-2" />
              Create Sweep ({calculateTotalRuns()} runs)
            </Button>
          </div>
        </div>

        {/* Right: Sweep List */}
        <div className="flex-1 flex flex-col">
          <div className="p-3 border-b border-[--nexus-border]">
            <h3 className="text-xs text-[--nexus-text-secondary]">Active Sweeps</h3>
            <p className="text-[10px] text-[#858585] mt-0.5">
              Manage and monitor parameter sweep experiments
            </p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-3 space-y-2">
              {sweeps.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-center">
                  <Grid3x3 size={32} className="text-[#3e3e42] mb-2" />
                  <p className="text-xs text-[#858585]">No sweeps yet</p>
                  <p className="text-[10px] text-[#858585] mt-1">
                    Create a parameter sweep to explore parameter space
                  </p>
                </div>
              ) : (
                sweeps.map(sweep => (
                  <div 
                    key={sweep.id}
                    className="p-4 bg-[--nexus-dark] rounded border border-[--nexus-border]"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          {getStatusIcon(sweep.status)}
                          <span className="text-sm text-[--nexus-text-secondary]">{sweep.name}</span>
                        </div>
                        <div className="text-[10px] text-[#858585]">
                          {sweep.kernel} • {sweep.parameters.length} parameters • {sweep.totalRuns} total runs
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[10px] h-4 px-1 capitalize">
                        {sweep.status}
                      </Badge>
                    </div>

                    {/* Progress */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-[10px] mb-1">
                        <span className="text-[#858585]">Progress</span>
                        <span className="text-[--nexus-text-secondary]">
                          {sweep.completedRuns}/{sweep.totalRuns} ({((sweep.completedRuns / sweep.totalRuns) * 100).toFixed(0)}%)
                        </span>
                      </div>
                      <Progress value={(sweep.completedRuns / sweep.totalRuns) * 100} className="h-1.5" />
                    </div>

                    {/* Parameters Summary */}
                    <div className="mb-3 p-2 bg-[--nexus-black] rounded">
                      <div className="text-[10px] text-[#858585] space-y-1">
                        {sweep.parameters.map(param => (
                          <div key={param.id}>
                            <span className="text-[--nexus-cyan]">{param.name}</span>: {param.min} → {param.max} ({param.steps} steps)
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-6 text-[10px] flex-1"
                        onClick={() => handleToggleSweep(sweep.id)}
                        disabled={sweep.status === 'complete'}
                      >
                        {sweep.status === 'running' ? (
                          <><Pause size={12} className="mr-1" /> Pause</>
                        ) : (
                          <><Play size={12} className="mr-1" /> Start</>
                        )}
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-6 text-[10px]"
                        onClick={() => handleExportSweep(sweep)}
                        disabled={sweep.completedRuns === 0}
                      >
                        <Download size={12} />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-6 text-[10px]"
                      >
                        <BarChart3 size={12} />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="h-6 text-[10px]"
                        onClick={() => handleDeleteSweep(sweep.id)}
                      >
                        <Trash2 size={12} />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}
