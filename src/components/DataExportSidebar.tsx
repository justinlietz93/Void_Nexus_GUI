import { useState } from 'react';
import { Download, Database } from 'lucide-react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Textarea } from './ui/textarea';

type ExportFormat = 'csv' | 'json' | 'hdf5' | 'vtk' | 'netcdf';

interface DataExportSidebarProps {
  onExport: (config: ExportConfig) => void;
  onViewHistory: () => void;
}

export interface ExportConfig {
  name: string;
  format: ExportFormat;
  precision: string;
  includeMetadata: boolean;
  includeProvenance: boolean;
  includeGates: boolean;
  customMetadata: string;
}

export function DataExportSidebar({ onExport, onViewHistory }: DataExportSidebarProps) {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('hdf5');
  const [exportName, setExportName] = useState('simulation_data');
  const [precision, setPrecision] = useState('double');
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [includeProvenance, setIncludeProvenance] = useState(true);
  const [includeGates, setIncludeGates] = useState(true);
  const [customMetadata, setCustomMetadata] = useState('');

  const formatOptions = [
    { value: 'csv', label: 'CSV', desc: 'Comma-separated values (universal)' },
    { value: 'json', label: 'JSON', desc: 'JavaScript Object Notation' },
    { value: 'hdf5', label: 'HDF5', desc: 'Hierarchical Data Format 5 (standard)' },
    { value: 'vtk', label: 'VTK', desc: 'Visualization Toolkit format' },
    { value: 'netcdf', label: 'NetCDF', desc: 'Network Common Data Form' },
  ];

  const precisionOptions = [
    { value: 'single', label: 'Single (32-bit)', desc: '~7 digits' },
    { value: 'double', label: 'Double (64-bit)', desc: '~15 digits' },
    { value: 'quad', label: 'Quad (128-bit)', desc: '~34 digits' },
  ];

  const handleExport = () => {
    onExport({
      name: exportName,
      format: exportFormat,
      precision,
      includeMetadata,
      includeProvenance,
      includeGates,
      customMetadata
    });
  };

  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      <div className="p-3 border-b border-[--nexus-border]">
        <div className="flex items-center gap-2 mb-1">
          <Download size={14} className="text-[--nexus-cyan]" />
          <h3 className="text-xs text-[--nexus-text-secondary]">Export Configuration</h3>
        </div>
        <p className="text-[10px] text-[#858585]">
          Configure export with full provenance
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Export Name */}
          <div className="space-y-2">
            <Label className="text-xs text-[--nexus-text-secondary]">Export Name</Label>
            <Input 
              value={exportName}
              onChange={(e) => setExportName(e.target.value)}
              placeholder="simulation_data"
              className="h-7 text-xs"
            />
            <p className="text-[10px] text-[#858585]">
              Timestamp will be appended automatically
            </p>
          </div>

          <Separator className="bg-[--nexus-border]" />

          {/* Format Selection */}
          <div className="space-y-2">
            <Label className="text-xs text-[--nexus-text-secondary]">Export Format</Label>
            <Select value={exportFormat} onValueChange={(v) => setExportFormat(v as ExportFormat)}>
              <SelectTrigger className="h-7 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {formatOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value} className="text-xs">
                    <div>
                      <div>{opt.label}</div>
                      <div className="text-[10px] text-[#858585]">{opt.desc}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Precision */}
          <div className="space-y-2">
            <Label className="text-xs text-[--nexus-text-secondary]">Numerical Precision</Label>
            <Select value={precision} onValueChange={setPrecision}>
              <SelectTrigger className="h-7 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {precisionOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value} className="text-xs">
                    <div>
                      <div>{opt.label}</div>
                      <div className="text-[10px] text-[#858585]">{opt.desc}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator className="bg-[--nexus-border]" />

          {/* Provenance Options */}
          <div className="space-y-3">
            <Label className="text-xs text-[--nexus-text-secondary]">Metadata & Provenance</Label>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-[10px] text-[#858585]">Include Metadata</Label>
                <Switch 
                  checked={includeMetadata} 
                  onCheckedChange={setIncludeMetadata}
                  className="scale-75"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label className="text-[10px] text-[#858585]">Full Provenance</Label>
                <Switch 
                  checked={includeProvenance} 
                  onCheckedChange={setIncludeProvenance}
                  className="scale-75"
                />
              </div>
              
              <div className="flex items-center justify-between">
                <Label className="text-[10px] text-[#858585]">Gate Results</Label>
                <Switch 
                  checked={includeGates} 
                  onCheckedChange={setIncludeGates}
                  className="scale-75"
                />
              </div>
            </div>

            {includeProvenance && (
              <div className="p-2 bg-[--nexus-dark] rounded text-[10px] text-[#858585] space-y-1">
                <div>✓ Kernel ID & type</div>
                <div>✓ All parameters</div>
                <div>✓ Commit hash & seed</div>
                <div>✓ Software version</div>
                <div>✓ Invariants & gates</div>
                <div>✓ Timestamp (ISO 8601)</div>
              </div>
            )}
          </div>

          <Separator className="bg-[--nexus-border]" />

          {/* Custom Metadata */}
          <div className="space-y-2">
            <Label className="text-xs text-[--nexus-text-secondary]">Custom Metadata (JSON)</Label>
            <Textarea 
              value={customMetadata}
              onChange={(e) => setCustomMetadata(e.target.value)}
              placeholder='{"author": "Your Name", "notes": "..."}'
              className="h-20 text-xs font-mono"
            />
            <p className="text-[10px] text-[#858585]">
              Optional: Add custom fields to provenance
            </p>
          </div>
        </div>
      </ScrollArea>

      {/* Action Buttons */}
      <div className="p-3 border-t border-[--nexus-border] space-y-2">
        <Button 
          onClick={onViewHistory}
          variant="outline"
          className="w-full h-7 text-xs"
        >
          <Database size={12} className="mr-2" />
          View Export History
        </Button>
        <Button 
          onClick={handleExport}
          className="w-full h-8 text-xs"
          disabled={!exportName.trim()}
        >
          <Download size={14} className="mr-2" />
          Export Data with Provenance
        </Button>
      </div>
    </div>
  );
}
