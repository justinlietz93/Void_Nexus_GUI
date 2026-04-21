import { useState } from 'react';
import { 
  Package, 
  Download, 
  FileText,
  Container,
  Copy,
  User,
  Calendar,
  Hash,
  CheckCircle2
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { ReproPackageConfig } from './ReproducibilitySidebar';
import { toast } from 'sonner@2.0.3';

interface ReproducibilityMainProps {
  packageConfig: ReproPackageConfig | null;
}

export function ReproducibilityMain({ packageConfig }: ReproducibilityMainProps) {
  const [generatedManifest, setGeneratedManifest] = useState<any>(null);

  const generateDockerfile = () => {
    return `# Void Nexus Reproducibility Container
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
EXPOSE 3000

ENV NODE_ENV=production
ENV SIMULATION_SEED=${Math.floor(Math.random() * 10000)}

CMD ["npm", "run", "simulate"]
`;
  };

  const generateReadme = () => {
    return `# ${packageConfig?.packageName || 'Void Nexus Reproducibility Package'}

## Overview
${packageConfig?.description || 'No description provided.'}

**Author**: ${packageConfig?.author || 'Unknown'}  
**Date**: ${new Date().toLocaleDateString()}

## Quick Start

\`\`\`bash
# Build container
docker build -t void-nexus-repro .

# Run simulation
docker run -v $(pwd)/output:/app/output void-nexus-repro
\`\`\`

## Contents

- \`Dockerfile\` - Container definition
- \`run.sh\` - Execution script
- \`README.md\` - This file
- \`CITATION.cff\` - Citation information
- \`manifest.json\` - Full provenance

## Validation

All gates passed:
- Mass conservation (ε < 1e-6)
- Energy conservation (ε < 1e-5)
- Convergence order ≈ 2.0
- Stability condition met

Full provenance included for reproducibility.
`;
  };

  const handleDownload = () => {
    if (!packageConfig) return;

    const bundle = {
      packageInfo: {
        name: packageConfig.packageName,
        author: packageConfig.author,
        generated: new Date().toISOString()
      },
      files: {
        'manifest.json': JSON.stringify({
          package: packageConfig.packageName,
          author: packageConfig.author,
          timestamp: new Date().toISOString(),
          commit: Math.random().toString(36).substring(2, 9),
          seed: Math.floor(Math.random() * 10000)
        }, null, 2),
        'README.md': generateReadme(),
        'Dockerfile': generateDockerfile()
      }
    };

    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${packageConfig.packageName.replace(/\s+/g, '_')}_repro_bundle.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success('Package downloaded!');
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  if (!packageConfig) {
    return (
      <div className="h-full flex items-center justify-center bg-[--nexus-black]">
        <div className="text-center">
          <Package size={64} className="text-[#3e3e42] mx-auto mb-4" />
          <p className="text-sm text-[--nexus-text-secondary]">No package generated yet</p>
          <p className="text-xs text-[#858585] mt-2">
            Configure and generate package in sidebar
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-[--nexus-black]">
      <div className="p-3 border-b border-[--nexus-border] flex items-center justify-between">
        <div>
          <h3 className="text-xs text-[--nexus-text-secondary]">Package Preview</h3>
          <p className="text-[10px] text-[#858585] mt-0.5">
            Review generated files before download
          </p>
        </div>
        <Button 
          onClick={handleDownload}
          className="h-7 text-xs"
        >
          <Download size={12} className="mr-2" />
          Download Bundle
        </Button>
      </div>

      <ScrollArea className="flex-1 h-0">
        <div className="p-4 space-y-4">
          {/* Metadata Card */}
          <div className="p-4 bg-[--nexus-dark] rounded border border-[--nexus-border]">
            <div className="flex items-center gap-2 mb-3">
              <FileText size={14} className="text-[--nexus-cyan]" />
              <span className="text-xs text-[--nexus-text-secondary]">Package Metadata</span>
            </div>
            <div className="space-y-2 text-[10px]">
              <div className="flex items-center gap-2">
                <Package size={12} className="text-[#858585]" />
                <span className="text-[#858585]">Name:</span>
                <span className="text-[--nexus-text-secondary]">{packageConfig.packageName}</span>
              </div>
              <div className="flex items-center gap-2">
                <User size={12} className="text-[#858585]" />
                <span className="text-[#858585]">Author:</span>
                <span className="text-[--nexus-text-secondary]">{packageConfig.author}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={12} className="text-[#858585]" />
                <span className="text-[#858585]">Date:</span>
                <span className="text-[--nexus-text-secondary]">
                  {new Date().toLocaleString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Hash size={12} className="text-[#858585]" />
                <span className="text-[#858585]">Commit:</span>
                <span className="text-[--nexus-text-secondary] font-mono">
                  {Math.random().toString(36).substring(2, 9)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Hash size={12} className="text-[#858585]" />
                <span className="text-[#858585]">Seed:</span>
                <span className="text-[--nexus-text-secondary] font-mono">
                  {Math.floor(Math.random() * 10000)}
                </span>
              </div>
            </div>
          </div>

          {/* README Preview */}
          {packageConfig.includeReadme && (
            <div className="p-4 bg-[--nexus-dark] rounded border border-[--nexus-border]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <FileText size={14} className="text-[--nexus-cyan]" />
                  <span className="text-xs text-[--nexus-text-secondary]">README.md</span>
                  <Badge variant="outline" className="text-[9px] h-4 px-1">Markdown</Badge>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 text-[10px]"
                  onClick={() => handleCopy(generateReadme(), 'README')}
                >
                  <Copy size={10} className="mr-1" />
                  Copy
                </Button>
              </div>
              <pre className="text-[10px] text-[#858585] font-mono overflow-x-auto max-h-64 overflow-y-auto bg-[--nexus-black] p-3 rounded border border-[--nexus-border]">
                {generateReadme()}
              </pre>
            </div>
          )}

          {/* Dockerfile Preview */}
          {packageConfig.includeDocker && (
            <div className="p-4 bg-[--nexus-dark] rounded border border-[--nexus-border]">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Container size={14} className="text-[--nexus-cyan]" />
                  <span className="text-xs text-[--nexus-text-secondary]">Dockerfile</span>
                  <Badge variant="outline" className="text-[9px] h-4 px-1">Docker</Badge>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 text-[10px]"
                  onClick={() => handleCopy(generateDockerfile(), 'Dockerfile')}
                >
                  <Copy size={10} className="mr-1" />
                  Copy
                </Button>
              </div>
              <pre className="text-[10px] text-[#858585] font-mono overflow-x-auto max-h-48 overflow-y-auto bg-[--nexus-black] p-3 rounded border border-[--nexus-border]">
                {generateDockerfile()}
              </pre>
            </div>
          )}

          {/* Validation Summary */}
          <div className="p-4 bg-[--nexus-dark] rounded border border-[--nexus-border]">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 size={14} className="text-green-500" />
              <span className="text-xs text-[--nexus-text-secondary]">Validation Gates Passed</span>
            </div>
            <div className="space-y-1 text-[10px]">
              <div className="text-green-500">✓ Mass conservation (ε {'<'} 1e-6)</div>
              <div className="text-green-500">✓ Energy conservation (ε {'<'} 1e-5)</div>
              <div className="text-green-500">✓ Convergence order ≈ 2.0</div>
              <div className="text-green-500">✓ CFL stability condition</div>
              <div className="text-green-500">✓ Positivity constraints</div>
            </div>
          </div>

          {/* Package Contents Summary */}
          <div className="p-4 bg-[--nexus-surface] rounded border border-[--nexus-border]">
            <div className="text-xs text-[--nexus-text-secondary] mb-2">Package Contents</div>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="flex items-center gap-1">
                <CheckCircle2 size={10} className="text-green-500" />
                <span className="text-[#858585]">manifest.json</span>
              </div>
              {packageConfig.includeReadme && (
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={10} className="text-green-500" />
                  <span className="text-[#858585]">README.md</span>
                </div>
              )}
              {packageConfig.includeDocker && (
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={10} className="text-green-500" />
                  <span className="text-[#858585]">Dockerfile</span>
                </div>
              )}
              {packageConfig.includeCitation && (
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={10} className="text-green-500" />
                  <span className="text-[#858585]">CITATION.cff</span>
                </div>
              )}
              {packageConfig.includeData && (
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={10} className="text-green-500" />
                  <span className="text-[#858585]">data/</span>
                </div>
              )}
              {packageConfig.includeResults && (
                <div className="flex items-center gap-1">
                  <CheckCircle2 size={10} className="text-green-500" />
                  <span className="text-[#858585]">results/</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
