import { useState } from 'react';
import { Package, Download } from 'lucide-react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { Textarea } from './ui/textarea';
import { Switch } from './ui/switch';

export interface ReproPackageConfig {
  packageName: string;
  author: string;
  description: string;
  includeDocker: boolean;
  includeData: boolean;
  includeResults: boolean;
  includeCitation: boolean;
  includeReadme: boolean;
}

interface ReproducibilitySidebarProps {
  onGenerate: (config: ReproPackageConfig) => void;
  onPreview: () => void;
}

export function ReproducibilitySidebar({ onGenerate, onPreview }: ReproducibilitySidebarProps) {
  const [packageName, setPackageName] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  
  const [includeDocker, setIncludeDocker] = useState(true);
  const [includeData, setIncludeData] = useState(true);
  const [includeResults, setIncludeResults] = useState(true);
  const [includeCitation, setIncludeCitation] = useState(true);
  const [includeReadme, setIncludeReadme] = useState(true);

  const handleGenerate = () => {
    onGenerate({
      packageName,
      author,
      description,
      includeDocker,
      includeData,
      includeResults,
      includeCitation,
      includeReadme
    });
  };

  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      <div className="p-3 border-b border-[--nexus-border]">
        <div className="flex items-center gap-2 mb-1">
          <Package size={14} className="text-[--nexus-cyan]" />
          <h3 className="text-xs text-[--nexus-text-secondary]">Package Config</h3>
        </div>
        <p className="text-[10px] text-[#858585]">
          Generate complete reproducibility capsule
        </p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Package Metadata */}
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-xs text-[--nexus-text-secondary]">Package Name</Label>
              <Input 
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                placeholder="my_simulation_package"
                className="h-7 text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-[--nexus-text-secondary]">Author</Label>
              <Input 
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your Name"
                className="h-7 text-xs"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-[--nexus-text-secondary]">Description</Label>
              <Textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the simulation..."
                className="h-20 text-xs"
              />
            </div>
          </div>

          <Separator className="bg-[--nexus-border]" />

          {/* Package Contents */}
          <div className="space-y-3">
            <Label className="text-xs text-[--nexus-text-secondary]">Include in Package</Label>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-[10px] text-[#858585]">Dockerfile</Label>
                <Switch 
                  checked={includeDocker} 
                  onCheckedChange={setIncludeDocker} 
                  className="scale-75"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-[10px] text-[#858585]">Data Files</Label>
                <Switch 
                  checked={includeData} 
                  onCheckedChange={setIncludeData} 
                  className="scale-75"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-[10px] text-[#858585]">Results & Analysis</Label>
                <Switch 
                  checked={includeResults} 
                  onCheckedChange={setIncludeResults} 
                  className="scale-75"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-[10px] text-[#858585]">README.md</Label>
                <Switch 
                  checked={includeReadme} 
                  onCheckedChange={setIncludeReadme} 
                  className="scale-75"
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="text-[10px] text-[#858585]">CITATION.cff</Label>
                <Switch 
                  checked={includeCitation} 
                  onCheckedChange={setIncludeCitation} 
                  className="scale-75"
                />
              </div>
            </div>
          </div>

          <Separator className="bg-[--nexus-border]" />

          {/* Auto-Included */}
          <div className="p-3 bg-[--nexus-dark] rounded">
            <div className="text-xs text-[--nexus-text-secondary] mb-2 flex items-center gap-1">
              <Package size={12} className="text-green-500" />
              Always Included
            </div>
            <div className="space-y-1 text-[10px] text-[#858585]">
              <div>✓ Full provenance (manifest.json)</div>
              <div>✓ Commit hash & seed</div>
              <div>✓ All parameters</div>
              <div>✓ Validation gates passed</div>
              <div>✓ Run instructions</div>
              <div>✓ Environment spec</div>
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Action Buttons */}
      <div className="p-3 border-t border-[--nexus-border] space-y-2">
        <Button 
          onClick={onPreview}
          variant="outline"
          className="w-full h-7 text-xs"
          disabled={!packageName}
        >
          <Package size={12} className="mr-2" />
          Preview Package
        </Button>
        <Button 
          onClick={handleGenerate}
          className="w-full h-8 text-xs"
          disabled={!packageName}
        >
          <Download size={14} className="mr-2" />
          Generate Package
        </Button>
      </div>
    </div>
  );
}
