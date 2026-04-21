import { useState } from 'react';
import { 
  Download, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Trash2,
  Copy,
  Package
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { ExportConfig } from './DataExportSidebar';
import { copyToClipboard } from '../utils/clipboard';

type ExportStatus = 'pending' | 'exporting' | 'complete' | 'error';

interface ExportJob {
  id: string;
  name: string;
  format: string;
  status: ExportStatus;
  timestamp: Date;
  size?: string;
  provenance: ProvenanceMetadata;
}

interface ProvenanceMetadata {
  kernelId: string;
  kernelType: string;
  parameters: Record<string, any>;
  commitHash: string;
  seed: number;
  timestamp: string;
  softwareVersion: string;
  gatesPassed: string[];
  invariants: Record<string, number>;
}

interface DataExportMainProps {
  exportConfig?: ExportConfig;
}

export function DataExportMain({ exportConfig }: DataExportMainProps) {
  const [exportJobs, setExportJobs] = useState<ExportJob[]>([
    {
      id: '1',
      name: 'gray_scott_run_001',
      format: 'hdf5',
      status: 'complete',
      timestamp: new Date(Date.now() - 3600000),
      size: '2.4 MB',
      provenance: {
        kernelId: 'gray-scott-1',
        kernelType: 'Gray-Scott',
        parameters: { F: 0.04, k: 0.06 },
        commitHash: 'a3f7c2d',
        seed: 42,
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        softwareVersion: '0.1.0',
        gatesPassed: ['mass_conservation', 'positivity', 'stability'],
        invariants: { mass: 1.0, energy: 0.34 }
      }
    },
    {
      id: '2',
      name: 'klein_gordon_sweep_t0',
      format: 'csv',
      status: 'complete',
      timestamp: new Date(Date.now() - 7200000),
      size: '856 KB',
      provenance: {
        kernelId: 'kg-1',
        kernelType: 'Klein-Gordon',
        parameters: { m: 1.0, lambda: 0.1 },
        commitHash: 'b8e4f1a',
        seed: 123,
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        softwareVersion: '0.1.0',
        gatesPassed: ['energy_conservation', 'causality'],
        invariants: { energy: 1.23, momentum: 0.0 }
      }
    }
  ]);

  const handleDownloadJob = (job: ExportJob) => {
    const manifest = {
      export_metadata: {
        name: job.name,
        format: job.format,
        timestamp: job.timestamp.toISOString(),
        size: job.size
      },
      provenance: job.provenance,
      citation: {
        software: "Void Nexus Physics Engine",
        version: job.provenance.softwareVersion,
        url: "https://github.com/yourusername/void-nexus",
        license: "MIT"
      },
      reproducibility: {
        instructions: "Load data with Python: import h5py; f = h5py.File('data.h5', 'r')",
        environment: {
          runtime: "Browser-based WebGL/WebGPU",
          dependencies: ["React", "Three.js", "Recharts"]
        }
      }
    };

    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${job.name}_manifest.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteJob = (jobId: string) => {
    setExportJobs(prev => prev.filter(job => job.id !== jobId));
  };

  const getStatusIcon = (status: ExportStatus) => {
    switch (status) {
      case 'complete': return <CheckCircle2 size={14} className="text-green-500" />;
      case 'exporting': return <Clock size={14} className="text-yellow-500 animate-pulse" />;
      case 'error': return <AlertCircle size={14} className="text-red-500" />;
      default: return <Clock size={14} className="text-[#858585]" />;
    }
  };

  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      <div className="p-3 border-b border-[--nexus-border]">
        <h3 className="text-xs text-[--nexus-text-secondary]">Export History</h3>
        <p className="text-[10px] text-[#858585] mt-0.5">
          All exports include full provenance manifests • {exportJobs.filter(j => j.status === 'complete').length} completed
        </p>
      </div>

      <ScrollArea className="flex-1 h-0">
        <div className="p-3 space-y-2">
          {exportJobs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[400px] text-center">
              <Package size={48} className="text-[#3e3e42] mb-3" />
              <p className="text-sm text-[--nexus-text-secondary]">No exports yet</p>
              <p className="text-xs text-[#858585] mt-1">
                Configure export in sidebar and click export
              </p>
            </div>
          ) : (
            exportJobs.map(job => (
              <div 
                key={job.id}
                className="p-4 bg-[--nexus-dark] rounded border border-[--nexus-border] hover:border-[#3e3e42] transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(job.status)}
                    <span className="text-sm text-[--nexus-text-secondary]">{job.name}</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] h-4 px-1">
                    {job.format.toUpperCase()}
                  </Badge>
                </div>

                <div className="text-[10px] text-[#858585] space-y-1 mb-3">
                  <div>Kernel: <span className="text-[--nexus-text-secondary]">{job.provenance.kernelType}</span></div>
                  <div>Exported: <span className="text-[--nexus-text-secondary]">{job.timestamp.toLocaleString()}</span></div>
                  {job.size && <div>Size: <span className="text-[--nexus-text-secondary]">{job.size}</span></div>}
                  <div>Commit: <span className="text-[--nexus-text-secondary] font-mono">{job.provenance.commitHash}</span></div>
                  <div>Seed: <span className="text-[--nexus-text-secondary] font-mono">{job.provenance.seed}</span></div>
                </div>

                <div className="p-2 bg-[--nexus-black] rounded mb-3">
                  <div className="text-[10px] text-[#858585] mb-1">Gates Passed:</div>
                  <div className="flex flex-wrap gap-1">
                    {job.provenance.gatesPassed.map((gate, idx) => (
                      <Badge key={idx} variant="outline" className="text-[9px] h-4 px-1 text-green-500">
                        {gate}
                      </Badge>
                    ))}
                  </div>
                </div>

                {job.status === 'complete' && (
                  <div className="flex gap-1">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-7 text-[10px] flex-1"
                      onClick={() => handleDownloadJob(job)}
                    >
                      <Download size={12} className="mr-1" />
                      Download Manifest
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-7 text-[10px]"
                      onClick={async () => {
                        await copyToClipboard(JSON.stringify(job.provenance, null, 2));
                      }}
                    >
                      <Copy size={12} />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="h-7 text-[10px]"
                      onClick={() => handleDeleteJob(job.id)}
                    >
                      <Trash2 size={12} />
                    </Button>
                  </div>
                )}

                {job.status === 'exporting' && (
                  <div className="flex items-center gap-2 text-[10px] text-yellow-500">
                    <Clock size={12} className="animate-spin" />
                    Exporting...
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
